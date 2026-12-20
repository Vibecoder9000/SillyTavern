import {
    createEmptyCharacterHistory,
    getConfig,
    getLocations,
    getRoster,
    getState,
    loadWorldSimState,
    resetWorldSimState,
    resetCharacterWorldSimState,
    saveCurrentWorldSnapshot,
    saveWorldSimState,
    getRosterCharacter,
    setCharacterStrings,
    updateConfig,
    getScenes,
    getSceneByCycle,
    commitWorldRevision,
    getEventHistory,
    getRevisionIndex,
    loadRevisionSnapshot,
} from './state.js';
import { characters, getThumbnailUrl, printCharacters } from '../../script.js';
import { power_user } from '../power-user.js';
import { getRun, getRunState, onRunChange } from './run-context.js';
import { bindRunStepperEvents, describeRunStatus, initRunStepper } from './run-stepper.js';
import { setPromptReviewer } from './llm.js';

import { runCycle, runGuidedCycle, addCharacterToRoster, avatarToId, initializeCharacter, startRoleplayChat, openScene, deleteScene, commitScene, syncHiddenScenes } from './main.js';
import { registerWorldSimTools } from './tools.js';
import { initWorldSimMap, refreshMap, selectCharacterOnMap } from './map.js';
import { CARD_CONTEXT_TOKEN_LIMIT, ensureCharacterCardContext, getCardContextStatus, saveEditedCardContext } from './card-summary.js';
import { WORLD_CHARACTER_AVATAR } from './world-character.js';
import { getTokenCountAsync } from '../tokenizers.js';
import { Popup, POPUP_TYPE } from '../popup.js';
import { renderHistoryTimeline } from './history-timeline.js';
import { confirmWorldSimAction, promptWorldSimText } from './popups.js';

let manualRunActive = false;
let guidedRunActive = false;
let fastForwardStopRequested = false;
let bulkInitActive = false;
let bulkInitStopRequested = false;
let summaryBatchActive = false;
let summaryBatchStopRequested = false;
let summaryBatchStatus = '';
let activeSummaryEditor = null;
let bulkInitQueue = null;
let bulkInitPollTimer = null;
let bulkInitPollingInFlight = false;
let rosterScope = null; // 'cast' | 'all'; null = automatic (cast once it has members)
let historyController = null;
let searchTerm = '';
let selectedCharacterId = null;
const expandedChars = new Set();
let worldSimToolsRegistered = false;
let worldSimUiInitPromise = null;

function ensureWorldSimToolsRegistered() {
    if (worldSimToolsRegistered) return;
    worldSimToolsRegistered = true;
    registerWorldSimTools();
}

async function initializeWorldSimUi() {
    ensureWorldSimToolsRegistered();
    await loadWorldSimState();
    if (getConfig().summaryPaused) {
        updateConfig({ summaryPaused: false });
        await saveWorldSimState();
    }
    syncHiddenScenes();
    printCharacters();
    bindEvents();
    const stepper = document.getElementById('world-sim-run-stepper');
    if (stepper) {
        initRunStepper(stepper, { onShowOnGraph: showRevisionOnGraph });
        bindRunStepperEvents(stepper);
    }
    onRunChange(() => {
        updateStatusBar();
        if (bulkInitActive) void pollBulkInitializeQueue();
    });
    setPromptReviewer((prompt, label) => promptWorldSimText({
        title: `Review the ${label} prompt`,
        message: 'This is exactly what will be sent. Edit it if you want, then send it.',
        value: prompt,
        confirmLabel: 'Send',
        cancelLabel: 'Abort',
        icon: 'fa-eye',
        rows: 24,
        large: true,
        required: true,
    }));
    await renderAll();
    initWorldSimMap(document.getElementById('world-sim-map'), {
        onLocationsChange: () => refreshMapEmptyOverlay(),
    });
    ensureMapEmptyOverlay();
    refreshMapEmptyOverlay();
}

export function initWorldSimUi() {
    worldSimUiInitPromise ??= initializeWorldSimUi();
    return worldSimUiInitPromise;
}

/**
 * Registers generation tools immediately, but leaves the large roster UI
 * unrendered until the World Sim drawer is actually opened. Rendering it at
 * startup creates an avatar element for every character, even while the panel
 * is hidden, which is especially expensive on mobile clients.
 */
export function initWorldSimUiOnDemand() {
    ensureWorldSimToolsRegistered();

    const drawer = document.getElementById('world-sim-button');
    if (!drawer) return;

    const initialize = () => {
        void initWorldSimUi().catch(error => {
            console.error('Could not initialize World Sim UI', error);
            toastr.error('Could not initialize World Sim. See console for details.');
        });
    };

    drawer.addEventListener('pointerdown', initialize, { once: true, capture: true });
    drawer.addEventListener('focusin', initialize, { once: true, capture: true });
}

function bindEvents() {
    // --- Actions ---
    $(document).on('click', '#world-sim-run-now', async (e) => {
        e.stopPropagation();
        if (manualRunActive) {
            fastForwardStopRequested = true;
            updateStatusBar();
            return;
        }

        const count = Math.min(100, Math.max(1, Number($('#world-sim-run-count').val()) || 1));
        const roster = getRoster();
        const eligible = Object.values(roster.characters || {}).filter(c => c.included && c.initialized).length;
        if (!eligible) {
            toastr.warning('Add at least one character to the cast and initialize it first.', 'World Sim');
            return;
        }
        if (summaryBatchActive || bulkInitActive) {
            toastr.warning('Finish or pause the current setup operation first.', 'World Sim');
            return;
        }

        manualRunActive = true;
        fastForwardStopRequested = false;
        updateStatusBar();
        try {
            for (let i = 0; i < count; i++) {
                summaryBatchStatus = `Event ${i + 1} of ${count}`;
                updateStatusBar();
                const result = await runCycle({
                    onSummaryProgress: message => {
                        summaryBatchStatus = `Event ${i + 1} of ${count} · ${message}`;
                        updateStatusBar();
                    },
                });
                await renderHistory();
                updateStatusBar();
                if (result?.status !== 'complete') {
                    const message = result?.reason || 'Advance paused before the event completed.';
                    if (result?.status === 'failed') toastr.error(message, 'World Sim');
                    else if (result?.status !== 'cancelled') toastr.warning(message, 'World Sim');
                    break;
                }
                if (fastForwardStopRequested) break;
            }
        } finally {
            manualRunActive = false;
            fastForwardStopRequested = false;
            summaryBatchStatus = '';
            updateStatusBar();
        }
    });

    $(document).on('click', '#world-sim-run-guided', async (e) => {
        e.stopPropagation();
        await openGuidedRunPanel();
    });

    $(document).on('click', '#world-sim-include-all', async (e) => {
        e.stopPropagation();
        const nextIncluded = !areAllCharactersIncluded();
        for (const char of characters.filter(c => c?.avatar && c.avatar !== WORLD_CHARACTER_AVATAR)) {
            const entry = ensureRosterEntry(char.avatar);
            if (entry) entry.included = nextIncluded;
        }
        await saveWorldSimState();
        renderRoster();
        renderSettings();
        refreshMap();
        updateStatusBar();
        toastr.success(nextIncluded ? 'Added every character to the cast.' : 'Cleared the cast.', 'World Sim');
    });

    $(document).on('click', '#world-sim-init-all', async (e) => {
        e.stopPropagation();
        if (bulkInitActive) {
            const run = getRun();
            const isMatchingRun = run && run.mode === 'initialize' && run.characterIds?.[0] === bulkInitQueue?.currentCharacterId;
            if (!bulkInitQueue?.starting && !bulkInitPollingInFlight && (!isMatchingRun || run.detached)) {
                const completed = bulkInitQueue?.currentIndex ?? 0;
                const total = bulkInitQueue?.total ?? 0;
                finishBulkInitializeQueue();
                toastr.info(`Initialization paused after ${completed} of ${total} characters.`, 'World Sim');
                return;
            }
            bulkInitStopRequested = true;
            updateSetupProgress(bulkInitQueue?.currentIndex ?? 0, bulkInitQueue?.total ?? 0);
            updateStatusBar();
            return;
        }
        if (summaryBatchActive || manualRunActive) return;

        if (!getCastMembers().length) {
            toastr.info('Add characters to the cast first.', 'World Sim');
            return;
        }
        const targets = getBulkInitializeTargets();
        if (!targets.length) {
            toastr.info('Everyone in the cast is already initialized.', 'World Sim');
            return;
        }

        const confirmed = await confirmWorldSimAction({
            title: `Initialize ${targets.length} cast member${targets.length === 1 ? '' : 's'}?`,
            message: 'World Sim will prepare each cast member in turn.',
            detail: `This can take a while. You can pause the queue after the current character finishes.${toolApprovalNote()}`,
            confirmLabel: 'Initialize',
            icon: 'fa-wand-magic-sparkles',
        });
        if (!confirmed) return;
        await startBulkInitializeQueue(targets);
    });

    $(document).on('click', '#world-sim-reset-all', async (e) => {
        e.stopPropagation();
        if (bulkInitActive || summaryBatchActive || manualRunActive) {
            toastr.warning('Stop the active World Sim operation before resetting.', 'World Sim');
            return;
        }
        const confirmed = await confirmWorldSimAction({
            title: 'Reset all World Sim data?',
            message: 'This deletes every location, event, scene, character state, and initialization result.',
            detail: 'This cannot be undone.',
            confirmLabel: 'Delete everything',
            icon: 'fa-trash-can',
            danger: true,
        });
        if (!confirmed) return;

        finishBulkInitializeQueue();
        for (const scene of [...getScenes()]) {
            await deleteScene(scene.sceneId);
        }
        await resetWorldSimState();
        selectedCharacterId = null;
        expandedChars.clear();
        if (activeSummaryEditor) {
            activeSummaryEditor.discarding = true;
            await activeSummaryEditor.popup.completeCancelled();
        }
        selectCharacterOnMap(null);
        renderSettings();
        await renderAll();
        toastr.success('World Sim data deleted.', 'World Sim');
    });

    // --- Roster search / filter ---
    $(document).on('input', '#world-sim-search', function () {
        searchTerm = String($(this).val() || '').trim().toLowerCase();
        renderRoster();
    });

    $(document).on('click', '.world-sim-seg', function (e) {
        e.stopPropagation();
        rosterScope = String($(this).data('scope')) === 'all' ? 'all' : 'cast';
        renderRoster();
    });

    $(document).on('click', '#world-sim-status-action', async function (e) {
        e.stopPropagation();
        const action = String($(this).data('action') || '');
        if (action === 'prepare') await prepareCast();
        else if (action === 'advance') $('#world-sim-run-now').trigger('click');
    });

    $(document).on('click', '.world-sim-empty-action', async function (e) {
        e.stopPropagation();
        const action = String($(this).data('action') || '');
        if (action === 'prepare') await prepareCast();
        else if (action === 'advance') $('#world-sim-run-now').trigger('click');
        else if (action === 'add-all') $('#world-sim-include-all').trigger('click');
    });

    $(document).on('change', '#world-sim-review-selection', async function () {
        updateConfig({ reviewSelection: $(this).prop('checked') });
        await saveWorldSimState();
    });

    $(document).on('change', '#world-sim-review-prompts', async function () {
        updateConfig({ reviewPrompts: $(this).prop('checked') });
        await saveWorldSimState();
    });

    // --- Roster row expand ---
    $(document).on('click', '.world-sim-char-row', function (e) {
        if ($(e.target).closest('.world-sim-toggle, .world-sim-star, .world-sim-summary-toggle').length) return;
        const $card = $(this).closest('.world-sim-char');
        const avatar = $card.data('avatar');
        const id = String($card.data('id') || '');
        selectedCharacterId = id || null;
        const isOpening = !expandedChars.has(avatar);
        if (id) historyController?.highlightCharacter(id, { pan: true });
        if (id && isOpening) {
            const highlighted = selectCharacterOnMap(id);
            if (highlighted) {
                activateMapView();
            }
        }
        if (expandedChars.has(avatar)) expandedChars.delete(avatar);
        else expandedChars.add(avatar);
        renderRoster();
    });

    $(document).on('change', '.world-sim-include-char', async function (e) {
        e.stopPropagation();
        const avatar = $(this).data('avatar');
        const char = ensureRosterEntry(avatar);
        if (!char) return;
        char.included = $(this).prop('checked');
        await saveWorldSimState();
        renderRoster();
        refreshMap();
        updateStatusBar();
    });

    $(document).on('click', '.world-sim-star', async function (e) {
        e.stopPropagation();
        const avatar = $(this).data('avatar');
        const char = ensureRosterEntry(avatar);
        if (!char) return;
        char.priority = !char.priority;
        await saveWorldSimState();
        renderRoster();
    });

    $(document).on('click', '.world-sim-summary-toggle', async function (e) {
        e.stopPropagation();
        const $card = $(this).closest('.world-sim-char');
        const entry = ensureRosterEntry(String($card.data('avatar') || ''));
        const id = String(entry?.id || '');
        if (!id) return;
        const needsSummary = !getCardContextStatus(id).context;
        if (needsSummary && (manualRunActive || summaryBatchActive || bulkInitActive)) {
            toastr.warning('Finish the current World Sim operation first.', 'World Sim');
            return;
        }
        await openSummaryEditor(id, entry.name || 'Character', this, needsSummary);
    });

    $(document).on('click', '#world-sim-summary-all', async function (e) {
        e.stopPropagation();
        if (summaryBatchActive) {
            summaryBatchStopRequested = true;
            renderSettings();
            updateStatusBar();
            return;
        }
        if (manualRunActive || bulkInitActive) return;
        const targets = getCastMembers();
        if (!targets.length) {
            toastr.info('Add characters to the cast first.', 'World Sim');
            return;
        }
        const confirmed = await confirmWorldSimAction({
            title: `Summarize ${targets.length} cast member${targets.length === 1 ? '' : 's'}?`,
            message: "World Sim will write a short context summary from each cast member's card.",
            detail: `You can pause after the current character finishes.${toolApprovalNote()}`,
            confirmLabel: 'Summarize',
            icon: 'fa-file-lines',
        });
        if (!confirmed) return;
        await summarizeAllCharacters(targets);
    });

    // --- Detail field edits ---
    $(document).on('change', '.world-sim-detail-field [data-field]', async function () {
        const avatar = $(this).closest('.world-sim-char').data('avatar');
        const char = ensureRosterEntry(avatar);
        if (!char) return;
        const id = char.id;
        const field = $(this).data('field');
        const value = $(this).val();
        if (field === 'x' || field === 'y') {
            setCharacterStrings(id, { [field]: value === '' ? null : Number(value) });
            refreshMap();
        } else {
            setCharacterStrings(id, { [field]: String(value) });
        }
        await saveCurrentWorldSnapshot();
    });

    $(document).on('click', '.world-sim-init-char', async function (e) {
        e.stopPropagation();
        if (summaryBatchActive || manualRunActive) return;
        const avatar = $(this).closest('.world-sim-char').data('avatar');
        const char = ensureRosterEntry(avatar);
        if (!char) return;
        const $btn = $(this);
        $btn.prop('disabled', true).text('Initializing...');
        await initializeCharacter(char.id);
        await saveWorldSimState();
        renderRoster();
        refreshMap();
        updateStatusBar();
    });

    $(document).on('click', '.world-sim-reset-char', async function (e) {
        e.stopPropagation();
        const avatar = $(this).closest('.world-sim-char').data('avatar');
        const char = ensureRosterEntry(avatar);
        if (!char) return;

        const characterName = char.name || 'this character';
        const confirmed = await confirmWorldSimAction({
            title: `Reset ${characterName}?`,
            message: 'This clears their initialization, current state, and personal World Sim history.',
            detail: 'Other characters and shared world history will be kept.',
            confirmLabel: 'Reset character',
            icon: 'fa-arrow-rotate-left',
            danger: true,
        });
        if (!confirmed) return;

        const reset = resetCharacterWorldSimState(char.id);
        if (!reset) return;

        if (selectedCharacterId === char.id) {
            selectedCharacterId = null;
            selectCharacterOnMap(null);
        }

        await commitWorldRevision({
            source: 'character-reset',
            summary: `Reset ${char.name || 'character'}`,
            eventBatch: { resetCharacterIds: [char.id] },
        });
        await renderHistory();
        renderRoster();
        refreshMap();
        updateStatusBar();
        toastr.success(`${char.name || 'Character'} reset.`, 'World Sim');
    });

    // --- Mobile section tabs (Characters / Map / History / Settings / Actions) ---
    $(document).on('click', '.world-sim-mtab', function () {
        const tab = $(this).data('mtab');
        $('.world-sim-mtab').removeClass('active');
        $(this).addClass('active');
        $('.world-sim-app').attr('data-mtab', tab);
        if (tab === 'map' || tab === 'history' || tab === 'conversations' || tab === 'settings') {
            $('.world-sim-tab').removeClass('active').filter(`[data-tab="${tab}"]`).addClass('active');
            $('.world-sim-tabpane').removeClass('active');
            $(`#world-sim-${tab}-tab`).addClass('active');
        }
        if (tab === 'map') refreshMap();
        if (tab === 'history') void renderHistory();
        if (tab === 'conversations') renderConversations();
    });

    // --- Center tabs ---
    $(document).on('click', '.world-sim-tab', function () {
        const tab = $(this).data('tab');
        $('.world-sim-tab').removeClass('active');
        $(this).addClass('active');
        $('.world-sim-tabpane').removeClass('active');
        $(`#world-sim-${tab}-tab`).addClass('active');
        $('.world-sim-mtab').removeClass('active').filter(`[data-mtab="${tab}"]`).addClass('active');
        $('.world-sim-app').attr('data-mtab', tab);
        if (tab === 'map') refreshMap();
        if (tab === 'history') void renderHistory();
        if (tab === 'conversations') renderConversations();
    });


    // --- Conversation rows ---
    $(document).on('click', '.world-sim-scene-open', async function (e) {
        e.stopPropagation();
        await openScene(String($(this).data('scene')));
    });

    $(document).on('click', '.world-sim-scene-commit', async function (e) {
        e.stopPropagation();
        const $btn = $(this).prop('disabled', true);
        try {
            await commitScene(String($(this).data('scene')));
        } finally {
            $btn.prop('disabled', false);
            renderConversations();
        }
    });

    $(document).on('click', '.world-sim-scene-delete', async function (e) {
        e.stopPropagation();
        const sceneId = String($(this).data('scene'));
        const confirmed = await confirmWorldSimAction({
            title: 'Delete this scene?',
            message: 'The scene and its linked roleplay chat will both be deleted.',
            detail: 'This cannot be undone.',
            confirmLabel: 'Delete scene',
            icon: 'fa-comment-slash',
            danger: true,
        });
        if (!confirmed) return;
        await deleteScene(sceneId);
        renderConversations();
    });

    // --- Settings ---
    $(document).on('change', '#world-sim-history-entries', async () => {
        updateConfig({
            historyEntriesPerCharacter: Number($('#world-sim-history-entries').val()) || getConfig().historyEntriesPerCharacter,
        });
        await saveWorldSimState();
    });
}

/**
 * Ensures a roster entry exists for an ST character avatar, creating it on demand.
 * @param {string} avatar
 * @returns {object|undefined}
 */
function ensureRosterEntry(avatar) {
    const roster = getRoster();
    let entry = Object.values(roster.characters).find(c => c.avatar === avatar);
    if (!entry) {
        addCharacterToRoster(avatar);
        entry = Object.values(roster.characters).find(c => c.avatar === avatar);
        if (entry && !entry.history) entry.history = createEmptyCharacterHistory();
    }
    if (entry && !entry.history) entry.history = createEmptyCharacterHistory();
    return entry;
}

async function renderAll() {
    renderRoster();
    renderSettings();
    if (!bulkInitActive) updateSetupProgress(null, 0);
    await renderHistory();
    renderConversations();
    updateStatusBar();
    refreshMap();
}

function renderRoster() {
    const roster = getRoster();
    const state = getState();
    const $container = $('#world-sim-roster').empty();

    const rosterByAvatar = new Map(Object.values(roster.characters).map(c => [c.avatar, c]));
    let list = characters
        .filter(c => c?.avatar)
        .map(c => ({ avatar: c.avatar, name: c.name || c.avatar, entry: rosterByAvatar.get(c.avatar) || null }));

    const castSize = list.filter(c => c.entry?.included).length;
    const scope = rosterScope ?? (castSize ? 'cast' : 'all');
    $('.world-sim-seg').each(function () {
        $(this).attr('aria-pressed', String($(this).data('scope') === scope));
    });
    if (searchTerm) list = list.filter(c => c.name.toLowerCase().includes(searchTerm));
    if (scope === 'cast') list = list.filter(c => c.entry?.included);
    // Cast members first, then alphabetical.
    list.sort((a, b) => Number(!!b.entry?.included) - Number(!!a.entry?.included) || a.name.localeCompare(b.name));

    $('#world-sim-roster-count').text(`(${list.length})`);

    if (!list.length) {
        const message = scope === 'cast' && !searchTerm
            ? 'The cast is empty. Switch to All cards and turn characters on to add them.'
            : 'No characters match.';
        const $empty = $('<div class="world-sim-empty"></div>').text(message);
        if (scope === 'cast' && !searchTerm) {
            $empty.append('<br>').append('<button type="button" class="menu_button world-sim-empty-action" data-action="add-all">Add all to cast</button>');
        }
        $container.append($empty);
        return;
    }

    for (const item of list) {
        const entry = item.entry;
        const id = entry?.id || avatarToId(item.avatar);
        const included = !!entry?.included;
        const priority = !!entry?.priority;
        const summaryStatus = entry ? getCardContextStatus(id) : { state: 'missing', label: 'No context' };
        const strings = state.characters[id] || { location: '', activity: '', plan: '', x: '', y: '' };
        const avatarUrl = getThumbnailUrl('avatar', item.avatar);

        const $card = $('<div class="world-sim-char"></div>')
            .attr('data-id', id)
            .attr('data-avatar', item.avatar)
            .toggleClass('excluded', !included)
            .toggleClass('selected', selectedCharacterId === id);

        const $row = $(`
            <div class="world-sim-char-row">
                <img class="world-sim-char-avatar" alt="">
                <div class="world-sim-char-name"></div>
                <span class="world-sim-ready-chip"></span>
                <label class="world-sim-toggle" title="In the cast (takes part in the simulation)">
                    <input type="checkbox" class="world-sim-include-char">
                    <span class="track"></span>
                </label>
                <button class="world-sim-summary-toggle" type="button" title="View or edit character context" aria-label="View or edit character context" aria-haspopup="dialog"><i class="fa-solid fa-file-lines" aria-hidden="true"></i></button>
                <button class="world-sim-star" type="button" title="Priority: marks this character as a priority in the prompt that picks who takes part, so the model is more likely to choose them." aria-label="Priority"><i class="fa-solid fa-star"></i></button>
            </div>
        `);
        const readiness = getReadiness(entry, summaryStatus);
        $row.find('.world-sim-ready-chip').text(readiness.label).attr('data-ready', readiness.key);
        $row.find('.world-sim-char-avatar').attr('src', avatarUrl);
        $row.find('.world-sim-char-name').text(item.name);
        $row.find('.world-sim-include-char').prop('checked', included).attr('data-avatar', item.avatar);
        $row.find('.world-sim-summary-toggle')
            .toggleClass('active', activeSummaryEditor?.id === id)
            .toggleClass('missing', summaryStatus.state === 'missing' || summaryStatus.state === 'stale')
            .attr('aria-expanded', activeSummaryEditor?.id === id ? 'true' : 'false')
            .attr('aria-label', summaryStatus.context ? 'View or edit character context' : 'Prepare character context')
            .attr('title', summaryStatus.context ? `Card context: ${summaryStatus.label}` : 'Summarize character for World Sim');
        $row.find('.world-sim-star').toggleClass('active', priority).attr('data-avatar', item.avatar);
        $card.append($row);

        if (expandedChars.has(item.avatar)) {
            $card.append(buildDetail(id, strings, !!entry?.initialized, summaryStatus));
        }

        $container.append($card);
    }
}

/**
 * @param {string} id
 * @param {object} strings
 * @param {boolean} initialized
 */
function buildDetail(id, strings, initialized, summaryStatus) {
    const needsSummary = !summaryStatus.context;
    const $detail = $(`
        <div class="world-sim-char-detail">
            <div class="world-sim-detail-field">
                <label>Location <em>(where the world is)</em></label>
                <input type="text" class="text_pole" data-field="location" placeholder="Place / region name">
            </div>
            <div class="world-sim-detail-field">
                <label>Position <em>(where the character is)</em></label>
                <div class="world-sim-position-row">
                    <input type="number" class="text_pole world-sim-coord" data-field="x" placeholder="X">
                    <input type="number" class="text_pole world-sim-coord" data-field="y" placeholder="Y">
                </div>
            </div>
            <div class="world-sim-detail-field">
                <label>Activity</label>
                <textarea class="text_pole" data-field="activity" placeholder="What they are doing now"></textarea>
            </div>
            <div class="world-sim-detail-field">
                <label>Plan</label>
                <textarea class="text_pole" data-field="plan" placeholder="What they intend to do"></textarea>
            </div>
            <div class="world-sim-detail-actions"></div>
        </div>
    `);
    $detail.find('[data-field="location"]').val(strings.location || '');
    $detail.find('[data-field="x"]').val(strings.x ?? '');
    $detail.find('[data-field="y"]').val(strings.y ?? '');
    $detail.find('[data-field="activity"]').val(strings.activity || '');
    $detail.find('[data-field="plan"]').val(strings.plan || '');

    const $actions = $detail.find('.world-sim-detail-actions');
    const summaryLabel = summaryStatus.context ? 'View summary' : 'Summarize';
    // The next needed action is the primary button: Summarize, then Initialize.
    const summaryClass = needsSummary ? ' world-sim-primary' : '';
    $actions.append(`<button class="world-sim-summary-toggle menu_button${summaryClass}" type="button" aria-haspopup="dialog" aria-expanded="false">${summaryLabel}</button>`);
    if (!initialized) {
        const disabled = bulkInitActive ? ' disabled' : '';
        const initClass = needsSummary ? '' : ' world-sim-primary';
        $actions.append(`<button class="world-sim-init-char menu_button${initClass}" type="button" title="Decide this character's starting state with the AI"${disabled}>Initialize</button>`);
    } else {
        $actions.append('<button class="world-sim-reset-char menu_button menu_button_warning" type="button" title="Clear this character\'s initialization, fields, and World Sim history">Reset</button>');
    }
    return $detail;
}

async function openSummaryEditor(id, characterName, trigger, regenerateOnOpen = false) {
    if (activeSummaryEditor) {
        activeSummaryEditor.textarea.focus();
        return;
    }

    const initialStatus = getCardContextStatus(id);
    const content = document.createElement('section');
    content.className = 'world-sim-summary-popup';
    content.innerHTML = `
        <header class="world-sim-summary-popup-head">
            <h3 id="world-sim-summary-dialog-title"></h3>
            <div class="world-sim-summary-popup-meta" aria-live="polite">
                <span class="world-sim-summary-status"></span>
            </div>
        </header>
        <div class="world-sim-summary-popup-field">
            <textarea class="text_pole world-sim-summary-text" aria-label="Character context" autofocus spellcheck="true"></textarea>
        </div>
        <footer class="world-sim-summary-popup-actions">
            <span class="world-sim-summary-save-state" role="status" aria-live="polite"></span>
            <div class="world-sim-summary-buttons">
                <button class="world-sim-summary-discard menu_button" type="button" hidden>
                    <span>Discard</span>
                </button>
                <button class="world-sim-summary-regenerate menu_button" type="button">
                    <i class="fa-solid fa-arrows-rotate" aria-hidden="true"></i><span>Regenerate</span>
                </button>
                <button class="world-sim-summary-close menu_button world-sim-primary" type="button">
                    <span>Done</span>
                </button>
            </div>
        </footer>
    `;

    const title = content.querySelector('#world-sim-summary-dialog-title');
    const textarea = content.querySelector('.world-sim-summary-text');
    const status = content.querySelector('.world-sim-summary-status');
    const saveState = content.querySelector('.world-sim-summary-save-state');
    const discardButton = content.querySelector('.world-sim-summary-discard');
    const regenerateButton = content.querySelector('.world-sim-summary-regenerate');
    const closeButton = content.querySelector('.world-sim-summary-close');
    title.textContent = characterName;
    textarea.value = initialStatus.context?.text || '';
    status.textContent = regenerateOnOpen ? 'Preparing…' : initialStatus.label;
    status.dataset.state = regenerateOnOpen ? '' : initialStatus.state;
    saveState.textContent = '';

    let popup;
    const session = {
        id,
        popup: null,
        trigger,
        textarea,
        status,
        saveState,
        discardButton,
        regenerateButton,
        closeButton,
        dirty: false,
        discarding: false,
        closing: false,
        revision: 0,
        countTimer: null,
        saveTimer: null,
        savePromise: null,
        busyPromise: null,
        abortController: null,
        outsidePointerHandler: null,
    };

    popup = new Popup(content, POPUP_TYPE.DISPLAY, '', {
        wider: true,
        large: true,
        leftAlign: true,
        animation: 'fast',
        onClosing: async () => {
            if (session.closing) return false;
            session.closing = true;
            let allowClose = false;
            try {
                if (session.abortController) {
                    session.abortController.abort();
                }
                if (session.busyPromise) await session.busyPromise;
                if (session.discarding) {
                    allowClose = true;
                    return true;
                }
                if (await persistSummaryDraft(session)) {
                    allowClose = true;
                    return true;
                }

                const discard = await confirmWorldSimAction({
                    title: 'Discard unsaved changes?',
                    message: 'This character context could not be saved.',
                    detail: 'Close anyway and keep the previously saved context?',
                    confirmLabel: 'Discard changes',
                    icon: 'fa-triangle-exclamation',
                    danger: true,
                });
                if (!discard) return false;
                session.dirty = false;
                clearTimeout(session.countTimer);
                clearTimeout(session.saveTimer);
                allowClose = true;
                return true;
            } finally {
                if (!allowClose) session.closing = false;
            }
        },
        onClose: () => {
            clearSummaryEditorTimers(session);
            document.removeEventListener('pointerdown', session.outsidePointerHandler, true);
            if (activeSummaryEditor === session) activeSummaryEditor = null;
            renderRoster();
            const nextTrigger = Array.from(document.querySelectorAll('.world-sim-char'))
                .find(card => String(card.dataset.id || '') === id)
                ?.querySelector('.world-sim-summary-toggle');
            nextTrigger?.focus();
        },
        onOpen: () => {
            trigger.setAttribute('aria-expanded', 'true');
            textarea.focus();
            if (regenerateOnOpen) void regenerateSummaryInEditor(session);
        },
    });
    popup.dlg.classList.add('world-sim-dialog', 'world-sim-summary-dialog');
    popup.dlg.setAttribute('aria-labelledby', 'world-sim-summary-dialog-title');
    session.popup = popup;
    activeSummaryEditor = session;

    textarea.addEventListener('input', () => scheduleSummaryDraftSave(session));
    discardButton.addEventListener('click', () => discardSummaryDraft(session));
    regenerateButton.addEventListener('click', () => void regenerateSummaryInEditor(session));
    closeButton.addEventListener('click', () => void popup.completeAffirmative());

    session.outsidePointerHandler = event => {
        if (!popup.dlg.open || session.closing) return;
        if (event.target instanceof Element && event.target.closest('#toast-container, .toast')) return;
        const openDialogs = document.querySelectorAll('dialog.popup[open]');
        if (openDialogs[openDialogs.length - 1] !== popup.dlg) return;
        const bounds = popup.dlg.getBoundingClientRect();
        const outside = event.clientX < bounds.left
            || event.clientX > bounds.right
            || event.clientY < bounds.top
            || event.clientY > bounds.bottom;
        if (outside) void popup.completeCancelled();
    };

    const popupResult = popup.show();
    document.addEventListener('pointerdown', session.outsidePointerHandler, true);
    await popupResult;
}

function updateSummaryDiscardVisibility(session) {
    session.discardButton.hidden = !session.dirty || Boolean(session.abortController);
}

function discardSummaryDraft(session) {
    if (session.abortController) return;
    clearTimeout(session.countTimer);
    clearTimeout(session.saveTimer);
    session.revision++;
    session.dirty = false;
    const savedStatus = getCardContextStatus(session.id);
    session.textarea.value = savedStatus.context?.text || '';
    session.status.textContent = savedStatus.label;
    session.status.dataset.state = savedStatus.state;
    session.saveState.textContent = 'Changes discarded';
    session.saveState.dataset.state = '';
    updateSummaryDiscardVisibility(session);
    session.textarea.focus();
}

function scheduleSummaryDraftSave(session) {
    session.dirty = true;
    session.revision++;
    session.saveState.textContent = '';
    session.saveState.dataset.state = '';
    updateSummaryDiscardVisibility(session);
    clearTimeout(session.countTimer);
    clearTimeout(session.saveTimer);

    const revision = session.revision;
    session.countTimer = setTimeout(async () => {
        const count = await getTokenCountAsync(session.textarea.value, 0);
        if (revision !== session.revision || activeSummaryEditor !== session) return;
        session.status.textContent = `${count} / ${CARD_CONTEXT_TOKEN_LIMIT} tokens · edited`;
        session.status.dataset.state = count > CARD_CONTEXT_TOKEN_LIMIT ? 'stale' : 'edited';
        if (count > CARD_CONTEXT_TOKEN_LIMIT) {
            clearTimeout(session.saveTimer);
            session.saveState.textContent = 'Over token limit — not saved';
            session.saveState.dataset.state = 'error';
        }
    }, 200);

    session.saveTimer = setTimeout(() => void persistSummaryDraft(session), 800);
}

async function persistSummaryDraft(session) {
    clearTimeout(session.saveTimer);
    if (session.savePromise) await session.savePromise;
    clearTimeout(session.saveTimer);
    if (!session.dirty) return true;

    const draft = session.textarea.value;
    session.saveState.textContent = 'Saving…';
    session.saveState.dataset.state = '';
    session.savePromise = (async () => {
        try {
            const context = await saveEditedCardContext(session.id, draft);
            if (session.textarea.value === draft) {
                session.textarea.value = context.text;
                session.dirty = false;
                const nextStatus = getCardContextStatus(session.id);
                session.status.textContent = nextStatus.label;
                session.status.dataset.state = nextStatus.state;
                session.saveState.textContent = 'Saved';
                session.saveState.dataset.state = 'saved';
                updateSummaryDiscardVisibility(session);
            } else {
                scheduleSummaryDraftSave(session);
            }
            return true;
        } catch (error) {
            session.saveState.textContent = error?.message || String(error);
            session.saveState.dataset.state = 'error';
            updateSummaryDiscardVisibility(session);
            return false;
        } finally {
            session.savePromise = null;
        }
    })();
    return await session.savePromise;
}

async function regenerateSummaryInEditor(session) {
    if (session.abortController) {
        session.abortController.abort();
        return;
    }
    if (manualRunActive || summaryBatchActive || bulkInitActive || session.busyPromise) {
        toastr.warning('Finish the current World Sim operation first.', 'World Sim');
        return;
    }
    clearTimeout(session.countTimer);
    clearTimeout(session.saveTimer);
    if (session.savePromise) {
        try {
            await session.savePromise;
        } catch {
            // Proceeding with regeneration replaces any invalid draft.
        }
    }

    const controller = new AbortController();
    session.abortController = controller;
    session.busyPromise = (async () => {
        const previousText = session.textarea.value;
        const wasDirty = session.dirty;
        let succeeded = false;
        let cancelled = false;
        session.textarea.readOnly = true;
        session.textarea.value = '';
        session.textarea.classList.add('world-sim-summary-streaming');
        session.regenerateButton.classList.add('menu_button_warning');
        session.regenerateButton.innerHTML = '<i class="fa-solid fa-stop" aria-hidden="true"></i><span>Cancel</span>';
        updateSummaryDiscardVisibility(session);
        session.status.textContent = 'Preparing…';
        session.status.dataset.state = '';
        session.saveState.textContent = '';
        session.saveState.dataset.state = '';
        try {
            const context = await ensureCharacterCardContext(session.id, {
                force: true,
                ignorePaused: true,
                signal: controller.signal,
                onProgress: message => {
                    session.status.textContent = message;
                },
                onStream: update => renderSummaryGenerationStream(session, update),
            });
            session.textarea.value = context.text || '';
            session.dirty = false;
            succeeded = true;
            const nextStatus = getCardContextStatus(session.id);
            session.status.textContent = nextStatus.label;
            session.status.dataset.state = nextStatus.state;
            session.saveState.textContent = 'Saved';
            session.saveState.dataset.state = 'saved';
            toastr.success('Character context regenerated.', 'World Sim');
        } catch (error) {
            cancelled = error?.name === 'AbortError';
            session.textarea.value = previousText;
            session.dirty = wasDirty;
            if (cancelled) {
                session.saveState.textContent = 'Generation cancelled';
                session.saveState.dataset.state = '';
            } else {
                session.saveState.textContent = error?.message || String(error);
                session.saveState.dataset.state = 'error';
                toastr.error(error?.message || String(error), 'World Sim Context');
            }
        } finally {
            if (session.abortController === controller) session.abortController = null;
            session.textarea.readOnly = false;
            session.textarea.classList.remove('world-sim-summary-streaming', 'world-sim-summary-streaming-reasoning');
            session.regenerateButton.classList.remove('menu_button_warning');
            session.regenerateButton.innerHTML = '<i class="fa-solid fa-arrows-rotate" aria-hidden="true"></i><span>Regenerate</span>';
            if (!succeeded) {
                const priorStatus = getCardContextStatus(session.id);
                session.status.textContent = priorStatus.context
                    ? priorStatus.label
                    : (cancelled ? 'No context' : 'Generation failed');
                session.status.dataset.state = priorStatus.context ? priorStatus.state : 'missing';
            }
            updateSummaryDiscardVisibility(session);
            if (session.textarea.isConnected && session.popup?.dlg?.open) session.textarea.focus();
            updateStatusBar();
        }
    })();
    await session.busyPromise;
    session.busyPromise = null;
}

function renderSummaryGenerationStream(session, update) {
    const reasoning = String(update?.reasoning || '');
    const content = String(update?.content || '');
    const showingReasoning = Boolean(update?.isThinking && reasoning);
    session.textarea.value = showingReasoning ? reasoning : content;
    session.textarea.classList.toggle('world-sim-summary-streaming-reasoning', showingReasoning);
    session.status.textContent = showingReasoning ? 'Reasoning…' : 'Writing context…';
    session.status.dataset.state = '';
    session.textarea.scrollTop = session.textarea.scrollHeight;
}

function clearSummaryEditorTimers(session) {
    clearTimeout(session.countTimer);
    clearTimeout(session.saveTimer);
    session.trigger?.setAttribute('aria-expanded', 'false');
}

/** Readiness chip for a roster row: Not in cast / Needs summary / Needs init / Ready. */
function getReadiness(entry, summaryStatus) {
    if (!entry?.included) return { key: 'not-in-cast', label: 'Not in cast' };
    if (!summaryStatus?.context) return { key: 'needs-summary', label: 'Needs summary' };
    if (!entry.initialized) return { key: 'needs-init', label: 'Needs init' };
    return { key: 'ready', label: 'Ready' };
}

/** Cast members that still need a summary or initialization. */
function getCastNeedingPrep() {
    return getCastMembers().filter(entry => !getCardContextStatus(entry.id).context || !entry.initialized);
}

/** Summarize then initialize the cast members that need it (same queues as the bulk buttons). */
async function prepareCast() {
    if (summaryBatchActive || bulkInitActive || manualRunActive) return;
    const needing = getCastNeedingPrep();
    if (!needing.length) return;
    const confirmed = await confirmWorldSimAction({
        title: `Prepare ${needing.length} cast member${needing.length === 1 ? '' : 's'}?`,
        message: 'World Sim will summarize their cards and initialize them, one at a time.',
        detail: `You can pause after the current character finishes.${toolApprovalNote()}`,
        confirmLabel: 'Prepare cast',
        icon: 'fa-wand-magic-sparkles',
    });
    if (!confirmed) return;
    const needSummary = needing.filter(entry => !getCardContextStatus(entry.id).context);
    if (needSummary.length) {
        await summarizeAllCharacters(needSummary);
        if (summaryBatchStopRequested || needSummary.some(entry => !getCardContextStatus(entry.id).context)) return;
    }
    const targets = getBulkInitializeTargets();
    if (targets.length) await startBulkInitializeQueue(targets);
}

function renderSettings() {
    const config = getConfig();
    $('#world-sim-history-entries').val(config.historyEntriesPerCharacter);
    $('#world-sim-review-selection').prop('checked', config.reviewSelection !== false);
    $('#world-sim-review-prompts').prop('checked', !!config.reviewPrompts);
    renderSetupControls();
}

/** Clicking an event selects its character in the roster and on the map, without switching tabs. */
function selectCharacterFromGraph(characterId) {
    if (!characterId) return;
    selectedCharacterId = characterId;
    selectCharacterOnMap(characterId, { focus: false });
    renderRoster();
    document.querySelector(`.world-sim-char[data-id="${CSS.escape(characterId)}"]`)?.scrollIntoView({ block: 'nearest' });
}

/** Stable scene key per logical event; never null so two events cannot share a scene. */
function sceneKeyForEvent(event) {
    return `event:${event.logicalEventId}`;
}

async function renderHistory() {
    const timelineContainer = document.getElementById('world-sim-history');
    if (timelineContainer) {
        historyController = renderHistoryTimeline(timelineContainer, getEventHistory(), getRoster(), {
            renderEmpty: container => renderEmptyState(container, 'Events appear here as a graph, one lane per character.'),
            revisionIndex: getRevisionIndex(),
            getRevision: revisionId => getRevisionIndex().revisions?.[revisionId] || null,
            onShowOnMap: event => {
                selectedCharacterId = event.characterId;
                if (selectCharacterOnMap(event.characterId)) activateMapView();
            },
            onDetails: event => openRevisionDetails(event.revisionId),
            onSelectCharacter: characterId => selectCharacterFromGraph(characterId),
            getScene: event => getSceneByCycle(sceneKeyForEvent(event)),
            onOpenScene: async event => {
                await startRoleplayChat(event.characterIds, {
                    cycleId: sceneKeyForEvent(event),
                    baseRevisionId: event.revisionId,
                });
                renderConversations();
                await renderHistory();
            },
            onCommitScene: async (event, scene) => {
                await commitScene(scene.sceneId);
                renderConversations();
                await renderHistory();
            },
            onCreateOption: event => openGuidedRunPanel({
                baseRevisionId: event.revisionId,
                parentSummary: event.summary,
            }),
        });
    }
}

async function openGuidedRunPanel({ baseRevisionId = null, parentSummary = '' } = {}) {
    if (manualRunActive || summaryBatchActive || bulkInitActive) {
        toastr.warning('Finish or pause the current World Sim operation first.', 'World Sim');
        return null;
    }

    const revisionIndex = getRevisionIndex();
    const snapshot = baseRevisionId && baseRevisionId !== revisionIndex.headId
        ? await loadRevisionSnapshot(baseRevisionId)
        : null;
    const eligible = Object.values(getRoster().characters || {})
        .filter(character => character.included && (snapshot?.characters?.[character.id]?.initialized ?? character.initialized))
        .sort((a, b) => String(a.name || a.id).localeCompare(String(b.name || b.id)));
    if (!eligible.length) {
        toastr.warning('Add at least one character to the cast and initialize it first.', 'World Sim');
        return null;
    }

    const content = document.createElement('section');
    content.className = 'world-sim-guided-run';
    content.innerHTML = `
        <header class="world-sim-popup-hero">
            <div class="world-sim-popup-hero-icon" aria-hidden="true"><i class="fa-solid fa-compass"></i></div>
            <div class="world-sim-popup-hero-copy">
                <h3 id="world-sim-guided-dialog-title"></h3>
                <div class="world-sim-guided-parent"></div>
            </div>
        </header>
        <label class="world-sim-guided-action">
            <strong>What happens next?</strong>
            <textarea class="text_pole" rows="6" required autofocus placeholder="Describe the action or direction for this event…"></textarea>
        </label>
        <details class="world-sim-guided-characters">
            <summary>Cast <span>(optional)</span></summary>
            <div class="world-sim-guided-character-help">Leave everyone on Automatic to let the model choose.</div>
            <div class="world-sim-guided-character-list"></div>
            <label class="world-sim-guided-exact checkbox_label">
                <input type="checkbox">
                <span>Use only the characters marked Must involve</span>
            </label>
        </details>
        <footer class="world-sim-guided-actions">
            <button class="world-sim-guided-cancel menu_button" type="button">Cancel</button>
            <button class="world-sim-guided-submit menu_button" type="button" disabled>Advance with guidance</button>
        </footer>
    `;

    content.querySelector('h3').textContent = baseRevisionId ? 'Branch from here' : 'Guide the next event';
    const parent = content.querySelector('.world-sim-guided-parent');
    parent.textContent = baseRevisionId
        ? `After: ${parentSummary || 'selected event'}`
        : 'Continues from the latest event';
    const list = content.querySelector('.world-sim-guided-character-list');
    for (const character of eligible) {
        const row = document.createElement('label');
        row.className = 'world-sim-guided-character';
        const name = document.createElement('span');
        name.textContent = character.name || character.id;
        const select = document.createElement('select');
        select.className = 'text_pole';
        select.dataset.characterId = character.id;
        select.innerHTML = '<option value="auto">Automatic</option><option value="include">Must involve</option><option value="exclude">Must not involve</option>';
        row.append(name, select);
        list.append(row);
    }

    const textarea = content.querySelector('textarea');
    const exact = content.querySelector('.world-sim-guided-exact input');
    const cancel = content.querySelector('.world-sim-guided-cancel');
    const submit = content.querySelector('.world-sim-guided-submit');
    const popup = new Popup(content, POPUP_TYPE.DISPLAY, '', { wider: true, large: true, leftAlign: true, animation: 'fast' });
    popup.dlg.classList.add('world-sim-dialog', 'world-sim-guided-dialog');
    popup.dlg.setAttribute('aria-labelledby', 'world-sim-guided-dialog-title');
    let submittedRequest = null;
    textarea.addEventListener('input', () => { submit.disabled = !textarea.value.trim(); });
    cancel.addEventListener('click', () => void popup.completeCancelled());
    submit.addEventListener('click', async () => {
        const guidance = textarea.value.trim();
        if (!guidance) return;
        const includedCharacterIds = [];
        const excludedCharacterIds = [];
        for (const select of list.querySelectorAll('select[data-character-id]')) {
            if (select.value === 'include') includedCharacterIds.push(select.dataset.characterId);
            if (select.value === 'exclude') excludedCharacterIds.push(select.dataset.characterId);
        }
        if (exact.checked && !includedCharacterIds.length) {
            toastr.warning('Mark at least one character as Must involve, or turn off the option to use only those characters.', 'World Sim');
            return;
        }

        submittedRequest = {
            guidance,
            baseRevisionId,
            includedCharacterIds,
            excludedCharacterIds,
            exactCharacterSelection: exact.checked,
        };
        await popup.completeAffirmative();
    });

    await popup.show();
    if (!submittedRequest) return null;
    return await executeGuidedRun(submittedRequest);
}

async function executeGuidedRun(request) {
    if (manualRunActive || summaryBatchActive || bulkInitActive) {
        toastr.warning('Finish or pause the current World Sim operation first.', 'World Sim');
        return null;
    }

    let outcome = null;
    guidedRunActive = true;
    manualRunActive = true;
    summaryBatchStatus = request.baseRevisionId ? 'Branching event' : 'Guided event';
    updateStatusBar();
    try {
        outcome = await runGuidedCycle(request);
        if (outcome?.status === 'complete') {
            await renderAll();
        } else if (outcome?.status === 'failed') {
            toastr.error(outcome?.reason || 'The guided event failed.', 'World Sim');
        } else if (outcome?.status !== 'cancelled') {
            toastr.warning(outcome?.reason || 'The guided event did not complete.', 'World Sim');
        }
    } catch (error) {
        console.error(error);
        toastr.error(error?.message || String(error), 'World Sim');
    } finally {
        guidedRunActive = false;
        manualRunActive = false;
        summaryBatchStatus = '';
        updateStatusBar();
    }
    return outcome;
}

function activateHistoryView() {
    $('.world-sim-tab').removeClass('active').filter('[data-tab="history"]').addClass('active');
    $('.world-sim-tabpane').removeClass('active');
    $('#world-sim-history-tab').addClass('active');
    $('.world-sim-mtab').removeClass('active').filter('[data-mtab="history"]').addClass('active');
    $('.world-sim-app').attr('data-mtab', 'history');
}

/** Switches to the History tab and pans to the event a revision created. */
async function showRevisionOnGraph(revisionId) {
    activateHistoryView();
    await renderHistory();
    historyController?.focusRevision(revisionId);
}

function scrollRevisionHeadIntoView() {
    document.querySelector('.world-sim-revision-node.current')?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
}

async function openRevisionDetails(revisionId) {
    const revision = getRevisionIndex().revisions?.[revisionId];
    if (!revision) return;
    const parentSnapshot = revision.parentId ? await loadRevisionSnapshot(revision.parentId) : null;
    const content = document.createElement('section');
    content.className = 'world-sim-revision-popup';
    const characterRows = Object.entries(revision.characterChanges || {}).map(([id, fields]) => {
        const name = getRosterCharacter(id)?.name || id;
        const changes = Object.entries(fields || {}).map(([field, values]) => `${field}: ${String(values.before ?? '—')} → ${String(values.after ?? '—')}`).join('\n');
        return `${name}\n${changes}`;
    }).join('\n\n');
    content.innerHTML = `
        <header class="world-sim-popup-hero">
            <div class="world-sim-popup-hero-icon" aria-hidden="true"><i class="fa-solid fa-code-branch"></i></div>
            <div class="world-sim-popup-hero-copy">
                <h3 id="world-sim-revision-dialog-title"></h3>
                <div class="world-sim-revision-popup-meta"></div>
            </div>
        </header>
        <section class="world-sim-revision-changes" aria-labelledby="world-sim-revision-changes-title">
            <h4 id="world-sim-revision-changes-title">Changes in this revision</h4>
            <pre class="world-sim-revision-popup-diffs"></pre>
        </section>
        <label class="world-sim-revision-guidance">
            <strong>Branch from here</strong>
            <span>Describe how this alternate path should unfold.</span>
            <textarea class="text_pole" rows="5" required placeholder="What happens next?"></textarea>
        </label>
        <footer class="world-sim-revision-actions">
            <button class="world-sim-branch-action menu_button" type="button" disabled><i class="fa-solid fa-code-branch"></i><span>Create branch</span></button>
        </footer>
    `;
    content.querySelector('h3').textContent = revision.summary || 'World revision';
    content.querySelector('.world-sim-revision-popup-meta').textContent = revision.source || 'world';
    const generation = revision.generation ? `Generation metadata:\n${JSON.stringify(revision.generation, null, 2)}` : '';
    content.querySelector('.world-sim-revision-popup-diffs').textContent = [characterRows, ...(revision.sharedWorldChanges || []), generation].filter(Boolean).join('\n\n') || (parentSnapshot ? 'No summarized field changes.' : 'Root snapshot.');
    const textarea = content.querySelector('textarea');
    const button = content.querySelector('.world-sim-branch-action');
    textarea.addEventListener('input', () => { button.disabled = !textarea.value.trim(); });
    const popup = new Popup(content, POPUP_TYPE.DISPLAY, '', { wider: true, large: true, leftAlign: true });
    popup.dlg.classList.add('world-sim-dialog', 'world-sim-revision-dialog');
    popup.dlg.setAttribute('aria-labelledby', 'world-sim-revision-dialog-title');
    let pendingBranchGuidance = '';
    button.addEventListener('click', async () => {
        const guidance = textarea.value.trim();
        if (!guidance) return;
        if (manualRunActive || summaryBatchActive || bulkInitActive) {
            toastr.warning('Finish or pause the current World Sim operation first.', 'World Sim');
            return;
        }
        pendingBranchGuidance = guidance;
        await popup.completeAffirmative();
    });
    await popup.show();
    if (pendingBranchGuidance) {
        await executeGuidedRun({ baseRevisionId: revisionId, guidance: pendingBranchGuidance });
    }
}

/**
 * Renders the Conversations tab: the list of expanded roleplay scenes.
 * Each scene opens its backing group chat; the group itself is hidden from the main grid.
 */
function renderConversations() {
    const scenes = getScenes();
    const $container = $('#world-sim-conversations').empty();

    if (!scenes.length) {
        $container.append('<div class="world-sim-empty">Scenes you open from an event appear here. Click an event in History and choose “Open scene”.</div>');
        return;
    }

    for (const scene of scenes.slice().reverse()) {
        const $scene = $('<div class="world-sim-scene"></div>')
            .attr('data-scene', scene.sceneId)
            .toggleClass('committed', !!scene.committed);

        const $avatars = $('<div class="world-sim-scene-avatars"></div>');
        for (const id of scene.characterIds || []) {
            const char = getRosterCharacter(id);
            if (char?.avatar) {
                $avatars.append($('<img alt="">').attr('src', getThumbnailUrl('avatar', char.avatar)).attr('title', char.name || id));
            }
        }

        const $meta = $('<div class="world-sim-scene-meta"></div>');
        $('<div class="world-sim-scene-title"></div>').text(scene.title || 'Scene').appendTo($meta);
        const when = scene.createdAt ? new Date(scene.createdAt).toLocaleString() : '';
        const committed = scene.committed ? 'committed' : '';
        $('<div class="world-sim-scene-sub"></div>').text([when, committed].filter(Boolean).join(' · ')).appendTo($meta);

        const $actions = $('<div class="world-sim-scene-actions"></div>');
        $('<button class="world-sim-scene-open menu_button" type="button" title="Open this scene"><i class="fa-solid fa-up-right-from-square"></i></button>')
            .attr('data-scene', scene.sceneId).appendTo($actions);
        $('<button class="world-sim-scene-commit menu_button" type="button" title="Commit this scene back to world state (collapse it into the characters\' summaries)"><i class="fa-solid fa-down-left-and-up-right-to-center"></i></button>')
            .attr('data-scene', scene.sceneId).appendTo($actions);
        $('<button class="world-sim-scene-delete menu_button menu_button_icon" type="button" title="Delete this scene"><i class="fa-solid fa-trash-can"></i></button>')
            .attr('data-scene', scene.sceneId).appendTo($actions);

        $scene.append($avatars, $meta, $actions);
        $container.append($scene);
    }
}

/**
 * @param {string} field
 * @param {string} before
 * @param {string} after
 */
function updateStatusBar() {
    renderSetupControls();

    const runState = getRunState();
    const runIsLive = runState.active && !!runState.run;
    const runBusy = manualRunActive && !(runIsLive && runState.run.detached);
    $('#world-sim-run-now')
        .prop('disabled', bulkInitActive || summaryBatchActive || guidedRunActive)
        .toggleClass('menu_button_warning', manualRunActive && fastForwardStopRequested)
        .html(manualRunActive
            ? (fastForwardStopRequested
                ? '<span>Stopping…</span>'
                : '<span>Stop after this event</span>')
            : '<span>Advance</span>');
    $('#world-sim-run-guided').prop('disabled', manualRunActive || summaryBatchActive || bulkInitActive);
    $('#world-sim-run-count').prop('disabled', manualRunActive);
    $('#world-sim-status-dot').toggleClass('running', runBusy || summaryBatchActive || bulkInitActive || (runIsLive && !runState.run.detached));

    const next = getNextStep();
    let status;
    let action = null;
    if (bulkInitActive && bulkInitStopRequested) status = 'Pausing initialization after current character…';
    else if (bulkInitActive) status = 'Initializing…';
    else if (summaryBatchActive && summaryBatchStopRequested) status = 'Pausing summarization after current character…';
    else if (summaryBatchActive) status = summaryBatchStatus || 'Summarizing…';
    else if (runIsLive) {
        const prefix = manualRunActive && summaryBatchStatus ? `${summaryBatchStatus} · ` : '';
        status = `${prefix}${describeRunStatus(runState.run)}`;
    } else if (guidedRunActive) status = 'Running guided event…';
    else if (manualRunActive) status = summaryBatchStatus || 'Advancing…';
    else if (runState.run && ['failed', 'stopped'].includes(runState.run.stage)) status = describeRunStatus(runState.run);
    else {
        status = next.text;
        action = next;
    }
    $('#world-sim-status').text(status);
    $('#world-sim-status-action')
        .prop('hidden', !action?.actionLabel)
        .data('action', action?.action || '')
        .text(action?.actionLabel || '')
        .prop('disabled', summaryBatchActive || bulkInitActive || manualRunActive);
    refreshMapEmptyOverlay();
}

/** What the user should do next, from cast / readiness / history state. */
function getNextStep() {
    const cast = getCastMembers();
    if (!cast.length) return { text: 'Add characters to the cast to begin.' };
    const needing = getCastNeedingPrep();
    if (needing.length) {
        return { text: `${needing.length} of ${cast.length} cast members need preparing.`, actionLabel: 'Prepare cast', action: 'prepare' };
    }
    const events = Object.values(getEventHistory().events || {}).filter(event => event.kind !== 'initialize');
    if (!events.length) return { text: 'Ready. Advance to create the first event.', actionLabel: 'Advance', action: 'advance' };
    return { text: `Ready · ${events.length} event${events.length === 1 ? '' : 's'}` };
}

/** Renders a one-sentence empty state with the action that gets the user going. */
function renderEmptyState(container, sentence) {
    const next = getNextStep();
    const empty = document.createElement('div');
    empty.className = 'world-sim-empty';
    const text = document.createElement('p');
    text.textContent = next.action || !getCastMembers().length ? `${sentence} ${next.text}` : sentence;
    empty.append(text);
    if (next.actionLabel) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'menu_button world-sim-empty-action';
        button.dataset.action = next.action;
        button.textContent = next.actionLabel;
        empty.append(button);
    }
    container.replaceChildren(empty);
}

function ensureMapEmptyOverlay() {
    const map = document.getElementById('world-sim-map');
    if (!map || map.querySelector('.world-sim-map-empty')) return;
    const overlay = document.createElement('div');
    overlay.className = 'world-sim-map-empty';
    overlay.hidden = true;
    map.append(overlay);
}

function refreshMapEmptyOverlay() {
    const overlay = document.querySelector('#world-sim-map .world-sim-map-empty');
    if (!overlay) return;
    const hasLocations = Object.keys(getLocations().locations || {}).length > 0;
    overlay.hidden = hasLocations;
    if (!hasLocations) renderEmptyState(overlay, 'Locations the characters visit appear here once they are initialized.');
}

function toolApprovalNote() {
    return power_user.tool_click_to_execute ? " You will approve each character's tool call in chat." : '';
}

function getBulkInitializeTargets() {
    const targets = [];

    for (const entry of getCastMembers()) {
        if (entry.initialized) continue;
        targets.push(entry);
    }

    return targets;
}

/** Included characters (the cast), in roster order. */
function getCastMembers() {
    return Object.values(getRoster().characters || {}).filter(entry => entry.included);
}

async function summarizeAllCharacters(targets = getCastMembers()) {
    if (!targets.length) {
        toastr.info('Add characters to the cast first.', 'World Sim');
        return;
    }

    summaryBatchActive = true;
    summaryBatchStopRequested = false;
    summaryBatchStatus = `Preparing ${targets.length} characters…`;
    renderSettings();
    updateStatusBar();
    let completed = 0;
    try {
        for (let i = 0; i < targets.length; i++) {
            const target = targets[i];
            summaryBatchStatus = `${target.name} · ${i + 1} of ${targets.length}`;
            renderSettings();
            updateStatusBar();
            await ensureCharacterCardContext(target.id, {
                ignorePaused: true,
                onProgress: message => {
                    summaryBatchStatus = `${i + 1} of ${targets.length} · ${message}`;
                    renderSettings();
                    updateStatusBar();
                },
            });
            completed += 1;
            renderRoster();
            if (summaryBatchStopRequested) break;
        }
        if (summaryBatchStopRequested) {
            toastr.info(`Summarization paused after ${completed} of ${targets.length} characters.`, 'World Sim');
        } else {
            toastr.success(`Prepared summaries for ${completed} characters.`, 'World Sim');
        }
    } catch (error) {
        toastr.error(error?.message || String(error), 'World Sim Summary');
    } finally {
        summaryBatchActive = false;
        summaryBatchStopRequested = false;
        summaryBatchStatus = '';
        await saveWorldSimState();
        renderSettings();
        renderRoster();
        updateStatusBar();
    }
}

function updateSetupProgress(doneCount, totalCount, currentName = '') {
    renderSetupControls();
    if (!bulkInitActive || doneCount === null) return;
    const progress = currentName ? `${currentName} ${doneCount + 1}/${totalCount}` : `Initializing ${doneCount}/${totalCount}`;
    $('#world-sim-init-all').attr('title', progress);
}

function renderSetupControls() {
    const setupBusy = manualRunActive || bulkInitActive || summaryBatchActive;
    $('#world-sim-include-all')
        .prop('disabled', setupBusy)
        .html(`<span>${areAllCharactersIncluded() ? 'Clear cast' : 'Add all to cast'}</span>`);

    const noCast = getCastMembers().length === 0;
    const noCastTip = 'Add characters to the cast first.';
    $('#world-sim-init-all')
        .prop('disabled', bulkInitStopRequested || summaryBatchActive || manualRunActive || (noCast && !bulkInitActive))
        .attr('title', bulkInitActive ? 'Stop initialization after the current character finishes' : noCast ? noCastTip : 'Initialize every cast member that has not been initialized yet')
        .html(bulkInitActive
            ? (bulkInitStopRequested
                ? '<span>Pausing After Current…</span>'
                : '<span>Pause Initialization</span>')
            : '<span>Initialize cast</span>');

    $('#world-sim-summary-all')
        .prop('disabled', summaryBatchStopRequested || bulkInitActive || manualRunActive || (noCast && !summaryBatchActive))
        .attr('title', summaryBatchActive ? 'Stop summarization after the current character finishes' : noCast ? noCastTip : 'Prepare World Sim context for every cast member')
        .html(summaryBatchActive
            ? (summaryBatchStopRequested
                ? '<span>Pausing After Current…</span>'
                : '<span>Pause Summarization</span>')
            : '<span>Summarize cast</span>');

    $('#world-sim-reset-all').prop('disabled', setupBusy);
}

function activateMapView() {
    $('.world-sim-tab').removeClass('active');
    $('.world-sim-tab[data-tab="map"]').addClass('active');
    $('.world-sim-tabpane').removeClass('active');
    $('#world-sim-map-tab').addClass('active');

    $('.world-sim-mtab').removeClass('active');
    $('.world-sim-mtab[data-mtab="map"]').addClass('active');
    $('.world-sim-app').attr('data-mtab', 'map');
    refreshMap({ viewBox: true, grid: true, locations: true, pins: true, list: true });
}

function areAllCharactersIncluded() {
    const avatarChars = characters.filter(c => c?.avatar && c.avatar !== WORLD_CHARACTER_AVATAR);
    const roster = getRoster();
    if (!avatarChars.length) return false;

    for (const char of avatarChars) {
        const entry = Object.values(roster.characters || {}).find(item => item.avatar === char.avatar);
        if (!entry?.included) return false;
    }

    return true;
}

function canBulkInitializeUnattended() {
    return !power_user.tool_click_to_execute && !!power_user.tool_auto_continue;
}

function shouldBulkInitializeAutoAdvance() {
    return !!power_user.tool_auto_continue;
}

async function startBulkInitializeQueue(targets) {
    stopBulkInitializePolling();
    bulkInitQueue = {
        ids: targets.map(target => target.id),
        total: targets.length,
        currentIndex: 0,
        currentCharacterId: null,
        starting: false,
        autoAdvance: shouldBulkInitializeAutoAdvance(),
        unattended: canBulkInitializeUnattended(),
    };
    bulkInitActive = true;
    bulkInitStopRequested = false;
    updateSetupProgress(0, targets.length);
    renderRoster();
    refreshMap();
    updateStatusBar();
    await continueBulkInitializeQueue();
}

async function continueBulkInitializeQueue() {
    if (!bulkInitQueue) return;

    if (bulkInitQueue.currentIndex >= bulkInitQueue.total) {
        const total = bulkInitQueue.total;
        finishBulkInitializeQueue();
        toastr.success(`Initialized ${total} character${total === 1 ? '' : 's'}.`, 'World Sim');
        return;
    }

    const id = bulkInitQueue.ids[bulkInitQueue.currentIndex];
    const target = getRosterCharacter(id);
    if (!target) {
        bulkInitQueue.currentIndex += 1;
        await continueBulkInitializeQueue();
        return;
    }

    bulkInitQueue.currentCharacterId = id;
    bulkInitQueue.starting = true;
    await saveWorldSimState();
    if (!bulkInitQueue || bulkInitQueue.currentCharacterId !== id) return;
    if (bulkInitStopRequested) {
        const completed = bulkInitQueue.currentIndex;
        const total = bulkInitQueue.total;
        finishBulkInitializeQueue();
        toastr.info(`Initialization paused after ${completed} of ${total} characters.`, 'World Sim');
        return;
    }
    updateSetupProgress(bulkInitQueue.currentIndex, bulkInitQueue.total, bulkInitQueue.unattended ? 'Initializing' : 'Waiting');
    renderRoster();
    refreshMap();
    updateStatusBar();

    try {
        await initializeCharacter(id);
    } finally {
        if (bulkInitQueue && bulkInitQueue.currentCharacterId === id) {
            bulkInitQueue.starting = false;
        }
    }
    if (!bulkInitQueue || bulkInitQueue.currentCharacterId !== id) return;
    startBulkInitializePolling();
    await pollBulkInitializeQueue();
}

function startBulkInitializePolling() {
    stopBulkInitializePolling();
    bulkInitPollTimer = setInterval(() => {
        void pollBulkInitializeQueue();
    }, 700);
}

function stopBulkInitializePolling() {
    if (bulkInitPollTimer !== null) {
        clearInterval(bulkInitPollTimer);
        bulkInitPollTimer = null;
    }
}

async function pollBulkInitializeQueue() {
    if (bulkInitPollingInFlight) return;
    if (!bulkInitQueue) {
        stopBulkInitializePolling();
        return;
    }
    if (bulkInitQueue.starting) return;
    bulkInitPollingInFlight = true;
    let shouldContinue = false;
    try {
        const id = bulkInitQueue.currentCharacterId;
        const target = id ? getRosterCharacter(id) : null;
        if (target?.initialized) {
            bulkInitQueue.currentIndex += 1;
            bulkInitQueue.currentCharacterId = null;
            stopBulkInitializePolling();
            await saveWorldSimState();
            if (!bulkInitQueue) return;
            renderRoster();
            refreshMap();
            updateStatusBar();

            if (bulkInitStopRequested) {
                const completed = bulkInitQueue.currentIndex;
                const total = bulkInitQueue.total;
                finishBulkInitializeQueue();
                toastr.info(`Initialization paused after ${completed} of ${total} characters.`, 'World Sim');
                return;
            }

            if (!bulkInitQueue.autoAdvance && bulkInitQueue.currentIndex < bulkInitQueue.total) {
                finishBulkInitializeQueue();
                toastr.info('Bulk initialize paused because Auto-continue after tools is off.', 'World Sim');
                return;
            }

            shouldContinue = true;
            return;
        }

        if (!target) {
            finishBulkInitializeQueue();
            return;
        }

        const run = getRun();
        const isMatchingRun = run && run.mode === 'initialize' && run.characterIds?.[0] === id;
        if (!isMatchingRun && !target.initialized) {
            const completed = bulkInitQueue.currentIndex;
            const total = bulkInitQueue.total;
            finishBulkInitializeQueue();
            toastr.warning(
                completed
                    ? `Initialization stopped after ${completed} of ${total} characters.`
                    : 'Bulk initialize stopped before the current character finished.',
                'World Sim',
            );
            return;
        }
        if (bulkInitStopRequested && run?.detached) {
            const completed = bulkInitQueue.currentIndex;
            const total = bulkInitQueue.total;
            finishBulkInitializeQueue();
            toastr.info(`Initialization paused after ${completed} of ${total} characters.`, 'World Sim');
        }
    } finally {
        bulkInitPollingInFlight = false;
    }
    if (shouldContinue) await continueBulkInitializeQueue();
}

function finishBulkInitializeQueue() {
    stopBulkInitializePolling();
    bulkInitQueue = null;
    bulkInitActive = false;
    bulkInitStopRequested = false;
    updateSetupProgress(null, 0);
    renderRoster();
    refreshMap();
    updateStatusBar();
}

export { renderAll };
