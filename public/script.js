import {
    showdown,
    moment,
    DOMPurify,
    hljs,
    Handlebars,
    SVGInject,
    Popper,
    initLibraryShims,
    default as libs,
    lodash,
} from './lib.js';

import { humanizedDateTime, favsToHotswap, getMessageTimeStamp, dragElement, isMobile, initRossMods } from './scripts/RossAscends-mods.js';
import { userStatsHandler, statMesProcess, initStats } from './scripts/stats.js';
import {
    generateKoboldWithStreaming,
    kai_settings,
    loadKoboldSettings,
    getKoboldGenerationData,
    kai_flags,
    koboldai_settings,
    koboldai_setting_names,
    initKoboldSettings,
} from './scripts/kai-settings.js';

import {
    textgenerationwebui_settings as textgen_settings,
    loadTextGenSettings,
    generateTextGenWithStreaming,
    getTextGenGenerationData,
    textgen_types,
    parseTextgenLogprobs,
    parseTabbyLogprobs,
    initTextGenSettings,
} from './scripts/textgen-settings.js';

import {
    world_info,
    getWorldInfoPrompt,
    getWorldInfoSettings,
    setWorldInfoSettings,
    world_names,
    importEmbeddedWorldInfo,
    checkEmbeddedWorld,
    setWorldInfoButtonClass,
    wi_anchor_position,
    world_info_include_names,
    initWorldInfo,
    charUpdatePrimaryWorld,
    charSetAuxWorlds,
} from './scripts/world-info.js';

import {
    groups,
    selected_group,
    saveGroupChat,
    getGroups,
    generateGroupWrapper,
    is_group_generating,
    resetSelectedGroup,
    select_group_chats,
    regenerateGroup,
    group_generation_id,
    getGroupChat,
    renameGroupMember,
    createNewGroupChat,
    getGroupAvatar,
    deleteGroupChat,
    renameGroupChat,
    importGroupChat,
    getGroupBlock,
    getGroupCharacterCardsLazy,
    getGroupDepthPrompts,
    openGroupById,
    openGroupChat,
} from './scripts/group-chats.js';

import {
    collapseNewlines,
    loadPowerUserSettings,
    playMessageSound,
    fixMarkdown,
    power_user,
    persona_description_positions,
    loadMovingUIState,
    getCustomStoppingStrings,
    MAX_CONTEXT_DEFAULT,
    MAX_RESPONSE_DEFAULT,
    renderStoryString,
    sortEntitiesList,
    registerDebugFunction,
    flushEphemeralStoppingStrings,
    resetMovableStyles,
    forceCharacterEditorTokenize,
    applyPowerUserSettings,
    generatedTextFiltered,
    applyStylePins,
    applyLayoutPlusPlusPanelWidths,
    getLayoutPlusPlusCharacterWidthKey,
    setLayoutPlusPlusPanelWidth,
    LAYOUT_PLUS_PLUS_PANEL_MIN_WIDTH,
    getLayoutPlusPlusEffectivePanelMaxWidth,
    syncLayoutPlusPlusBodyClasses,
} from './scripts/power-user.js';

import {
    setOpenAIMessageExamples,
    setOpenAIMessages,
    setupChatCompletionPromptManager,
    prepareOpenAIMessages,
    sendOpenAIRequest,
    loadOpenAISettings,
    oai_settings,
    openai_messages_count,
    chat_completion_sources,
    getChatCompletionModel,
    proxies,
    loadProxyPresets,
    selected_proxy,
    initOpenAI,
} from './scripts/openai.js';

import {
    generateNovelWithStreaming,
    getNovelGenerationData,
    getKayraMaxContextTokens,
    loadNovelSettings,
    nai_settings,
    adjustNovelInstructionPrompt,
    parseNovelAILogprobs,
    novelai_settings,
    novelai_setting_names,
    initNovelAISettings,
} from './scripts/nai-settings.js';

import {
    initBookmarks,
    showBookmarksButtons,
    updateBookmarkDisplay,
} from './scripts/bookmarks.js';

import {
    horde_settings,
    loadHordeSettings,
    generateHorde,
    getStatusHorde,
    getHordeModels,
    adjustHordeGenerationParams,
    isHordeGenerationNotAllowed,
    MIN_LENGTH,
    initHorde,
} from './scripts/horde.js';

import {
    debounce,
    delay,
    trimToEndSentence,
    countOccurrences,
    isOdd,
    sortMoments,
    timestampToMoment,
    download,
    isDataURL,
    getCharaFilename,
    waitUntilCondition,
    escapeRegex,
    resetScrollHeight,
    onlyUnique,
    getBase64Async,
    humanFileSize,
    Stopwatch,
    isValidUrl,
    ensureImageFormatSupported,
    flashHighlight,
    toggleDrawer,
    isElementInViewport,
    copyText,
    escapeHtml,
    saveBase64AsFile,
    uuidv4,
    equalsIgnoreCaseAndAccents,
    importFromExternalUrl,
    shiftUpByOne,
    shiftDownByOne,
    canUseNegativeLookbehind,
    trimSpaces,
    clamp,
    shakeElement,
    createTimeout,
    cancelDebounce,
} from './scripts/utils.js';
import { debounce_timeout, GENERATION_TYPE_TRIGGERS, IGNORE_SYMBOL, inject_ids, MEDIA_DISPLAY, MEDIA_SOURCE, MEDIA_TYPE, OVERSWIPE_BEHAVIOR, SCROLL_BEHAVIOR, SWIPE_DIRECTION, SWIPE_SOURCE, SWIPE_STATE } from './scripts/constants.js';

import { cancelDebouncedMetadataSave, doDailyExtensionUpdatesCheck, extension_settings, initExtensions, loadExtensionSettings, runGenerationInterceptors } from './scripts/extensions.js';
import { COMMENT_NAME_DEFAULT, CONNECT_API_MAP, executeSlashCommandsOnChatInput, initDefaultSlashCommands, initSlashCommandAutoComplete, isExecutingCommandsFromChatInput, pauseScriptExecution, stopScriptExecution, UNIQUE_APIS } from './scripts/slash-commands.js';
import { initMacroAutoComplete } from './scripts/autocomplete/MacroAutoComplete.js';
import {
    tag_map,
    tags,
    filterByTagState,
    isBogusFolder,
    isBogusFolderOpen,
    chooseBogusFolder,
    getTagBlock,
    loadTagsSettings,
    printTagFilters,
    getTagKeyForEntity,
    printTagList,
    createTagMapFromList,
    renameTagKey,
    importTags,
    tag_filter_type,
    compareTagsForSort,
    initTags,
    applyTagsOnCharacterSelect,
    applyTagsOnGroupSelect,
    tag_import_setting,
    applyCharacterTagsToMessageDivs,
    getTagMutationsEpoch,
} from './scripts/tags.js';
import { checkOpenRouterAuth, initSecrets, readSecretState } from './scripts/secrets.js';
import { markdownExclusionExt } from './scripts/showdown-exclusion.js';
import { markdownUnderscoreExt } from './scripts/showdown-underscore.js';
import { NOTE_MODULE_NAME, initAuthorsNote, metadata_keys, setFloatingPrompt, shouldWIAddPrompt } from './scripts/authors-note.js';
import { registerPromptManagerMigration } from './scripts/PromptManager.js';
import { getRegexedString, regex_placement } from './scripts/extensions/regex/engine.js';
import { initLogprobs, saveLogprobsForActiveMessage } from './scripts/logprobs.js';
import { FILTER_STATES, FILTER_TYPES, FilterHelper, isFilterState } from './scripts/filters.js';
import { getCfgPrompt, getGuidanceScale, initCfg } from './scripts/cfg-scale.js';
import {
    force_output_sequence,
    formatInstructModeChat,
    formatInstructModePrompt,
    formatInstructModeExamples,
    formatInstructModeStoryString,
    getInstructStoppingSequences,
} from './scripts/instruct-mode.js';
import { initLocales, t } from './scripts/i18n.js';
import { getFriendlyTokenizerName, getTokenCount, getTokenCountAsync, initTokenizers, saveTokenCache } from './scripts/tokenizers.js';
import {
    user_avatar,
    getUserAvatars,
    getUserAvatar,
    setUserAvatar,
    initPersonas,
    setPersonaDescription,
    initUserAvatar,
    syncUserAvatar,
    updatePersonaConnectionsAvatarList,
    isPersonaPanelOpen,
    loadPersonaForCurrentChat,
    withoutAutoPersonaSelection,
} from './scripts/personas.js';
import { getBackgrounds, initBackgrounds, loadBackgroundSettings, background_settings } from './scripts/backgrounds.js';
import { loader } from './scripts/action-loader.js';
import { BulkEditOverlay } from './scripts/BulkEditOverlay.js';
import { initTextGenModels } from './scripts/textgen-models.js';
import { appendFileContent, hasPendingFileAttachment, populateFileAttachment, decodeStyleTags, encodeStyleTags, isExternalMediaAllowed, preserveNeutralChat, restoreNeutralChat, formatCreatorNotes, initChatUtilities, addDOMPurifyHooks } from './scripts/chats.js';
import { getPresetManager, initPresetManager } from './scripts/preset-manager.js';
import { evaluateMacros, getLastMessageId, initMacros } from './scripts/macros.js';
import { currentUser, setUserControls } from './scripts/user.js';
import { POPUP_RESULT, POPUP_TYPE, Popup, callGenericPopup, fixToastrForDialogs } from './scripts/popup.js';
import { renderTemplate, renderTemplateAsync } from './scripts/templates.js';
import { initScrapers } from './scripts/scrapers.js';
import { initCustomSelectedSamplers, validateDisabledSamplers } from './scripts/samplerSelect.js';
import { DragAndDropHandler } from './scripts/dragdrop.js';
import { INTERACTABLE_CONTROL_CLASS, initKeyboard } from './scripts/keyboard.js';
import { initDynamicStyles } from './scripts/dynamic-styles.js';
import { initInputMarkdown } from './scripts/input-md-formatting.js';
import { AbortReason } from './scripts/util/AbortReason.js';
import { initSystemPrompts } from './scripts/sysprompt.js';
import { registerExtensionSlashCommands as initExtensionSlashCommands } from './scripts/extensions-slashcommands.js';
import { ToolManager, initToolCalling, stopActivePythonRun, stopActiveShellRun } from './scripts/tool-calling.js';
import { filterXmlToolExchanges, isXmlToolExchangeMessage, shouldHideXmlToolExchanges } from './scripts/group-tool-visibility.js';
import { addShowdownPatch } from './scripts/util/showdown-patch.js';
import { applyBrowserFixes } from './scripts/browser-fixes.js';
import { initServerHistory } from './scripts/server-history.js';
import { initSettingsSearch } from './scripts/setting-search.js';
import { initBulkEdit } from './scripts/bulk-edit.js';
import { getContext } from './scripts/st-context.js';
import { applyNarrativeSeedToExtra, clearNarrativeSeedPrompt, initNarrativeSeed, prepareNarrativeSeed, updateNarrativeSeedUI } from './scripts/narrative-seed.js';
import { extractReasoningFromData, extractReasoningSignatureFromData, initReasoning, parseReasoningInSwipes, PromptReasoning, ReasoningHandler, removeReasoningFromString, updateReasoningUI } from './scripts/reasoning.js';
import { initReasoningRewrite } from './scripts/reasoning-rewrite.js';
import { accountStorage } from './scripts/util/AccountStorage.js';
import { initWelcomeScreen, openPermanentAssistantChat, openPermanentAssistantCard, getPermanentAssistantAvatar } from './scripts/welcome-screen.js';
import { initDataMaid } from './scripts/data-maid.js';
import { clearItemizedPrompts, deleteItemizedPromptForMessage, deleteItemizedPrompts, findItemizedPromptSet, initItemizedPrompts, itemizedParams, itemizedPrompts, loadItemizedPrompts, prepareItemizedPrompts, promptItemize, replaceItemizedPromptText, saveItemizedPrompts, swapItemizedPrompts, unloadItemizedPrompts } from './scripts/itemized-prompts.js';
import { getSystemMessageByType, initSystemMessages, SAFETY_CHAT, sendSystemMessage, system_message_types, system_messages } from './scripts/system-messages.js';
import { event_types, eventSource } from './scripts/events.js';
import { initAccessibility } from './scripts/a11y.js';
import { applyStreamFadeIn } from './scripts/util/stream-fadein.js';
import { initDomHandlers } from './scripts/dom-handlers.js';
import { SimpleMutex } from './scripts/util/SimpleMutex.js';
import { AudioPlayer } from './scripts/audio-player.js';
import { MacroEnvBuilder } from './scripts/macros/engine/MacroEnvBuilder.js';
import { MessageFormatter } from './scripts/message-formatter.js';
import { MacroEngine } from './scripts/macros/engine/MacroEngine.js';
import { addChatBackupsBrowser } from './scripts/chat-backups.js';
import { onboardingExperimentalMacroEngine } from './scripts/macros/engine/MacroDiagnostics.js';
import { compressRequest, setRequestCompressionConfig } from './scripts/request-compression.js';
import { initWorldSimUiOnDemand } from './scripts/world-sim/ui.js';
import { canJumpToSwipeForMessage, canOpenSwipePickerForMessage, initSwipePicker } from './scripts/swipe-picker.js';
import { captureJSpaceFromSavedMessage, initJSpace, mergeJSpaceCaptures, prepareJSpaceGenerationCapture, setPendingJSpaceResponse } from './scripts/jspace.js';
import { initCharacterCardEditor, isCharacterDesignerGenerating } from './scripts/character-card-editor.js';
import {
    beginWorkspaceNewChat,
    canPersistWorkspaceGlobals,
    finishWorkspaceNewChat,
    getChatWorkspaceSessionId,
    initChatWorkspaceBridge,
    isChatWorkspaceChild,
    notifyWorkspacePersonaChanged,
    notifyWorkspaceState,
    reportWorkspaceBootError,
    reportWorkspaceBootProgress,
    requestWorkspaceOpen,
} from './scripts/chat-workspace-bridge.js';
import { deleteWorkspaceChatSnapshot, getWorkspaceCachedValue, getWorkspaceChatSnapshot, hasWorkspaceChatSnapshot, reloadOutdatedChat, setWorkspaceCachedValue, setWorkspaceChatSnapshot, setWorkspaceChatSnapshotIntegrity, WORKSPACE_CACHE_KEYS } from './scripts/chat-workspace-cache.js';
import { createCoalescedWriter, createKeyedCoalescedWriter } from './scripts/chat-workspace-persistence.js';

export { isCharacterDesignerGenerating };

// API OBJECT FOR EXTERNAL WIRING
globalThis.SillyTavern = {
    libs,
    getContext,
};

export {
    user_avatar,
    setUserAvatar,
    getUserAvatars,
    getUserAvatar,
    nai_settings,
    isOdd,
    countOccurrences,
    renderTemplate,
    promptItemize,
    itemizedPrompts,
    saveItemizedPrompts,
    loadItemizedPrompts,
    prepareItemizedPrompts,
    itemizedParams,
    clearItemizedPrompts,
    replaceItemizedPromptText,
    deleteItemizedPrompts,
    findItemizedPromptSet,
    koboldai_settings,
    koboldai_setting_names,
    novelai_settings,
    novelai_setting_names,
    UNIQUE_APIS,
    CONNECT_API_MAP,
    system_messages,
    system_message_types,
    sendSystemMessage,
    getSystemMessageByType,
    event_types,
    eventSource,
    charUpdatePrimaryWorld,
    /** @deprecated Use setCharacterSettingsOverrides instead. */
    setCharacterSettingsOverrides as setScenarioOverride,
    /** @deprecated Use appendMediaToMessage instead. */
    appendMediaToMessage as appendImageToMessage,
    /** @deprecated Use getMaxPromptTokens instead. */
    getMaxPromptTokens as getMaxContextSize,
};

const TRUNCATION_NOTE = '\n[truncated- tool per-output length limit reached]\n';

/**
 * Truncates a string if its token count is estimated to exceed a specified limit.
 * Uses an asynchronous token counter to check the total size, and then a character-based
 * approximation for the truncation itself to ensure client-side performance.
 * @param {string|Error} output The string to cap.
 * @returns {Promise<string>} A promise that resolves to the original or truncated string.
 */
async function capToolOutput(output) {
    if (output instanceof Error) {
        output = output.message || String(output);
    }
    const truncationLimit = power_user.tool_output_truncation_limit ?? 4092;

    // A limit of 0 disables truncation
    if (truncationLimit <= 0) {
        return output;
    }

    const contentTokenLimit = truncationLimit - 25;

    // Use the async tokenizer to get an accurate count of the full output
    const tokenCount = await getTokenCountAsync(output);

    if (tokenCount <= contentTokenLimit) {
        return output;
    }

    // Use a character-based approximation to perform the split.
    const approximateCharLimit = contentTokenLimit * 4;
    const halfCharLimit = Math.floor(approximateCharLimit / 2);

    if (output.length <= approximateCharLimit) {
        return output;
    }

    const start = output.substring(0, halfCharLimit);
    const end = output.substring(output.length - halfCharLimit);

    return `${start}${TRUNCATION_NOTE}${end}`;
}

/**
 * Wait for page to load before continuing the app initialization.
 */
await new Promise((resolve) => {
    if (document.readyState === 'complete') {
        resolve();
    } else {
        window.addEventListener('load', resolve);
    }
});

// Configure toast library:
toastr.options = {
    positionClass: 'toast-top-center',
    closeButton: false,
    progressBar: false,
    showDuration: 250,
    hideDuration: 250,
    timeOut: 4000,
    extendedTimeOut: 10000,
    showEasing: 'linear',
    hideEasing: 'linear',
    showMethod: 'fadeIn',
    hideMethod: 'fadeOut',
    escapeHtml: true,
    onHidden: function () {
        // If we have any dialog still open, the last "hidden" toastr will remove the toastr-container. We need to keep it alive inside the dialog though
        // so the toasts still show up inside there.
        fixToastrForDialogs();
    },
};

// Run once during startup
toastr.subscribe(function (args) {
    if (args.state !== 'visible') {
        return;
    }

    const $container = toastr.getContainer(args.options, false);
    if (!$container || !$container.length) {
        return;
    }

    // toastr has already inserted the element at this point
    const $toast = args.options.newestOnTop
        ? $container.children().first()
        : $container.children().last();

    // Meaning of "clickable":
    // Interactable unless tapToDismiss was explicitly false
    const isInteractable = args.options.tapToDismiss !== false;
    $toast.toggleClass('interactable', isInteractable);
    if (isInteractable) {
        $toast.attr('title', t`Tap to close`);
    } else {
        $toast.removeAttr('title');
        $toast.addClass('toast-non-interactable');
    }
});

export const characterGroupOverlay = new BulkEditOverlay();

// Markdown converter
export let mesForShowdownParse; //intended to be used as a context to compare showdown strings against
/** @type {import('showdown').Converter} */
export let converter;

// array for prompt token calculations

export const systemUserName = 'SillyTavern System';
export const neutralCharacterName = 'Assistant';
export const SANDBOX_ROOT_WORKSPACE = '__root__';
const DEFAULT_SANDBOX_WORKSPACE = 'default';
let default_user_name = 'User';
export let name1 = default_user_name;
export let name2 = systemUserName;
/** @type {ChatMessage[]} */
export let chat = [];

/**
 * @type {import('./scripts/constants.js').SWIPE_STATE}
 */
export let swipeState = SWIPE_STATE.NONE;
let chatSaveTimeout;
// Chat mutations not yet captured by a completed save. Lets the workspace
// flush skip redundant saves during rapid tab swaps.
let chatSaveDirty = false;
// Tail of the serialized chat save chain; awaiting it drains pending saves.
let chatSaveQueue = Promise.resolve();
let importFlashTimeout;
export let isChatSaving = false;
let firstRun = false;
export let settingsReady = false;
let currentVersion = '0.0.0';
export let displayVersion = 'SillyTavern';

let generation_started = new Date();
/** @type {Character[]} */
export let characters = [];
/**
 * Stringified index of a currently chosen entity in the characters array.
 * @type {string|undefined} Yes, we hate it as much as you do.
 */
export let this_chid;
let saveCharactersPage = 0;
export const default_avatar = 'img/ai4.png';
export const system_avatar = 'img/five.png';
export const comment_avatar = 'img/quill.png';
export const default_user_avatar = 'img/user-default.png';
export let CLIENT_VERSION = 'SillyTavern:UNKNOWN:Cohee#1207'; // For Horde header
let optionsPopper = Popper.createPopper(document.getElementById('options_button'), document.getElementById('options'), {
    placement: 'top-start',
});
let exportPopper = Popper.createPopper(document.getElementById('export_button'), document.getElementById('export_format_popup'), {
    placement: 'left',
});
let isExportPopupOpen = false;

// Saved here for performance reasons
const messageTemplate = $('#message_template .mes');
export const chatElement = $('#chat');

let dialogueResolve = null;
let dialogueCloseStop = false;
/** @type {ChatMetadata} */
export let chat_metadata = {};
/** @type {StreamingProcessor} */
export let streamingProcessor = null;
/** @type {Map<string, StreamingProcessor>} */
const workspaceStreamingProcessors = new Map();
let crop_data = undefined;
let is_delete_mode = false;
let fav_ch_checked = false;
let scrollLock = false;
export let abortStatusCheck = new AbortController();
export let charDragDropHandler = null;
export let chatDragDropHandler = null;

/** @type {debounce_timeout} The debounce timeout used for chat/settings save. debounce_timeout.long: 1.000 ms */
export const DEFAULT_SAVE_EDIT_TIMEOUT = debounce_timeout.relaxed;
/** @type {debounce_timeout} The debounce timeout used for printing. debounce_timeout.quick: 100 ms */
export const DEFAULT_PRINT_TIMEOUT = debounce_timeout.quick;

let settingsSavePending = false;
const saveSettingsDebounceImpl = debounce((loopCounter = 0) => {
    settingsSavePending = false;
    return saveSettings(loopCounter);
}, DEFAULT_SAVE_EDIT_TIMEOUT);
export function saveSettingsDebounced(loopCounter = 0) {
    settingsSavePending = true;
    saveSettingsDebounceImpl(loopCounter);
}
export async function flushPendingSettingsSave() {
    if (!settingsSavePending) return;
    settingsSavePending = false;
    cancelDebounce(saveSettingsDebounceImpl);
    const saved = await saveSettings();
    if (!saved) throw new Error('Could not flush pending settings');
}

// All character-card writers must share one per-avatar queue. The editor, chat
// workspace, and extension paths can otherwise read the same PNG and then let
// the last stale full-card write win.
const characterCardWriteQueues = new Map();
export function enqueueCharacterCardWrite(avatarUrl, operation) {
    const key = String(avatarUrl || '');
    if (!key) return Promise.reject(new Error('Character card write has no avatar target.'));
    const previous = characterCardWriteQueues.get(key) || Promise.resolve();
    const current = previous.catch(() => {}).then(operation);
    characterCardWriteQueues.set(key, current);
    return current.finally(() => {
        if (characterCardWriteQueues.get(key) === current) characterCardWriteQueues.delete(key);
    });
}

let pendingCharacterSaveTarget = null;

function captureCharacterSaveTarget() {
    const actionType = String($('#form_create').attr('actiontype') || '');
    const avatar = actionType === 'editcharacter' ? String($('#avatar_url_pole').val() || '') : '';
    return { actionType, avatar };
}

function characterSaveTargetMatches(target) {
    const current = captureCharacterSaveTarget();
    return current.actionType === target?.actionType && current.avatar === target?.avatar;
}

function characterEditFormIsReady(formData, expectedAvatar = null) {
    const avatar = String(formData.get('avatar_url') || '');
    const name = String(formData.get('ch_name') || '').trim();
    const jsonData = String(formData.get('json_data') || '').trim();
    if (!avatar || !name || !jsonData) return false;
    if (expectedAvatar !== null && avatar !== expectedAvatar) return false;

    try {
        JSON.parse(jsonData);
    } catch {
        return false;
    }

    // The avatar filename is the card's identity anchor. The name inside json_data is
    // deliberately not compared against characters[this_chid].name: names are
    // DOMPurify-sanitized for display, so the sanitized copy can legitimately differ
    // from the raw name stored in the card, which would block every save.
    const selectedCharacter = this_chid !== undefined ? characters[this_chid] : null;
    const selectedAvatar = String(selectedCharacter?.avatar || '');
    return !selectedAvatar || selectedAvatar === avatar;
}

async function runPendingCharacterSave(target) {
    if (pendingCharacterSaveTarget === target) pendingCharacterSaveTarget = null;
    if (!characterSaveTargetMatches(target)) {
        console.warn('Skipped a stale character save because the editor now belongs to another card.');
        return;
    }
    if (target?.actionType !== 'editcharacter' || !target.avatar) return;
    await createOrEditCharacter(undefined, { expectedAvatar: target.avatar });
}

const saveCharacterDebounceImpl = debounce(target => void runPendingCharacterSave(target), DEFAULT_SAVE_EDIT_TIMEOUT);

export function saveCharacterDebounced() {
    pendingCharacterSaveTarget = captureCharacterSaveTarget();
    if (pendingCharacterSaveTarget.actionType !== 'editcharacter' || !pendingCharacterSaveTarget.avatar) {
        pendingCharacterSaveTarget = null;
        return;
    }
    saveCharacterDebounceImpl(pendingCharacterSaveTarget);
}

export async function flushPendingCharacterSave() {
    const target = pendingCharacterSaveTarget;
    if (!target) return;
    cancelDebounce(saveCharacterDebounceImpl);
    pendingCharacterSaveTarget = null;
    if (!characterSaveTargetMatches(target)) {
        throw new Error('The pending character save belongs to a different card.');
    }
    await createOrEditCharacter(undefined, { expectedAvatar: target.avatar });
}

/**
 * Prints the character list in a debounced fashion without blocking, with a delay of 100 milliseconds.
 * Use this function instead of a direct `printCharacters()` whenever the reprinting of the character list is not the primary focus.
 *
 * The printing will also always reprint all filter options of the global list, to keep them up to date.
 */
export const printCharactersDebounced = debounce(() => { printCharacters(false); }, DEFAULT_PRINT_TIMEOUT);

/**
 * @enum {number} Extension prompt types
 */
export const extension_prompt_types = {
    NONE: -1,
    IN_PROMPT: 0,
    IN_CHAT: 1,
    BEFORE_PROMPT: 2,
};

/**
 * @enum {number} Extension prompt roles
 */
export const extension_prompt_roles = {
    SYSTEM: 0,
    USER: 1,
    ASSISTANT: 2,
};

export const MAX_INJECTION_DEPTH = 10000;

async function getClientVersion() {
    try {
        const response = await fetch('/version');
        const data = await response.json();
        CLIENT_VERSION = data.agent;
        displayVersion = `SillyTavern ${data.pkgVersion}`;
        currentVersion = data.pkgVersion;

        if (data.gitRevision && data.gitBranch) {
            displayVersion += ` '${data.gitBranch}' (${data.gitRevision})`;
        }

        $('#version_display').text(displayVersion);
        $('#version_display_welcome').text(displayVersion);
    } catch (err) {
        console.error('Couldn\'t get client version', err);
    }
}

/**
 * Showdown extension that converts ![](filename) references to sandbox files
 * into clickable download links instead of broken images.
 * @returns {object[]} Showdown extension array
 */
function sandboxDownloadExt() {
    const escapeAttr = (value) => String(value)
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

    return [{
        type: 'lang',
        regex: /!\[\]\((?!https?:\/\/)([^)]+)\)/g,
        replace: function (match, filepath) {
            const sanitizedPath = escapeAttr(filepath);
            const fileName = sanitizedPath.split('/').pop();
            const workspace = escapeAttr(getCurrentSandboxWorkspace());
            const character = escapeAttr(getCurrentSandboxCharacterName());
            return `<a class="sandbox-download interactable" data-file="${sanitizedPath}" data-workspace="${workspace}" data-character="${character}" title="Download ${sanitizedPath}" style="color:blue;cursor:pointer;text-decoration:underline;">${fileName}</a>`;
        },
    }];
}

export function reloadMarkdownProcessor() {
    converter = new showdown.Converter({
        emoji: true,
        literalMidWordUnderscores: true,
        parseImgDimensions: true,
        tables: true,
        underline: true,
        simpleLineBreaks: true,
        strikethrough: true,
        disableForced4SpacesIndentedSublists: true,
        extensions: [markdownUnderscoreExt(), sandboxDownloadExt()],
    });

    // Inject the dinkus extension after creating the converter
    // Maybe move this into power_user init?
    converter.addExtension(markdownExclusionExt(), 'exclusion');

    return converter;
}

export function getCurrentChatId() {
    if (selected_group) {
        return groups.find(x => x.id == selected_group)?.chat_id;
    } else if (this_chid !== undefined) {
        return characters[this_chid]?.chat;
    }
}

function getActiveSandboxCharacterName() {
    if (this_chid !== undefined) {
        return String(characters[this_chid]?.name ?? '').trim();
    }

    return String(name2 ?? '').trim();
}

export function isAssistantCharacterActive() {
    return !selected_group && getActiveSandboxCharacterName() === neutralCharacterName;
}

export function getDefaultSandboxWorkspace() {
    if (isAssistantCharacterActive()) {
        return SANDBOX_ROOT_WORKSPACE;
    }

    if (selected_group) {
        return DEFAULT_SANDBOX_WORKSPACE;
    }

    const characterName = getActiveSandboxCharacterName();
    return characterName || DEFAULT_SANDBOX_WORKSPACE;
}

export function getCurrentSandboxWorkspace() {
    const workspace = typeof chat_metadata?.sandbox_workspace === 'string'
        ? chat_metadata.sandbox_workspace.trim()
        : '';
    return workspace || getDefaultSandboxWorkspace();
}

export function getCurrentSandboxCharacterName() {
    return isAssistantCharacterActive() ? neutralCharacterName : getActiveSandboxCharacterName();
}

export function buildSandboxDownloadUrl(filepath, workspace = getCurrentSandboxWorkspace(), character = getCurrentSandboxCharacterName()) {
    const params = new URLSearchParams();
    params.set('file', filepath);

    if (typeof workspace === 'string' && workspace.length > 0) {
        params.set('workspace', workspace);
    }

    if (typeof character === 'string' && character.length > 0) {
        params.set('character', character);
    }

    return `/api/extensions/tools/download?${params.toString()}`;
}

export const talkativeness_default = 0.5;
export const depth_prompt_depth_default = 4;
export const depth_prompt_role_default = 'system';
const per_page_default = 50;

var is_advanced_char_open = false;

/**
 * The type of the right menu
 * @typedef {'characters' | 'character_edit' | 'create' | 'group_edit' | 'group_create' | '' } MenuType
 */

/**
 * The type of the right menu that is currently open
 * @type {MenuType}
 */
export let menu_type = '';

export let selected_button = ''; //which button pressed

//create pole save
export let create_save = {
    name: '',
    description: '',
    creator_notes: '',
    post_history_instructions: '',
    character_version: '',
    system_prompt: '',
    tags: '',
    creator: '',
    personality: '',
    first_message: '',
    /** @type {FileList|null} */
    avatar: null,
    scenario: '',
    mes_example: '',
    world: '',
    talkativeness: talkativeness_default,
    alternate_greetings: [],
    depth_prompt_prompt: '',
    depth_prompt_depth: depth_prompt_depth_default,
    depth_prompt_role: depth_prompt_role_default,
    extensions: {},
    extra_books: [],
};

//animation right menu
export const ANIMATION_DURATION_DEFAULT = 125;
export let animation_duration = ANIMATION_DURATION_DEFAULT;
export let animation_easing = 'ease-in-out';
let popup_type = '';
let chat_file_for_del = '';
export let online_status = 'no_connection';

export let is_send_press = false; //Send generation
export const isGenerating = () => (is_send_press || is_group_generating || isCharacterDesignerGenerating());

let this_del_mes = -1;
let deleteToolCallsInDeleteMode = true;

/** @type {string} */
let this_edit_mes_chname = '';
/** @type {number|undefined} */
let this_edit_mes_id = undefined;

//settings
export let settings;
let workspaceSettingsResponse = null;
export let amount_gen = 80; //default max length of AI generated responses
export let max_context = 2048;

/** User preference for swipeable messages */
let swipes = true;
/** Forcefully hide swipes. */
export let swipesHidden = false;
/** @type {{ now: number, direction: string }} */
export let lastSwipeInfo = { now: performance.now(), direction: SWIPE_DIRECTION.RIGHT };
export let recentSwipes = 0;

export let extension_prompts = {};

export let main_api;// = "kobold";
let abortController = new AbortController();

//css
var css_send_form_display = $('<div id=send_form></div>').css('display');

var kobold_horde_model = '';

export let token;


/** The tag of the active character. (NOT the id) */
export let active_character = '';
/** The tag of the active group. (Coincidentally also the id) */
export let active_group = '';

export const entitiesFilter = new FilterHelper(printCharactersDebounced);

/**
 * Group ids that should be hidden from the character/group grid. Populated at runtime by
 * the World Sim extension for its roleplay "scene" groups, which are managed from the
 * World Sim Conversations tab instead of the main list. Keyed by id so it survives reloads
 * (repopulated from persisted World Sim state).
 * @type {Set<string>}
 */
export const hiddenGroupIds = new Set();

export function getRequestHeaders({ omitContentType = false } = {}) {
    const headers = {
        'Content-Type': 'application/json',
        'X-CSRF-Token': token,
    };

    if (omitContentType) {
        delete headers['Content-Type'];
    }

    return headers;
}

export function getSlideToggleOptions() {
    return {
        miliseconds: animation_duration * 1.5,
        transitionFunction: animation_duration > 0 ? 'ease-in-out' : 'step-start',
    };
}

$.ajaxPrefilter((options, originalOptions, xhr) => {
    xhr.setRequestHeader('X-CSRF-Token', token);
});

/**
 * Pings the STserver to check if it is reachable.
 * @returns {Promise<boolean>} True if the server is reachable, false otherwise.
 */
export async function pingServer() {
    try {
        const result = await fetch('api/ping', {
            method: 'POST',
            headers: getRequestHeaders({ omitContentType: true }),
        });

        if (!result.ok) {
            return false;
        }

        return true;
    } catch (error) {
        console.error('Error pinging server', error);
        return false;
    }
}

//MARK: firstLoadInit
async function firstLoadInit() {
    reportWorkspaceBootProgress('requesting security token');
    try {
        const tokenResponse = await fetch('/csrf-token');
        const tokenData = await tokenResponse.json();
        token = tokenData.token;
    } catch {
        toastr.error(t`Couldn't get CSRF token. Please refresh the page.`, t`Error`, { timeOut: 0, extendedTimeOut: 0, preventDuplicates: true });
        throw new Error('Initialization failed');
    }

    const initLoaderOverlay = loader.createOverlay();
    initLoaderOverlay.classList.add('splash-screen');

    const splashLogo = document.createElement('img');
    splashLogo.src = '/img/logo.png';
    splashLogo.alt = 'SillyTavern';
    splashLogo.className = 'splash-logo';
    splashLogo.ariaLabel = t`SillyTavern Logo`;

    const splashMessage = document.createElement('h2');
    splashMessage.className = 'splash-message';
    splashMessage.textContent = t`Initializing…`;
    splashMessage.dataset.i18n = 'Initializing…';

    initLoaderOverlay.prepend(splashLogo);
    initLoaderOverlay.appendChild(splashMessage);

    const initLoaderHandle = loader.show({
        slug: 'app-init',
        toastMode: loader.ToastMode.NONE,
        overlayContent: initLoaderOverlay,
    });

    // The security token is ready. Fetch the settings snapshot while core
    // modules initialize, but keep applying settings at its established point.
    const settingsResponse = fetchSettingsResponse();
    settingsResponse.catch(() => {}); // getSettings below reports a failed load.

    reportWorkspaceBootProgress('initializing core modules');
    registerPromptManagerMigration();
    initDomHandlers();
    initStandaloneMode();
    initLibraryShims();
    addShowdownPatch(showdown);
    addDOMPurifyHooks();
    reloadMarkdownProcessor();
    applyBrowserFixes();
    await getClientVersion();
    await initSecrets();
    await readSecretState();
    await initLocales();
    initChatUtilities();
    initDefaultSlashCommands();
    initTextGenModels();
    initOpenAI();
    initTextGenSettings();
    initKoboldSettings();
    initNovelAISettings();
    initSystemPrompts();
    await initExtensions();
    initExtensionSlashCommands();
    ToolManager.initToolSlashCommands();
    initToolCalling();
    await initPresetManager();
    await initSystemMessages();
    reportWorkspaceBootProgress('loading settings and extensions');
    await getSettings(initLoaderHandle, settingsResponse);
    const initialRightNavPanel = document.getElementById('right-nav-panel');
    if (initialRightNavPanel) {
        getLeftTabMotionTarget(initialRightNavPanel);
    }
    initWorkspaceLastChatUi();
    await checkOpenRouterAuth();
    initKeyboard();
    initDynamicStyles();
    initTags();
    initBookmarks();
    reportWorkspaceBootProgress('loading characters');
    await getUserAvatars(true, user_avatar);
    await getCharacters();
    reportWorkspaceBootProgress('loading background library');
    await getBackgrounds();
    reportWorkspaceBootProgress('loading tokenizers and personas');
    await initTokenizers();
    initBackgrounds();
    initAuthorsNote();
    await initPersonas();
    await initSlashCommandAutoComplete();
    initMacroAutoComplete();
    initWorldInfo();
    initHorde();
    initRossMods();
    initStats();
    initCfg();
    initLogprobs();
    initInputMarkdown();
    initServerHistory();
    initSettingsSearch();
    initBulkEdit();
    initReasoning();
    initNarrativeSeed();
    initReasoningRewrite();
    initWelcomeScreen();
    await initScrapers();
    initCustomSelectedSamplers();
    initDataMaid();
    initItemizedPrompts();
    initAccessibility();
    initSwipePicker();
    initJSpace();
    void initCharacterCardEditor();
    addDebugFunctions();
    doDailyExtensionUpdatesCheck();
    reportWorkspaceBootProgress('finalizing extensions');
    await eventSource.emit(event_types.APP_INITIALIZED);
    if (!isChatWorkspaceChild()) await initLoaderHandle.hide();
    await fixViewport();
    await eventSource.emit(event_types.APP_READY);
    initWorldSimUiOnDemand();
    reportWorkspaceBootProgress('opening chat workspace');
    initInAppChatWorkspace(initLoaderHandle);
}

function getWorkspaceChatIdentity() {
    if (selected_group) {
        const group = groups.find(item => String(item.id) === String(selected_group));
        return group?.chat_id ? { kind: 'group', ownerId: String(group.id), chatId: String(group.chat_id) } : null;
    }

    const character = characters[this_chid];
    return character?.avatar && character?.chat
        ? { kind: 'character', ownerId: String(character.avatar), chatId: String(character.chat) }
        : null;
}

function workspaceIdentityEquals(left, right) {
    return Boolean(left && right
        && left.kind === right.kind
        && left.ownerId === right.ownerId
        && left.chatId === right.chatId);
}

function runMeasuredStage(measureStage, name, callback) {
    return measureStage ? measureStage(name, callback) : callback();
}

function getWorkspaceChatState(extra = {}) {
    const identity = getWorkspaceChatIdentity();
    const workspaceProcessor = workspaceStreamingProcessors.get(getChatWorkspaceSessionId());
    const group = identity?.kind === 'group' ? groups.find(item => String(item.id) === identity.ownerId) : null;
    const character = identity?.kind === 'character' ? characters[this_chid] : null;
    const groupAvatar = group ? getGroupAvatar(group).find('img').first().attr('src') : '';
    const askUserPanel = document.querySelector('#ask_user_panel');
    const waitingForUser = askUserPanel && !askUserPanel.hidden;
    const ownerName = group?.name || character?.name || '';
    const title = ownerName || identity?.chatId || 'Home';

    return {
        identity,
        title,
        avatar: groupAvatar || (character?.avatar && character.avatar !== 'none' ? getThumbnailUrl('avatar', character.avatar) : ''),
        draft: document.querySelector('#send_textarea')?.value || '',
        scrollTop: document.querySelector('#chat')?.scrollTop || 0,
        personaAvatar: chat_metadata?.persona || '',
        saving: isChatSaving,
        pendingSave: Boolean(chatSaveTimeout),
        status: waitingForUser ? 'waiting' : (workspaceProcessor || is_send_press || is_group_generating ? 'generating' : 'idle'),
        canNavigateWhileGenerating: Boolean(workspaceProcessor?.canDetachWorkspaceOutput()),
        ...extra,
    };
}

const workspaceSelectionWriter = createKeyedCoalescedWriter(async (_key, snapshot) => {
    try {
        if (snapshot.kind === 'character') {
            const response = await enqueueCharacterCardWrite(snapshot.avatarUrl, () => fetch('/api/characters/merge-attributes', {
                method: 'POST',
                headers: getRequestHeaders(),
                body: JSON.stringify({ avatar: snapshot.avatarUrl, chat: snapshot.chatId }),
                cache: 'no-cache',
            }));
            if (!response.ok) throw new Error(`Character chat selection save failed: ${response.statusText}`);
            return;
        }

        const response = await fetch('/api/groups/edit', {
            method: 'POST',
            headers: getRequestHeaders(),
            body: JSON.stringify(snapshot.group),
        });
        if (!response.ok) throw new Error(`Group chat selection save failed: ${response.statusText}`);
    } catch (error) {
        console.warn('Could not persist the selected workspace chat', error);
        toastr.warning(t`The selected chat could not be saved to its character or group.`, t`Chat selection`);
    }
}, { delay: 750 });

const workspaceMirrorWriter = createCoalescedWriter(async snapshot => {
    try {
        await syncWorkspaceLastChat(snapshot.chat, snapshot.workspace);
    } catch (error) {
        console.warn('Could not rebuild the workspace last-chat mirror after activating a tab', error);
        toastr.warning(t`Workspace last-chat mirror could not be rebuilt.`, t`Workspace last-chat mirror`);
    }
}, { delay: 750 });

let pendingWorkspaceOwnerUiRequest = null;
let pendingWorkspaceChatEvents = Promise.resolve();
let pendingWorkspaceChatLoadedEvent = null;
let pendingWorkspaceDraftInput = null;
const workspaceComposerGenerationPendingSessions = new Set();
const workspaceRenderedChats = new Map();
const MAX_WORKSPACE_RENDERED_CHATS = 12;
const workspacePrewarmInFlight = new Map();
const workspaceCharacterPrewarmInFlight = new Map();
let pendingScrollChatToBottomRequestId = null;

function getWorkspaceIdentityCacheKey(identity) {
    if (!identity?.kind || !identity?.ownerId || !identity?.chatId) return null;
    return `${identity.kind}:${identity.ownerId}:${identity.chatId}`;
}

function cacheWorkspaceRenderedChat(identity = getWorkspaceChatIdentity()) {
    const key = getWorkspaceIdentityCacheKey(identity);
    const element = chatElement?.[0];
    if (!isChatWorkspaceChild() || !key || !element || element.children.length === 0) return;

    const fragment = document.createDocumentFragment();
    const children = Array.from(element.children);
    const renderedMessageCount = children.reduce((count, child) => count + Number(child.classList.contains('mes')), 0);
    // Move the existing nodes as one variadic DOM operation. Their order,
    // identity, handlers, and direct-child relationship are preserved for
    // extensions when the fragment is restored.
    fragment.append(...children);
    workspaceRenderedChats.delete(key);
    workspaceRenderedChats.set(key, { fragment, chatLength: chat.length, renderedMessageCount });
    while (workspaceRenderedChats.size > MAX_WORKSPACE_RENDERED_CHATS) {
        workspaceRenderedChats.delete(workspaceRenderedChats.keys().next().value);
    }
}

function restoreWorkspaceRenderedChat(identity = getWorkspaceChatIdentity()) {
    const key = getWorkspaceIdentityCacheKey(identity);
    const element = chatElement?.[0];
    const cached = key ? workspaceRenderedChats.get(key) : null;
    if (!cached || !element) return false;
    const cachedMessageCount = Array.from(cached.fragment.children).filter(child => child.classList.contains('mes')).length;
    if (cached.chatLength !== chat.length || cachedMessageCount !== cached.renderedMessageCount) {
        workspaceRenderedChats.delete(key);
        return false;
    }

    workspaceRenderedChats.delete(key);
    element.append(cached.fragment);
    refreshSwipeButtons(false, false);
    applyStylePins();
    updateEditArrowClasses();
    return true;
}

function prewarmWorkspaceIdentity(identity) {
    const key = getWorkspaceIdentityCacheKey(identity);
    if (!key || hasWorkspaceChatSnapshot(identity)) return Promise.resolve();
    if (workspacePrewarmInFlight.has(key)) return workspacePrewarmInFlight.get(key);

    const task = (async () => {
        if (identity.kind === 'character') {
            const character = characters.find(item => String(item.avatar) === String(identity.ownerId));
            if (!character) return;
            let characterLoad = Promise.resolve();
            if (character.shallow) {
                const avatar = String(identity.ownerId);
                characterLoad = workspaceCharacterPrewarmInFlight.get(avatar);
                if (!characterLoad) {
                    characterLoad = getOneCharacter(avatar).finally(() => workspaceCharacterPrewarmInFlight.delete(avatar));
                    workspaceCharacterPrewarmInFlight.set(avatar, characterLoad);
                }
            }
            const chatLoad = fetch('/api/chats/get', {
                method: 'POST',
                headers: getRequestHeaders(),
                cache: 'no-cache',
                body: JSON.stringify({
                    ch_name: character.name,
                    file_name: identity.chatId,
                    avatar_url: identity.ownerId,
                }),
            });
            const [, response] = await Promise.all([characterLoad, chatLoad]);
            if (!response.ok) return;
            const data = await response.json();
            const header = Array.isArray(data) && data.length > 0 ? data.shift() : null;
            // A tab may have cached a newer copy (with a rotated integrity slug) while this fetch ran.
            if (hasWorkspaceChatSnapshot(identity)) return;
            setWorkspaceChatSnapshot(identity, header?.chat_metadata || {}, Array.isArray(data) ? data : []);
            return;
        }

        if (identity.kind === 'group') {
            const response = await fetch('/api/chats/group/get', {
                method: 'POST',
                headers: getRequestHeaders(),
                body: JSON.stringify({ id: identity.chatId }),
            });
            if (!response.ok) return;
            const data = await response.json();
            if (!Array.isArray(data)) return;
            if (hasWorkspaceChatSnapshot(identity)) return;
            const hasHeader = data.length > 0 && Object.hasOwn(data[0], 'chat_metadata');
            setWorkspaceChatSnapshot(identity, hasHeader ? data[0].chat_metadata : {}, hasHeader ? data.slice(1) : data);
        }
    })().catch(error => console.debug('Could not prewarm workspace chat', error)).finally(() => {
        workspacePrewarmInFlight.delete(key);
    });
    workspacePrewarmInFlight.set(key, task);
    return task;
}

function scheduleWorkspacePrewarm(identities = []) {
    const unique = new Map();
    for (const identity of identities) {
        const key = getWorkspaceIdentityCacheKey(identity);
        if (key && !workspaceIdentityEquals(identity, getWorkspaceChatIdentity())) unique.set(key, identity);
    }
    const targets = Array.from(unique.values());
    if (!targets.length) return;
    const run = () => {
        const queue = [...targets];
        const worker = async () => {
            while (queue.length) await prewarmWorkspaceIdentity(queue.shift());
        };
        void Promise.all(Array.from({ length: Math.min(2, queue.length) }, worker));
    };
    if (typeof requestIdleCallback === 'function') {
        requestIdleCallback(run, { timeout: 500 });
    } else {
        setTimeout(run, 0);
    }
}

/**
 * Returns whether the chat currently displayed by the workspace is generating.
 * Detached processors belonging to other tabs must not gate this chat's swipe
 * controls just because the legacy generation flags are shared by the iframe.
 * @returns {boolean}
 */
function isActiveChatGenerating() {
    if (!isChatWorkspaceChild()) return isGenerating();

    const sessionId = getChatWorkspaceSessionId();
    if (!sessionId) return isGenerating();

    return is_group_generating
        || isCharacterDesignerGenerating()
        || workspaceComposerGenerationPendingSessions.has(sessionId)
        || workspaceStreamingProcessors.has(sessionId)
        // With no detachable processor, the legacy flag still belongs to the
        // active chat (for non-streaming and non-detachable generation paths).
        || (is_send_press && workspaceStreamingProcessors.size === 0);
}

export function emitChatChanged(chatId, { background = false } = {}) {
    if (!background) return eventSource.emit(event_types.CHAT_CHANGED, chatId);
    // Yield the entire observer dispatch until after the workspace has handed
    // the rendered chat back to the shell. flushWorkspacePendingChat awaits
    // this promise before another activation, so every listener still runs
    // against the chat it was emitted for and cannot spill into the next one.
    pendingWorkspaceChatEvents = delay(0)
        .then(() => eventSource.emitInBackground(event_types.CHAT_CHANGED, chatId));
    return Promise.resolve();
}

function captureWorkspaceCharacterSelection(identity) {
    const characterId = characters.findIndex(character => String(character.avatar) === String(identity.ownerId));
    const character = characters[characterId];
    if (!character) throw new Error(`Character selection could not be captured: ${identity.ownerId}`);

    // Selecting a chat only changes the card's active chat pointer. Never send
    // the shared editor form, or a shallow character object, through the full
    // card replacement endpoint from this path.
    return {
        kind: 'character',
        avatarUrl: character.avatar,
        chatId: identity.chatId,
    };
}

function captureWorkspacePostCommit(identity) {
    const mirror = {
        workspace: getCurrentSandboxWorkspace(),
        chat: JSON.parse(JSON.stringify(buildWorkspaceLastChatData())),
    };
    if (identity?.kind === 'character') {
        return { identity, mirror, selection: captureWorkspaceCharacterSelection(identity) };
    }
    if (identity?.kind === 'group') {
        const group = groups.find(item => String(item.id) === String(identity.ownerId));
        if (!group) throw new Error(`Group selection could not be captured: ${identity.ownerId}`);
        return { identity, mirror, selection: { kind: 'group', group: JSON.parse(JSON.stringify(group)) } };
    }
    return { identity, mirror, selection: null };
}

async function persistWorkspacePostCommit(identity) {
    const restoredDraftInput = pendingWorkspaceDraftInput;
    pendingWorkspaceDraftInput = null;
    const isCurrent = workspaceIdentityEquals(identity, getWorkspaceChatIdentity());
    if (!isCurrent) return;

    // Start extension-facing notifications synchronously. A queued tab intent
    // may begin mutating chat globals on the next animation frame.
    restoredDraftInput?.dispatchEvent(new Event('input', { bubbles: true }));
    if (workspaceIdentityEquals(identity, pendingWorkspaceChatLoadedEvent?.identity)) {
        const event = pendingWorkspaceChatLoadedEvent.event;
        pendingWorkspaceChatLoadedEvent = null;
        void eventSource.emitInBackground(event_types.CHAT_LOADED, event);
    }

    // Capture persistence inputs before yielding so a queued activation cannot
    // replace the globals they describe. The writers still coalesce the work.
    let snapshot;
    try {
        snapshot = captureWorkspacePostCommit(identity);
    } catch (error) {
        console.warn('Could not capture post-commit workspace persistence', error);
        return;
    }

    await new Promise(resolve => {
        if (typeof requestIdleCallback === 'function') {
            requestIdleCallback(() => resolve(), { timeout: 250 });
        } else {
            setTimeout(resolve, 0);
        }
    });

    if (workspaceIdentityEquals(identity, getWorkspaceChatIdentity())
        && workspaceIdentityEquals(identity, pendingWorkspaceOwnerUiRequest?.identity)) {
        const characterId = characters.findIndex(character => String(character.avatar) === String(identity.ownerId));
        if (identity.kind === 'character' && characterId >= 0) {
            select_selected_character(characterId, { switchMenu: pendingWorkspaceOwnerUiRequest.switchMenu });
        } else if (identity.kind === 'group') {
            select_group_chats(identity.ownerId, true);
        }
        pendingWorkspaceOwnerUiRequest = null;
    }

    // Trailing-debounced writes: rapid tab swaps coalesce into one server
    // write per channel instead of saturating the server mid-dispatch.
    workspaceMirrorWriter.schedule(snapshot.mirror);
    if (snapshot.selection && snapshot.identity?.ownerId) {
        workspaceSelectionWriter.schedule(`${snapshot.identity.kind}:${snapshot.identity.ownerId}`, snapshot.selection);
    }
}

async function openWorkspaceIdentity(identity, measureStage = null, { showOwnerUi = false } = {}) {
    if (!identity) return;

    const previousIdentity = getWorkspaceChatIdentity();
    if (!workspaceIdentityEquals(previousIdentity, identity)) {
        closeMessageEditor();
        if (is_delete_mode) $('#dialogue_del_mes_cancel').trigger('click');
        cacheWorkspaceRenderedChat(previousIdentity);
    }

    const openIdentity = async () => {
        if (identity.kind === 'character') {
            const characterId = characters.findIndex(character => String(character.avatar) === String(identity.ownerId));
            if (characterId < 0) throw new Error(`Character not found: ${identity.ownerId}`);
            const selectionClearedChat = Boolean(selected_group) || String(this_chid) !== String(characterId);
            if (showOwnerUi) {
                // Show the editor structure immediately; the character data
                // can arrive while the workspace chat is being prepared.
                const avatarUrl = characters[characterId].avatar !== 'none'
                    ? getThumbnailUrl('avatar', characters[characterId].avatar)
                    : default_avatar;
                showCharacterEditorShell(avatarUrl);
            }
            await selectCharacterById(characterId, {
                switchMenu: false,
                openInWorkspace: false,
                loadChat: false,
                refreshOwnerUi: false,
                measureStage,
            });
            await openCharacterChat(identity.chatId, {
                openInWorkspace: false,
                skipClear: selectionClearedChat,
                waitForSave: false,
                persistSelection: false,
                refreshOwnerUi: false,
                backgroundChatEvents: true,
                measureStage,
            });
            if (showOwnerUi) {
                // The workspace tab is not committed until preparation returns.
                // Populate the editor before commit without replaying its fade.
                await runMeasuredStage(measureStage, 'ownerUi', () => select_selected_character(characterId, { switchMenu: false }));
            } else if (selectionClearedChat) {
                // Direct tab switches do not expose the character editor.
                // Populate it after commit instead of delaying the visible chat.
                pendingWorkspaceOwnerUiRequest = { identity: { ...identity }, switchMenu: false };
            }
            return;
        }

        if (identity.kind === 'group') {
            if (!groups.length) await getGroups();
            const group = groups.find(item => String(item.id) === String(identity.ownerId));
            if (!group) throw new Error(`Group not found: ${identity.ownerId}`);
            const selectionClearedChat = String(selected_group) !== String(group.id);
            await openGroupById(group.id, { openInWorkspace: false, loadChat: false, refreshOwnerUi: false, measureStage });
            await openGroupChat(group.id, identity.chatId, {
                openInWorkspace: false,
                skipClear: selectionClearedChat,
                waitForSave: false,
                persistSelection: false,
                backgroundChatEvents: true,
                measureStage,
            });
            if (selectionClearedChat) {
                pendingWorkspaceOwnerUiRequest = { identity: { ...identity }, switchMenu: false };
            }
        }
    };

    // Persona state is restored explicitly after the chat and view are ready.
    // Suppress CHAT_CHANGED persona work here so it is not immediately repeated.
    await withoutAutoPersonaSelection(openIdentity);
}

function restoreWorkspaceView(restore = {}) {
    const textarea = document.querySelector('#send_textarea');
    if (textarea) {
        const draft = restore.draft || '';
        if (textarea.value !== draft) {
            textarea.value = draft;
            pendingWorkspaceDraftInput = textarea;
        } else {
            pendingWorkspaceDraftInput = null;
        }
    }
    // openIdentity has already awaited chat rendering. Do not wait for a
    // presentation frame here: an opaque workspace loader can make browsers
    // defer animation callbacks for the covered child and deadlock the
    // shell's wait for the `prepared` response.
    // A cold print schedules an automatic bottom-scroll for the next frame.
    // This workspace restore is authoritative, so cancel that competing read
    // of scrollHeight before applying the saved position. Besides preventing
    // an incorrect late jump, this avoids a redundant forced layout.
    cancelPendingScrollChatToBottom();
    const chatView = document.querySelector('#chat');
    if (chatView) chatView.scrollTop = restore.scrollTop || 0;
}

function initInAppChatWorkspace(initLoaderHandle) {
    if (!isChatWorkspaceChild()) return Promise.resolve();

    initChatWorkspaceBridge({
        getState: getWorkspaceChatState,
        openIdentity: openWorkspaceIdentity,
        restoreView: restoreWorkspaceView,
        hideLoader: () => initLoaderHandle.hide(),
        createNewChat: () => doNewChat({ deleteCurrentChat: false, openInWorkspace: true }),
        flushPendingChat: flushWorkspacePendingChat,
        flushPendingCharacter: flushPendingCharacterSave,
        flushGlobalSettings: () => void saveSettingsDebounced(),
        pauseWorkspaceGeneration,
        resumeWorkspaceGeneration,
        prewarmIdentities: scheduleWorkspacePrewarm,
        onCommitted: persistWorkspacePostCommit,
        confirmClose: () => Popup.show.confirm(
            t`Discard unsent draft?`,
            t`This draft has not been sent. Close the chat and discard it?`,
        ),
        onActivated: async personaAvatar => {
            await syncUserAvatar(personaAvatar);
            await loadPersonaForCurrentChat();
        },
    });
    eventSource.on(event_types.CHAT_CHANGED, () => notifyWorkspaceState());
    eventSource.on(event_types.PERSONA_CHANGED, avatar => notifyWorkspacePersonaChanged(avatar));
    eventSource.on(event_types.GENERATION_STARTED, (_type, _options, dryRun) => {
        if (dryRun) return;
        notifyWorkspaceState(getWorkspaceChatState({ status: 'generating' }));
    });
    eventSource.on(event_types.GENERATION_ENDED, () => {
        notifyWorkspaceState(getWorkspaceChatState({ status: 'idle', canNavigateWhileGenerating: false, completed: true }));
    });
    eventSource.on(event_types.GENERATION_STOPPED, () => {
        const processor = workspaceStreamingProcessors.get(getChatWorkspaceSessionId());
        notifyWorkspaceState(getWorkspaceChatState({
            status: processor ? 'generating' : 'idle',
            canNavigateWhileGenerating: false,
        }));
    });
    globalThis.addEventListener('pagehide', () => {
        for (const processor of workspaceStreamingProcessors.values()) processor.onStopStreaming();
        workspaceStreamingProcessors.clear();
    });
}

async function fixViewport() {
    document.body.style.position = 'absolute';
    await delay(1);
    document.body.style.position = '';
}

function initStandaloneMode() {
    const isPwaMode = window.matchMedia('(display-mode: standalone)').matches;
    if (isPwaMode) {
        $('body').addClass('PWA');
    }
}

export function cancelStatusCheck(reason = 'Manually cancelled status check') {
    abortStatusCheck?.abort(new AbortReason(reason));
    abortStatusCheck = new AbortController();
    setOnlineStatus('no_connection');
}

export function displayOnlineStatus() {
    if (online_status == 'no_connection') {
        $('.online_status_indicator').removeClass('success');
        $('.online_status_text').text($('#API-status-top').attr('no_connection_text'));
    } else {
        $('.online_status_indicator').addClass('success');
        $('.online_status_text').text(online_status);
    }
}

/**
 * Sets the duration of JS animations.
 * @param {number} ms Duration in milliseconds. Resets to default if null.
 */
export function setAnimationDuration(ms = null) {
    animation_duration = ms ?? ANIMATION_DURATION_DEFAULT;
    // Set CSS variable to document
    document.documentElement.style.setProperty('--animation-duration', `${animation_duration}ms`);
}

/**
 * Sets the currently active character
 * @param {object|number|string} [entityOrKey] - An entity with id property (character, group, tag), or directly an id or tag key. If not provided, the active character is reset to `null`.
 */
export function setActiveCharacter(entityOrKey) {
    active_character = entityOrKey ? getTagKeyForEntity(entityOrKey) : null;
    if (active_character) active_group = null;
}

/**
 * Sets the currently active group.
 * @param {object|number|string} [entityOrKey] - An entity with id property (character, group, tag), or directly an id or tag key. If not provided, the active group is reset to `null`.
 */
export function setActiveGroup(entityOrKey) {
    active_group = entityOrKey ? getTagKeyForEntity(entityOrKey) : null;
    if (active_group) active_character = null;
}

export function startStatusLoading() {
    $('.api_loading').show();
    $('.api_button').addClass('disabled');
}

export function stopStatusLoading() {
    $('.api_loading').hide();
    $('.api_button').removeClass('disabled');
}

export function resultCheckStatus() {
    displayOnlineStatus();
    stopStatusLoading();
}

/**
 * Switches the currently selected character to the one with the given ID. (character index, not the character key!)
 *
 * If the character ID doesn't exist, if the chat is being saved, or if a group is being generated, this function does nothing.
 * If the character is different from the currently selected one, it will clear the chat and reset any selected character or group.
 * @param {number} id The ID of the character to switch to.
 * @param {object} [options] Options for the switch.
 * @param {boolean} [options.switchMenu=true] Whether to switch the right menu to the character edit menu if the character is already selected.
 * @param {boolean} [options.openInWorkspace=true] Whether user navigation may open the character in another workspace tab.
 * @param {boolean} [options.loadChat=true] Whether switching characters should load the selected character's current chat.
 * @param {boolean} [options.refreshOwnerUi=true] Whether selecting the current character should repopulate its editor UI.
 * @param {boolean} [options.showWorkspaceOwnerUi=false] Whether workspace navigation should show the selected character in the right menu after activation.
 * @param {Function|null} [options.measureStage=null] Optional workspace stage measurement callback.
 * @returns {Promise<boolean>} Whether the requested character is selected.
 */
export async function selectCharacterById(id, { switchMenu = true, openInWorkspace = true, loadChat = true, refreshOwnerUi = true, showWorkspaceOwnerUi = false, measureStage = null } = {}) {
    if (characters[id] === undefined) {
        return false;
    }

    const targetIdentity = characters[id]?.chat
        ? { kind: 'character', ownerId: String(characters[id].avatar), chatId: String(characters[id].chat) }
        : null;
    const targetAvatarUrl = characters[id]?.avatar !== 'none'
        ? getThumbnailUrl('avatar', characters[id].avatar)
        : default_avatar;
    const targetPresentation = characters[id]
        ? {
            title: characters[id].name,
            avatar: characters[id].avatar !== 'none' ? getThumbnailUrl('avatar', characters[id].avatar) : '',
        }
        : null;
    if (openInWorkspace && targetIdentity && !workspaceIdentityEquals(targetIdentity, getWorkspaceChatIdentity())) {
        const workspaceRequestConsumed = requestWorkspaceOpen(targetIdentity, targetPresentation, {
            showOwnerUi: showWorkspaceOwnerUi,
            // Layout++ measures its final panel geometry in a queued microtask.
            // Reveal the blank editor shell synchronously once navigation is
            // accepted so the measurement sees the list-to-editor width change.
            onAccepted: showWorkspaceOwnerUi && switchMenu
                ? () => showCharacterEditorShell(targetAvatarUrl)
                : null,
        });
        if (workspaceRequestConsumed) return true;
    }

    let switchingCharacter = selected_group || String(this_chid) !== String(id);
    if (switchingCharacter) {
        if (is_send_press) return false;
        if (selected_group && is_group_generating) return false;
        if (isCharacterDesignerGenerating()) {
            toastr.info(t`Please wait until the Character Designer response finishes before switching characters.`, t`Character Designer is still generating...`);
            return false;
        }
        if (isChatSaving) {
            toastr.info(t`Please wait until the chat is saved before switching characters.`, t`Your chat is still saving...`);
            return false;
        }
    }

    await flushPendingChatSave();
    if (isChatSaving) {
        toastr.info(t`Please wait until the chat is saved before switching characters.`, t`Your chat is still saving...`);
        return false;
    }

    // Recheck guards after the save flush in case the active selection or a
    // generation state changed while the pending save was being finalized.
    switchingCharacter = selected_group || String(this_chid) !== String(id);
    if (switchingCharacter && is_send_press) {
        return false;
    }
    if (switchingCharacter && selected_group && is_group_generating) {
        return false;
    }
    if (switchingCharacter && isCharacterDesignerGenerating()) {
        toastr.info(t`Please wait until the Character Designer response finishes before switching characters.`, t`Character Designer is still generating...`);
        return false;
    }

    if (switchingCharacter) {
        //if clicked on a different character from what was currently selected
        setCharacterId(undefined);
        setCharacterName('');
        resetSelectedGroup({ hideMemberSpeakPopout: true });
        await runMeasuredStage(measureStage, 'chatClear', () => clearChat({ clearData: true }));
        cancelTtsPlay();
        this_edit_mes_id = undefined;
        selected_button = 'character_edit';
        setCharacterId(id);
        chat_metadata = {};
        if (switchMenu) showCharacterEditorShell(targetAvatarUrl);
        if (loadChat) {
            let ownerUiLoaded = false;
            try {
                await runMeasuredStage(measureStage, 'characterLoad', () => unshallowCharacter(this_chid));
                if (refreshOwnerUi && !characters[this_chid]?.shallow) {
                    await runMeasuredStage(measureStage, 'ownerUi', () => select_selected_character(this_chid));
                    ownerUiLoaded = true;
                }
            } catch (error) {
                console.warn('Could not preload the selected character', error);
            }
            await getChat(undefined, { measureStage, refreshOwnerUi: refreshOwnerUi && !ownerUiLoaded });
        }
    } else if (refreshOwnerUi) {
        //if clicked on character that was already selected
        switchMenu && (selected_button = 'character_edit');
        const updateOwnerUi = async () => {
            await unshallowCharacter(this_chid);
            select_selected_character(this_chid, { switchMenu });
        };
        await runMeasuredStage(measureStage, 'ownerUi', updateOwnerUi);
    }
    return true;
}

/**
 * Shows the character editor without touching character-specific fields.
 * This keeps the panel responsive while the selected character is fetched.
 */
function showCharacterEditorShell(avatarUrl = '') {
    selected_button = 'character_edit';
    setMenuType('character_edit');
    selectRightMenuWithAnimation('rm_ch_create_block', { animate: false });
    clearCharacterEditorFields(avatarUrl);
}

/**
 * Removes character-specific presentation immediately during a switch.
 * The selected character is filled back in after its complete data loads.
 */
function clearCharacterEditorFields(avatarUrl = '') {
    resetCharacterEditorTextFade();
    const fields = [
        '#character_name_pole',
        '#description_textarea',
        '#character_world',
        '#creator_notes_textarea',
        '#character_version_textarea',
        '#system_prompt_textarea',
        '#post_history_instructions_textarea',
        '#tags_textarea',
        '#creator_textarea',
        '#personality_textarea',
        '#firstmessage_textarea',
        '#scenario_pole',
        '#depth_prompt_prompt',
        '#depth_prompt_depth',
        '#depth_prompt_role',
        '#talkativeness_slider',
        '#mes_example_textarea',
        '#selected_chat_pole',
        '#create_date_pole',
        '#avatar_url_pole',
        '#chat_import_avatar_url',
        '#chat_import_character_name',
        '#character_json_data',
    ];
    $(fields.join(', ')).val('');
    $('#rm_button_selected_ch').children('h2').text('');
    $('#character_popup-button-h3').text('');
    $('#creator_notes_spoiler').empty();
    $('#rm_ch_create_block [data-token-counter]').text('');
    $('#result_info_total_tokens, #result_info_permanent_tokens').text('');
    $('#result_info_text').removeClass('neutral_warning');
    $('#chartokenwarning').hide();
    // Clear the old preview, then show the lightweight avatar target while
    // the rest of the character data is loading.
    const avatarPreview = document.getElementById('avatar_load_preview');
    bindAvatarImageFailureHandling(avatarPreview);
    if (avatarPreview) {
        avatarPreview.removeAttribute('src');
        avatarPreview.classList.remove(AVATAR_IMAGE_LOAD_FAILED_CLASS);
        if (avatarUrl) avatarPreview.src = avatarUrl;
    }
    updateFavButtonState(false);
}

function resetCharacterEditorTextFade() {
    document.getElementById('description_textarea')?.classList.remove('cc-character-text-fade-in');
    document.getElementById('firstmessage_textarea')?.classList.remove('cc-character-text-fade-in');
}

function animateCharacterEditorTextIn() {
    const duration = getAnimationDuration();
    const textareas = [
        document.getElementById('description_textarea'),
        document.getElementById('firstmessage_textarea'),
    ].filter(Boolean);
    if (!textareas.length) return;

    for (const textarea of textareas) {
        textarea.classList.remove('cc-character-text-fade-in');
        textarea.style.setProperty('--cc-character-text-fade-duration', `${duration}ms`);
    }
    if (!duration) return;

    // Force a single reflow so repeated character switches restart the animation on both fields.
    void textareas[0].offsetWidth;
    for (const textarea of textareas) {
        textarea.classList.add('cc-character-text-fade-in');
    }
}

const CHARACTER_DESC_PREVIEW_MAX_LEN = 400;
let cachedCharacterTemplate = null;
let cachedBackBlockTemplate = null;

function getBackBlock() {
    if (!cachedBackBlockTemplate) {
        cachedBackBlockTemplate = document.querySelector('#bogus_folder_back_template .bogus_folder_select');
    }
    return /** @type {HTMLElement} */ (cachedBackBlockTemplate.cloneNode(true));
}

async function getEmptyBlock() {
    const icons = ['fa-dragon', 'fa-otter', 'fa-kiwi-bird', 'fa-crow', 'fa-frog'];
    const texts = [t`Here be dragons`, t`Otterly empty`, t`Kiwibunga`, t`Pump-a-Rum`, t`Croak it`];
    const roll = new Date().getMinutes() % icons.length;
    const params = {
        text: texts[roll],
        icon: icons[roll],
    };
    const emptyBlock = await renderTemplateAsync('emptyBlock', params);
    return $(emptyBlock);
}

/**
 * @param {number} hidden Number of hidden characters
 */
async function getHiddenBlock(hidden) {
    const params = {
        text: (hidden > 1 ? t`${hidden} characters hidden.` : t`${hidden} character hidden.`),
    };
    const hiddenBlock = await renderTemplateAsync('hiddenBlock', params);
    return $(hiddenBlock);
}

const characterCardPool = new Map();

function getCharacterBlock(item, id, permanentAssistantAvatar = getPermanentAssistantAvatar()) {
    let this_avatar = default_avatar;
    if (item.avatar != 'none') {
        this_avatar = getThumbnailUrl('avatar', item.avatar);
    }

    const poolKey = item.avatar && item.avatar !== 'none' ? item.avatar : null;
    let entry = poolKey ? characterCardPool.get(poolKey) : null;
    if (!entry) {
        if (!cachedCharacterTemplate) {
            cachedCharacterTemplate = document.querySelector('#character_template .character_select');
        }
        const el = /** @type {HTMLElement} */ (cachedCharacterTemplate.cloneNode(true));
        const avatarEl = el.querySelector('.avatar');
        const imgEl = avatarEl?.querySelector('img') ?? el.querySelector('img');
        const nameEl = el.querySelector('.ch_name');
        const avatarUrlEl = el.querySelector('.ch_avatar_url');
        const favIconEl = /** @type {HTMLElement|null} */ (el.querySelector('.ch_fav_icon'));
        if (favIconEl) {
            favIconEl.style.display = 'none';
        }
        const favInputEl = /** @type {HTMLInputElement|null} */ (el.querySelector('.ch_fav'));
        const assistantEl = /** @type {HTMLElement|null} */ (el.querySelector('.ch_assistant'));
        const descEl = /** @type {HTMLElement|null} */ (el.querySelector('.ch_description'));
        const versionEl = /** @type {HTMLElement|null} */ (el.querySelector('.character_version'));
        const tagsEl = el.querySelector('.tags');

        entry = {
            el,
            avatarEl,
            imgEl,
            nameEl,
            avatarUrlEl,
            favInputEl,
            assistantEl,
            descEl,
            versionEl,
            tagsEl,
            lastId: null,
            lastSrc: null,
            lastName: null,
            lastAvatarUrl: null,
            lastFav: null,
            lastAssistant: null,
            lastDesc: null,
            lastVersion: null,
            lastTagsSig: null,
        };
        if (poolKey) {
            characterCardPool.set(poolKey, entry);
        }
    }

    const el = entry.el;
    const idStr = String(id);
    if (entry.lastId !== idStr) {
        entry.lastId = idStr;
        el.setAttribute('data-chid', idStr);
        el.id = `CharID${idStr}`;
    }

    if (entry.imgEl && entry.lastSrc !== this_avatar) {
        entry.lastSrc = this_avatar;
        entry.imgEl.setAttribute('src', this_avatar);
    }

    const itemName = item.name ?? '';
    if (entry.lastName !== itemName) {
        entry.lastName = itemName;
        if (entry.imgEl) {
            entry.imgEl.setAttribute('alt', itemName);
        }
        if (entry.avatarEl) {
            entry.avatarEl.setAttribute('title', `[Character] ${itemName}\nFile: ${item.avatar}`);
        }
        if (entry.nameEl) {
            entry.nameEl.textContent = itemName;
            entry.nameEl.setAttribute('title', `[Character] ${itemName}`);
        }
    }

    const nextAvatarUrl = power_user.show_card_avatar_urls ? (item.avatar ?? '') : '';
    if (entry.avatarUrlEl && entry.lastAvatarUrl !== nextAvatarUrl) {
        entry.lastAvatarUrl = nextAvatarUrl;
        entry.avatarUrlEl.textContent = nextAvatarUrl;
    }

    const favVal = String(item.fav ?? '');
    if (entry.lastFav !== favVal) {
        entry.lastFav = favVal;
        el.classList.toggle('is_fav', Boolean(item.fav || item.fav == 'true'));
        if (entry.favInputEl) {
            entry.favInputEl.value = favVal;
        }
    }

    const isAssistant = item.avatar === permanentAssistantAvatar;
    if (entry.assistantEl && entry.lastAssistant !== isAssistant) {
        entry.lastAssistant = isAssistant;
        entry.assistantEl.style.display = isAssistant ? '' : 'none';
    }

    const rawDesc = item.data?.creator_notes ? String(item.data.creator_notes) : '';
    const descPreview = rawDesc.length > CHARACTER_DESC_PREVIEW_MAX_LEN
        ? rawDesc.slice(0, CHARACTER_DESC_PREVIEW_MAX_LEN)
        : rawDesc;
    if (entry.descEl && entry.lastDesc !== descPreview) {
        entry.lastDesc = descPreview;
        if (descPreview) {
            entry.descEl.textContent = descPreview;
            entry.descEl.style.display = '';
        } else {
            entry.descEl.textContent = '';
            entry.descEl.style.display = 'none';
        }
    }

    const auxFieldName = power_user.aux_field || 'character_version';
    const auxFieldValue = (item.data && item.data[auxFieldName]) ? String(item.data[auxFieldName]) : '';
    if (entry.versionEl && entry.lastVersion !== auxFieldValue) {
        entry.lastVersion = auxFieldValue;
        if (auxFieldValue) {
            entry.versionEl.textContent = auxFieldValue;
            entry.versionEl.style.display = '';
        } else {
            entry.versionEl.textContent = '';
            entry.versionEl.style.display = 'none';
        }
    }

    // Update inline tags only when this character's assigned tags or tag definitions changed
    const itemTagIds = tag_map[item.avatar];
    const tagsSig = Array.isArray(itemTagIds) && itemTagIds.length > 0
        ? `${tagDefinitionsEpoch}|${getTagMutationsEpoch()}|${itemTagIds.join(',')}`
        : '';
    if (entry.tagsEl && entry.lastTagsSig !== tagsSig) {
        entry.lastTagsSig = tagsSig;
        if (tagsSig) {
            printTagList($(entry.tagsEl), { forEntityOrKey: id, tagOptions: { isCharacterList: true } });
        } else {
            entry.tagsEl.replaceChildren();
        }
    }

    return el;
}

const CHARACTER_IMAGE_TRANSITION_OVERLAY_ID = 'character-image-transition-overlay';
const CHARACTER_IMAGE_TRANSITION_EASING = 'cubic-bezier(.65, 0, .35, 1)';
// Do not hold the source image while a hidden or slow destination is being
// rendered. If the destination is not measurable shortly after the switch,
// let the normal image render win instead of playing a late flight.
const CHARACTER_IMAGE_TRANSITION_WAIT_DURATION = 120;
const AVATAR_IMAGE_LOAD_FAILED_CLASS = 'avatar-image-load-failed';
const avatarImageFailureHandlers = new WeakSet();
let activeCharacterImageAnimation = null;

function bindAvatarImageFailureHandling(image) {
    if (!(image instanceof HTMLImageElement) || avatarImageFailureHandlers.has(image)) return;

    avatarImageFailureHandlers.add(image);
    image.addEventListener('error', () => image.classList.add(AVATAR_IMAGE_LOAD_FAILED_CLASS));
    image.addEventListener('load', () => image.classList.remove(AVATAR_IMAGE_LOAD_FAILED_CLASS));
    if (image.complete && image.currentSrc && image.naturalWidth === 0) {
        image.classList.add(AVATAR_IMAGE_LOAD_FAILED_CLASS);
    }
}

function getCharacterImageTransitionOverlay() {
    let overlay = document.getElementById(CHARACTER_IMAGE_TRANSITION_OVERLAY_ID);
    if (overlay) return overlay;

    overlay = document.createElement('div');
    overlay.id = CHARACTER_IMAGE_TRANSITION_OVERLAY_ID;
    overlay.setAttribute('aria-hidden', 'true');
    document.body.appendChild(overlay);
    return overlay;
}

function getCharacterImageRect(characterElement) {
    const image = characterElement instanceof HTMLImageElement
        ? characterElement
        : characterElement?.querySelector('.avatar img');
    if (!(image instanceof Element)) return null;

    const rect = image.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;

    return {
        left: rect.left,
        top: rect.top,
        right: rect.right,
        bottom: rect.bottom,
    };
}

function waitForCharacterRect(getRect) {
    let animationFrame;
    let settled = false;
    let resolveWait;
    const startedAt = performance.now();
    let previousRect;
    let stableFrames = 0;

    const finish = rect => {
        if (settled) return;
        settled = true;
        if (animationFrame !== undefined) cancelAnimationFrame(animationFrame);
        resolveWait(rect);
    };

    const sample = () => {
        if (settled) return;
        const rect = getRect();
        if (rect) {
            stableFrames = characterRectsDiffer(previousRect, rect) ? 0 : stableFrames + 1;
            previousRect = rect;
            if (stableFrames >= 1) {
                finish(rect);
                return;
            }
        }

        if (performance.now() - startedAt >= CHARACTER_IMAGE_TRANSITION_WAIT_DURATION) {
            // A rectangle from an earlier render is stale if the destination
            // disappeared again. Never animate toward that old position.
            finish(rect);
            return;
        }

        animationFrame = requestAnimationFrame(sample);
    };

    const promise = new Promise(resolve => {
        resolveWait = resolve;
        animationFrame = requestAnimationFrame(sample);
    });

    return {
        promise,
        cancel: () => finish(null),
    };
}

function createCharacterImageTransition(sourceElement, getDestinationRect, getDestinationImage = null) {
    const sourceImage = sourceElement?.querySelector('.avatar img');
    if (!(sourceImage instanceof HTMLImageElement)) return null;

    bindAvatarImageFailureHandling(sourceImage);
    const sourceRect = getCharacterImageRect(sourceElement);
    if (!sourceRect) return null;

    const image = sourceImage.cloneNode(false);
    bindAvatarImageFailureHandling(image);
    if (sourceImage.classList.contains(AVATAR_IMAGE_LOAD_FAILED_CLASS)) {
        image.classList.add(AVATAR_IMAGE_LOAD_FAILED_CLASS);
    }
    const computedStyle = getComputedStyle(sourceImage);
    const sourceVisibility = sourceImage.style.visibility;
    image.removeAttribute('id');
    image.setAttribute('aria-hidden', 'true');
    image.style.position = 'absolute';
    image.style.left = `${sourceRect.left}px`;
    image.style.top = `${sourceRect.top}px`;
    const sourceWidth = sourceRect.right - sourceRect.left;
    const sourceHeight = sourceRect.bottom - sourceRect.top;
    image.style.width = `${sourceWidth}px`;
    image.style.height = `${sourceHeight}px`;
    image.style.margin = '0';
    image.style.objectFit = computedStyle.objectFit;
    image.style.objectPosition = computedStyle.objectPosition;
    image.style.borderRadius = computedStyle.borderRadius;
    image.style.border = computedStyle.border;
    image.style.boxShadow = computedStyle.boxShadow;
    image.style.filter = computedStyle.filter;
    image.style.opacity = computedStyle.opacity;
    image.style.background = computedStyle.background;
    image.style.padding = computedStyle.padding;
    image.style.outline = computedStyle.outline;
    image.style.pointerEvents = 'none';
    image.style.zIndex = '2147483647';
    image.style.transformOrigin = 'top left';
    image.style.willChange = 'transform';
    getCharacterImageTransitionOverlay().appendChild(image);

    let destinationImage = null;
    let destinationVisibility = '';
    const hideDestinationImage = () => {
        const nextDestinationImage = getDestinationImage?.();
        if (!(nextDestinationImage instanceof HTMLImageElement) || nextDestinationImage === sourceImage) return;
        bindAvatarImageFailureHandling(nextDestinationImage);
        if (destinationImage !== nextDestinationImage) {
            if (destinationImage) destinationImage.style.visibility = destinationVisibility;
            destinationImage = nextDestinationImage;
            destinationVisibility = destinationImage.style.visibility;
        }
        destinationImage.style.visibility = 'hidden';
    };
    hideDestinationImage();

    const restoreSourceImage = () => {
        sourceImage.style.visibility = sourceVisibility;
    };
    const restoreDestinationImage = () => {
        if (destinationImage) destinationImage.style.visibility = 'visible';
        const currentDestinationImage = getDestinationImage?.();
        if (currentDestinationImage instanceof HTMLImageElement && currentDestinationImage !== sourceImage) {
            currentDestinationImage.style.visibility = 'visible';
        }
    };

    let animation;
    let borderRadiusAnimation;
    let destinationWait;
    let animationPromise;
    let cancelled = false;
    let cleanedUp = false;
    const cleanup = () => {
        if (cleanedUp) return;
        cleanedUp = true;
        image.remove();
        restoreSourceImage();
        restoreDestinationImage();
    };
    const run = async () => {
        try {
            const readDestinationRect = () => {
                // The destination can be replaced while the list/editor is
                // being rendered, so keep hiding the current destination
                // before every measurement until the moving image has
                // finished.
                hideDestinationImage();
                return getDestinationRect();
            };
            // Capture the final destination geometry before the queued Layout++
            // panel transform starts. The destination is inside that panel, so
            // waiting for two stable frames would otherwise serialize the
            // avatar flight behind the panel animation.
            const initialDestinationRect = readDestinationRect();
            destinationWait = initialDestinationRect
                ? { promise: Promise.resolve(initialDestinationRect), cancel: () => {} }
                : waitForCharacterRect(readDestinationRect);
            const settledDestinationRect = await destinationWait.promise;
            if (cancelled || !settledDestinationRect) return;

            // Keep the source visible until the destination has been rendered
            // and measured. The menu switch can take a frame (or longer when
            // the character list is being rebuilt), and hiding the source
            // earlier creates a visible blank gap.
            sourceImage.style.visibility = 'hidden';

            // Let the source clone paint at its starting position before the
            // browser begins the visible movement.
            await new Promise(resolve => requestAnimationFrame(resolve));
            if (cancelled) return;
            const destinationRect = settledDestinationRect;

            const destinationWidth = destinationRect.right - destinationRect.left;
            const destinationHeight = destinationRect.bottom - destinationRect.top;
            const destinationImage = getDestinationImage?.();
            const destinationBorderRadius = destinationImage instanceof HTMLImageElement
                ? getComputedStyle(destinationImage).borderRadius
                : computedStyle.borderRadius;
            // Pull the midpoint a little above and to the right of the
            // straight line to give the image a visible, gentle arc.
            const deltaX = destinationRect.left - sourceRect.left;
            const deltaY = destinationRect.top - sourceRect.top;
            const arcX = Math.min(36, Math.max(18, Math.abs(deltaX) * 0.12));
            const arcY = -Math.min(42, Math.max(22, Math.abs(deltaY) * 0.1));
            // Sample continuous curves rather than using a triangular arc and
            // stepped shrink. The old midpoint reversal was most visible where
            // the timing curve is moving fastest.
            const keyframes = Array.from({ length: 17 }, (_, index) => index / 16).map(offset => {
                const arcAmount = Math.sin(Math.PI * offset);
                const midFlightShrink = 1 - (0.06 * arcAmount);
                const baseLeft = sourceRect.left + deltaX * offset;
                const baseTop = sourceRect.top + deltaY * offset;
                const baseWidth = sourceWidth + (destinationWidth - sourceWidth) * offset;
                const baseHeight = sourceHeight + (destinationHeight - sourceHeight) * offset;
                const width = baseWidth * midFlightShrink;
                const height = baseHeight * midFlightShrink;
                const left = baseLeft + (baseWidth - width) / 2 + arcX * arcAmount;
                const top = baseTop + (baseHeight - height) / 2 + arcY * arcAmount;
                const scaleX = width / sourceWidth;
                const scaleY = height / sourceHeight;

                return {
                    offset,
                    transform: `translate3d(${left - sourceRect.left}px, ${top - sourceRect.top}px, 0) scale(${scaleX}, ${scaleY})`,
                };
            });

            const animationOptions = {
                duration: getAnimationDuration(),
                easing: CHARACTER_IMAGE_TRANSITION_EASING,
                fill: 'forwards',
            };
            animation = image.animate(keyframes, animationOptions);
            // Keep the corners stable while the image leaves and arrives, and
            // interpolate the list/editor radius during the middle of flight.
            // Otherwise the destination radius becomes visible as a late snap
            // after the image has already reached its final position.
            borderRadiusAnimation = image.animate([
                { offset: 0, borderRadius: computedStyle.borderRadius },
                { offset: 0.3, borderRadius: computedStyle.borderRadius },
                { offset: 0.7, borderRadius: destinationBorderRadius },
                { offset: 1, borderRadius: destinationBorderRadius },
            ], animationOptions);

            await Promise.all([
                animation.finished.catch(() => undefined),
                borderRadiusAnimation.finished.catch(() => undefined),
            ]);
        } catch (error) {
            if (!cancelled) console.debug('Character image transition skipped', error);
        } finally {
            cleanup();
        }
    };

    return {
        start() {
            if (!animationPromise) animationPromise = run();
            return animationPromise;
        },
        async finish(selectionSucceeded) {
            if (!selectionSucceeded) {
                this.cancel();
                await animationPromise;
                return;
            }
            await this.start();
        },
        cancel() {
            cancelled = true;
            destinationWait?.cancel();
            animation?.cancel();
            borderRadiusAnimation?.cancel();
            cleanup();
        },
    };
}

function cancelActiveCharacterImageAnimation() {
    const active = activeCharacterImageAnimation;
    activeCharacterImageAnimation = null;
    active?.imageTransition?.cancel();
}

function registerCharacterImageAnimation(imageTransition) {
    cancelActiveCharacterImageAnimation();
    const animation = { imageTransition };
    activeCharacterImageAnimation = animation;
    return animation;
}

function clearCharacterImageAnimation(animation) {
    if (activeCharacterImageAnimation === animation) activeCharacterImageAnimation = null;
}

function returnToCharacterMenuWithImageTransition() {
    cancelActiveCharacterImageAnimation();
    const characterPanelLayoutTransition = beginCharacterPanelLayoutTransition();
    const characterId = this_chid;
    const imageTransition = createCharacterImageTransition(
        document.getElementById('avatar_div_div'),
        () => getCharacterImageRect(findCharacterListElement(characterId, null)),
        () => findCharacterListElement(characterId, null)?.querySelector('.avatar img'),
    );

    selected_button = 'characters';
    if (!imageTransition) {
        select_rm_characters();
        setTimeout(() => endLeftTabLayoutTransition(characterPanelLayoutTransition), getAnimationDuration());
        return;
    }

    const activeAnimation = registerCharacterImageAnimation(imageTransition);
    // The existing list can be shown immediately. Rebuilding filters,
    // pagination, and every character card synchronously here blocks the
    // first animation frames, so refresh it after the visual transition.
    select_rm_characters({
        deferPrint: true,
        animationDuration: getAnimationDuration(),
        animationEasing: CHARACTER_IMAGE_TRANSITION_EASING,
    });
    const imageAnimation = imageTransition.start();
    void imageAnimation.finally(() => {
        clearCharacterImageAnimation(activeAnimation);
        endLeftTabLayoutTransition(characterPanelLayoutTransition);
    });
}

/**
 * Starts the Layout++ panel-width transition used by character image flights.
 * The editor and character grid intentionally use different panel widths, so
 * the panel must be part of the same measured transition as the chat shell.
 * @returns {number|null} Transition generation, or null outside Layout++.
 */
function beginCharacterPanelLayoutTransition() {
    if (!document.body.classList.contains('layout-plus-plus')) return null;

    finishLeftTabLayoutTransition();
    return beginLeftTabLayoutTransition(
        getAnimationDuration(),
        CHARACTER_IMAGE_TRANSITION_EASING,
        // Keep the panel transform synchronized with the avatar flight. The
        // image transition snapshots the destination rect before this queued
        // transform starts, so it does not have to wait for stable frames.
        { includeCharacterPanel: true, deferMeasurement: true },
    );
}

function characterRectsDiffer(previous, next) {
    if (!previous || !next) return true;
    return ['left', 'top', 'right', 'bottom'].some(key => Math.abs(previous[key] - next[key]) > 0.25);
}

function findCharacterListElement(chid, fallback) {
    return document.querySelector(`#rm_print_characters_block .character_select[data-chid="${String(chid)}"]`) || fallback;
}

let lastTagFiltersSignature = null;
let tagDefinitionsEpoch = 0;
let characterPageRenderSeq = 0;

/**
 * Computes a lightweight fingerprint of tag definitions, assignments, and folder state
 * so search/sort repaints do not needlessly rebuild all tag filter pills and editor tag lists.
 * @returns {string} Signature of the current tag filter state
 */
function getTagFiltersSignature() {
    let sig = `${characters.length}|${groups.length}|${power_user.bogus_folders ? 1 : 0}|${power_user.tag_sort_mode || ''}|${power_user.show_tag_filters ? 1 : 0}|${selected_group || ''}|`;
    for (let i = 0; i < tags.length; i++) {
        const tag = tags[i];
        sig += `${tag.id},${tag.name},${tag.sort_order ?? ''},${tag.folder_type ?? ''},${tag.color ?? ''},${tag.color2 ?? ''},${tag.is_hidden_on_character_card ? 1 : 0};`;
    }
    sig += '|';
    for (const key in tag_map) {
        const list = tag_map[key];
        if (Array.isArray(list) && list.length > 0) {
            sig += `${key}:${list.join(',')};`;
        }
    }
    if (power_user.bogus_folders) {
        const tagFilter = entitiesFilter.getFilterData(FILTER_TYPES.TAG);
        if (tagFilter?.selected?.length) {
            sig += `|sel:${tagFilter.selected.join(',')}`;
        }
    }
    return sig;
}

const CHARACTER_PAGE_SIZE_OPTIONS = [10, 25, 50, 100, 250, 500, 1000];
const CHARACTER_PAGE_SIZE_KEY = 'Characters_PerPage';
let characterPaginationUi = null;
const characterPaginationState = {
    entities: /** @type {Entity[]} */ ([]),
    perPage: per_page_default,
    currentPage: 1,
};

/**
 * Ensures the persistent character pagination controls are mounted at the top of
 * #rm_print_characters_pagination without disturbing its sibling toolbar buttons.
 * @param {number} perPage Current page size
 * @returns {{ root: HTMLDivElement, navEl: HTMLDivElement, prevEl: HTMLLIElement, nextEl: HTMLLIElement, sizeSelect: HTMLSelectElement, lastNavText: string }|null}
 */
function ensureCharacterPaginationUi(perPage) {
    const container = document.getElementById('rm_print_characters_pagination');
    if (!container) return null;

    if (characterPaginationUi && characterPaginationUi.root.isConnected) {
        return characterPaginationUi;
    }

    // Remove any stale paginationjs node if present while keeping sibling buttons intact
    container.querySelector(':scope > .paginationjs')?.remove();

    const root = document.createElement('div');
    root.className = 'paginationjs';

    const navEl = document.createElement('div');
    navEl.className = 'paginationjs-nav J-paginationjs-nav';

    const pagesEl = document.createElement('div');
    pagesEl.className = 'paginationjs-pages';
    const ul = document.createElement('ul');

    const makeBtn = (cls, text, title, onClick) => {
        const li = document.createElement('li');
        li.className = cls;
        li.title = title;
        const a = document.createElement('a');
        a.textContent = text;
        li.appendChild(a);
        li.addEventListener('click', (e) => {
            e.preventDefault();
            if (!li.classList.contains('disabled')) onClick();
        });
        ul.appendChild(li);
        return li;
    };

    const prevEl = makeBtn('paginationjs-prev J-paginationjs-previous', '<', t`Previous page`, () => renderCharacterPage(characterPaginationState.currentPage - 1));
    const nextEl = makeBtn('paginationjs-next J-paginationjs-next', '>', t`Next page`, () => renderCharacterPage(characterPaginationState.currentPage + 1));
    pagesEl.appendChild(ul);

    const sizeChangerEl = document.createElement('div');
    sizeChangerEl.className = 'paginationjs-size-changer';
    const sizeSelect = document.createElement('select');
    sizeSelect.className = 'J-paginationjs-size-select';

    const options = CHARACTER_PAGE_SIZE_OPTIONS.includes(perPage)
        ? CHARACTER_PAGE_SIZE_OPTIONS
        : [...CHARACTER_PAGE_SIZE_OPTIONS, perPage].sort((a, b) => a - b);
    for (const size of options) {
        const opt = document.createElement('option');
        opt.value = String(size);
        opt.textContent = `${size} ${t`/ page`}`;
        opt.selected = size === perPage;
        sizeSelect.appendChild(opt);
    }
    sizeSelect.addEventListener('change', () => {
        const nextSize = Number(sizeSelect.value) || per_page_default;
        accountStorage.setItem(CHARACTER_PAGE_SIZE_KEY, String(nextSize));
        characterPaginationState.perPage = nextSize;
        renderCharacterPage(1);
    });
    sizeChangerEl.appendChild(sizeSelect);

    root.append(navEl, pagesEl, sizeChangerEl);
    container.prepend(root);

    characterPaginationUi = { root, navEl, prevEl, nextEl, sizeSelect, lastNavText: '' };
    return characterPaginationUi;
}

/**
 * Renders a single page of character/group/folder cards and updates pagination controls in place.
 * @param {number} page 1-based page number
 * @param {number} [restoreScrollTop=0] Scroll position to restore after mounting cards
 */
async function renderCharacterPage(page, restoreScrollTop = 0) {
    const { entities, perPage } = characterPaginationState;
    const total = entities.length;
    const totalPages = Math.max(1, Math.ceil(total / perPage));
    const clampedPage = Math.min(Math.max(1, page), totalPages);
    characterPaginationState.currentPage = clampedPage;
    saveCharactersPage = clampedPage;

    const start = (clampedPage - 1) * perPage;
    const end = Math.min(start + perPage, total);

    const ui = ensureCharacterPaginationUi(perPage);
    if (ui) {
        const rangeStart = total > 0 ? start + 1 : 0;
        const navText = `${rangeStart}-${end} .. ${total}`;
        if (ui.lastNavText !== navText) {
            ui.lastNavText = navText;
            ui.navEl.textContent = navText;
        }
        const atFirst = clampedPage <= 1;
        const atLast = clampedPage >= totalPages;
        ui.prevEl.classList.toggle('disabled', atFirst);
        ui.nextEl.classList.toggle('disabled', atLast);
        const perPageStr = String(perPage);
        if (ui.sizeSelect.value !== perPageStr) {
            if (!Array.from(ui.sizeSelect.options).some(opt => opt.value === perPageStr)) {
                const opt = document.createElement('option');
                opt.value = perPageStr;
                opt.textContent = `${perPage} ${t`/ page`}`;
                ui.sizeSelect.appendChild(opt);
            }
            ui.sizeSelect.value = perPageStr;
        }
    }

    const renderSeq = ++characterPageRenderSeq;
    const targetListEl = document.getElementById('rm_print_characters_block');
    if (!targetListEl) return;

    const prevScrollTop = targetListEl.scrollTop;
    const permanentAssistantAvatar = getPermanentAssistantAvatar();
    const nextNodes = [];
    if (power_user.bogus_folders && isBogusFolderOpen()) {
        nextNodes.push(getBackBlock());
    }
    for (let idx = start; idx < end; idx++) {
        const i = entities[idx];
        switch (i.type) {
            case 'character':
                nextNodes.push(getCharacterBlock(i.item, i.id, permanentAssistantAvatar));
                break;
            case 'group':
                nextNodes.push(...getGroupBlock(i.item).get());
                break;
            case 'tag':
                nextNodes.push(...getTagBlock(i.item, i.entities, i.hidden, i.isUseless).get());
                break;
        }
    }

    // Skip DOM churn completely when the exact same nodes are already mounted in order
    const existingChildren = targetListEl.children;
    let sameOrder = existingChildren.length === nextNodes.length;
    if (sameOrder) {
        for (let k = 0; k < nextNodes.length; k++) {
            if (existingChildren[k] !== nextNodes[k]) {
                sameOrder = false;
                break;
            }
        }
    }

    if (!sameOrder) {
        const fragment = document.createDocumentFragment();
        for (let k = 0; k < nextNodes.length; k++) {
            fragment.appendChild(nextNodes[k]);
        }
        // Mount cards synchronously before any async template renders so pooled nodes never leave partial DOM.
        // Avoid reading scrollTop after replaceChildren(), which would force a synchronous layout of all cards.
        targetListEl.replaceChildren(fragment);
    }
    if (restoreScrollTop !== 0 || prevScrollTop !== 0) {
        targetListEl.scrollTop = restoreScrollTop;
    }
    eventSource.emit(event_types.CHARACTER_PAGE_LOADED);

    if (total === 0) {
        const emptyBlock = await getEmptyBlock();
        if (renderSeq !== characterPageRenderSeq) return;
        targetListEl.append(...emptyBlock.get());
    }

    if (entitiesFilter.hasAnyFilter()) {
        let totalDisplayCount = 0;
        for (let idx = 0; idx < total; idx++) {
            const type = entities[idx].type;
            if (type === 'character' || type === 'group') {
                totalDisplayCount++;
            }
        }
        const hidden = (characters.length + groups.length) - totalDisplayCount;
        if (hidden > 0) {
            const hiddenBlock = await getHiddenBlock(hidden);
            if (renderSeq !== characterPageRenderSeq) return;
            targetListEl.append(...hiddenBlock.get());
        }
    }
}

let personaConnectionsDirty = false;

/**
 * Prints the global character list, optionally doing a full refresh of the list
 * Use this function whenever the reprinting of the character list is the primary focus, otherwise using `printCharactersDebounced` is preferred for a cleaner, non-blocking experience.
 *
 * Tag filters and editor tag lists are refreshed on full refreshes or whenever tag/entity state changes.
 *
 * @param {boolean} fullRefresh - If true, the list is fully refreshed and the navigation is being reset
 */
export async function printCharacters(fullRefresh = false) {
    const listEl = document.getElementById('rm_print_characters_block');
    const currentScrollTop = fullRefresh ? 0 : (listEl?.scrollTop ?? 0);

    if (fullRefresh) {
        saveCharactersPage = 0;
        await delay(1);
    }

    // Before printing the characters, we check if we should enable/disable search sorting
    verifyCharactersSearchSortRule();

    // Only rebuild tag filter bars and edit-window tag lists when tag/entity state changed or on full refresh.
    // Note: applyTagsOnGroupSelect() already prints group_candidates_list and group_members_list filters.
    const tagFiltersSignature = getTagFiltersSignature();
    if (fullRefresh || tagFiltersSignature !== lastTagFiltersSignature) {
        lastTagFiltersSignature = tagFiltersSignature;
        tagDefinitionsEpoch++;
        printTagFilters(tag_filter_type.character);
        applyTagsOnCharacterSelect();
        applyTagsOnGroupSelect();
    }

    if (characterCardPool.size > 0) {
        const liveAvatars = new Set();
        for (let i = 0; i < characters.length; i++) {
            const avatar = characters[i]?.avatar;
            if (avatar !== undefined) liveAvatars.add(avatar);
        }
        for (const key of characterCardPool.keys()) {
            if (!liveAvatars.has(key)) {
                characterCardPool.delete(key);
            }
        }
    }

    const entities = getEntitiesList({ doFilter: true });
    const pageSize = Number(accountStorage.getItem(CHARACTER_PAGE_SIZE_KEY)) || per_page_default;
    characterPaginationState.entities = entities;
    characterPaginationState.perPage = pageSize;
    renderCharacterPage(saveCharactersPage || 1, currentScrollTop);

    favsToHotswap();
    if (fullRefresh || isPersonaPanelOpen()) {
        personaConnectionsDirty = false;
        updatePersonaConnectionsAvatarList();
    } else {
        personaConnectionsDirty = true;
    }
}

/** Checks the state of the current search, and adds/removes the search sorting option accordingly */
function verifyCharactersSearchSortRule() {
    const searchTerm = entitiesFilter.getFilterData(FILTER_TYPES.SEARCH);
    const selector = /** @type {HTMLSelectElement|null} */ (document.getElementById('character_sort_order'));
    const searchOption = /** @type {HTMLOptionElement|null} */ (selector?.querySelector('option[data-field="search"]'));
    if (!selector || !searchOption) return;

    const isHidden = searchOption.hasAttribute('hidden');

    // If we have a search term, we are displaying the sorting option for it
    if (searchTerm && isHidden) {
        searchOption.removeAttribute('hidden');
        searchOption.selected = true;
        flashHighlight($(selector));
    }
    // If search got cleared, we make sure to hide the option and go back to the one before
    if (!searchTerm && !isHidden) {
        searchOption.setAttribute('hidden', '');
        const prevOption = /** @type {HTMLOptionElement|null} */ (selector.querySelector(`option[data-order="${power_user.sort_order}"][data-field="${power_user.sort_field}"]`));
        if (prevOption) {
            prevOption.selected = true;
        }
    }
}

/**
 * @typedef {object} Entity - Object representing a display entity
 * @property {Character|Group|import('./scripts/tags.js').Tag|*} item - The item
 * @property {string|number} id - The id
 * @property {'character'|'group'|'tag'} type - The type of this entity (character, group, tag)
 * @property {Entity[]?} [entities=null] - An optional list of entities relevant for this item
 * @property {number?} [hidden=null] - An optional number representing how many hidden entities this entity contains
 * @property {boolean?} [isUseless=null] - Specifies if the entity is useless (not relevant, but should still be displayed for consistency) and should be displayed greyed out
 */

/**
 * Converts the given character to its entity representation
 *
 * @param {Character} character - The character
 * @param {string|number} id - The id of this character
 * @returns {Entity} The entity for this character
 */
export function characterToEntity(character, id) {
    return { item: character, id, type: 'character' };
}

/**
 * Converts the given group to its entity representation
 *
 * @param {Group} group - The group
 * @returns {Entity} The entity for this group
 */
export function groupToEntity(group) {
    return { item: group, id: group.id, type: 'group' };
}

/**
 * Converts the given tag to its entity representation
 *
 * @param {import('./scripts/tags.js').Tag} tag - The tag
 * @returns {Entity} The entity for this tag
 */
export function tagToEntity(tag) {
    return { item: structuredClone(tag), id: tag.id, type: 'tag', entities: [] };
}

/**
 * Builds the full list of all entities available
 *
 * They will be correctly marked and filtered.
 *
 * @param {object} param0 - Optional parameters
 * @param {boolean} [param0.doFilter] - Whether this entity list should already be filtered based on the global filters
 * @param {boolean} [param0.doSort] - Whether the entity list should be sorted when returned
 * @returns {Entity[]} All entities
 */
export function getEntitiesList({ doFilter = false, doSort = true } = {}) {
    let entities = [
        ...characters.map((item, index) => characterToEntity(item, index)),
        ...groups.filter(item => !hiddenGroupIds.has(item.id)).map(item => groupToEntity(item)),
        ...(power_user.bogus_folders ? tags.filter(isBogusFolder).sort(compareTagsForSort).map(item => tagToEntity(item)) : []),
    ];

    // We need to do multiple filter runs in a specific order, otherwise different settings might override each other
    // and screw up tags and search filter, sub lists or similar.
    // The specific filters are written inside the "filterByTagState" method and its different parameters.
    // Generally what we do is the following:
    //   1. First swipe over the list to remove the most obvious things
    //   2. Build sub entity lists for all folders, filtering them similarly to the second swipe
    //   3. We do the last run, where global filters are applied, and the search filters last

    // First run filters, that will hide what should never be displayed
    if (doFilter) {
        entities = filterByTagState(entities);
    }

    // Run over all entities between first and second filter to save some states
    for (const entity of entities) {
        // For folders, we remember the sub entities so they can be displayed later, even if they might be filtered
        // Those sub entities should be filtered and have the search filters applied too
        if (entity.type === 'tag') {
            let subEntities = filterByTagState(entities, { subForEntity: entity, filterHidden: false });
            const subCount = subEntities.length;
            subEntities = filterByTagState(entities, { subForEntity: entity });
            if (doFilter) {
                // sub entities filter "hacked" because folder filter should not be applied there, so even in "only folders" mode characters show up
                subEntities = entitiesFilter.applyFilters(subEntities, { clearScoreCache: false, tempOverrides: { [FILTER_TYPES.FOLDER]: FILTER_STATES.UNDEFINED }, clearFuzzySearchCaches: false });
            }
            if (doSort) {
                sortEntitiesList(subEntities, false);
            }
            entity.entities = subEntities;
            entity.hidden = subCount - subEntities.length;
        }
    }

    // Second run filters, hiding whatever should be filtered later
    if (doFilter) {
        const beforeFinalEntities = filterByTagState(entities, { globalDisplayFilters: true });
        entities = entitiesFilter.applyFilters(beforeFinalEntities, { clearFuzzySearchCaches: false });

        // Magic for folder filter. If that one is enabled, and no folders are display anymore, we remove that filter to actually show the characters.
        if (isFilterState(entitiesFilter.getFilterData(FILTER_TYPES.FOLDER), FILTER_STATES.SELECTED) && entities.filter(x => x.type == 'tag').length == 0) {
            entities = entitiesFilter.applyFilters(beforeFinalEntities, { tempOverrides: { [FILTER_TYPES.FOLDER]: FILTER_STATES.UNDEFINED }, clearFuzzySearchCaches: false });
        }
    }

    // Final step, updating some properties after the last filter run
    const nonTagEntitiesCount = entities.filter(entity => entity.type !== 'tag').length;
    for (const entity of entities) {
        if (entity.type === 'tag') {
            if (entity.entities?.length == nonTagEntitiesCount) entity.isUseless = true;
        }
    }

    // Sort before returning if requested
    if (doSort) {
        sortEntitiesList(entities, false);
    }
    entitiesFilter.clearFuzzySearchCaches();
    return entities;
}

export async function getOneCharacter(avatarUrl) {
    const response = await fetch('/api/characters/get', {
        method: 'POST',
        headers: getRequestHeaders(),
        body: JSON.stringify({
            avatar_url: avatarUrl,
        }),
    });

    if (response.ok) {
        const getData = await response.json();
        getData.name = DOMPurify.sanitize(getData.name);
        getData.chat = String(getData.chat);

        const indexOf = characters.findIndex(x => x.avatar === avatarUrl);

        if (indexOf !== -1) {
            characters[indexOf] = getData;
        } else {
            toastr.error(t`Character ${avatarUrl} not found in the list`, t`Error`, { timeOut: 5000, preventDuplicates: true });
        }
    }
}

export function getCharacterSource(chId = this_chid) {
    const character = characters[chId];

    if (!character) {
        return '';
    }

    const chubId = characters[chId]?.data?.extensions?.chub?.full_path;

    if (chubId) {
        return `https://chub.ai/characters/${chubId}`;
    }

    const pygmalionId = characters[chId]?.data?.extensions?.pygmalion_id;

    if (pygmalionId) {
        return `https://pygmalion.chat/${pygmalionId}`;
    }

    const githubRepo = characters[chId]?.data?.extensions?.github_repo;

    if (githubRepo) {
        return `https://github.com/${githubRepo}`;
    }

    const sourceUrl = characters[chId]?.data?.extensions?.source_url;

    if (sourceUrl) {
        return sourceUrl;
    }

    const risuId = characters[chId]?.data?.extensions?.risuai?.source;

    if (Array.isArray(risuId) && risuId.length && typeof risuId[0] === 'string' && risuId[0].startsWith('risurealm:')) {
        const realmId = risuId[0].split(':')[1];
        return `https://realm.risuai.net/character/${realmId}`;
    }

    const perchanceSlug = characters[chId]?.data?.extensions?.perchance_data?.slug;

    if (perchanceSlug) {
        return `https://perchance.org/ai-character-chat?data=${perchanceSlug}`;
    }

    return '';
}

export async function getCharacters() {
    const response = await fetch('/api/characters/all', {
        method: 'POST',
        headers: getRequestHeaders(),
        body: JSON.stringify({}),
    });
    if (response.ok) {
        const previousAvatar = this_chid !== undefined ? characters[this_chid]?.avatar : null;
        characters.splice(0, characters.length);
        const getData = await response.json();
        for (let i = 0; i < getData.length; i++) {
            characters[i] = getData[i];
            characters[i].name = DOMPurify.sanitize(characters[i].name);

            // For dropped-in cards
            if (!characters[i].chat) {
                characters[i].chat = `${characters[i].name} - ${humanizedDateTime()}`;
            }

            characters[i].chat = String(characters[i].chat);
        }

        if (previousAvatar) {
            const newCharacterId = characters.findIndex(x => x.avatar === previousAvatar);
            if (newCharacterId >= 0) {
                setCharacterId(newCharacterId);
                await selectCharacterById(newCharacterId, { switchMenu: false, openInWorkspace: false });
            } else {
                await Popup.show.text(t`ERROR: The active character is no longer available.`, t`The page will be refreshed to prevent data loss. Press "OK" to continue.`);
                return location.reload();
            }
        }

        await getGroups();
        await printCharacters(true);
    } else {
        console.error('Failed to fetch characters:', response.statusText);
        const errorData = await response.json();
        if (errorData?.overflow) {
            await Popup.show.text(t`Character data length limit reached`, t`To resolve this, set "performance.lazyLoadCharacters" to "true" in config.yaml and restart the server.`);
        }
    }
}

async function delChat(chatfile) {
    const response = await fetch('/api/chats/delete', {
        method: 'POST',
        headers: getRequestHeaders(),
        body: JSON.stringify({
            chatfile: chatfile,
            avatar_url: characters[this_chid].avatar,
        }),
    });
    if (response.ok === true) {
        // choose another chat if current was deleted
        const name = chatfile.replace('.jsonl', '');
        if (name === characters[this_chid].chat) {
            chat_metadata = {};
            await replaceCurrentChat();
        }
        await eventSource.emit(event_types.CHAT_DELETED, name);
    }
}

/**
 * Deletes a character chat by its name.
 * @param {string} characterId Character ID to delete chat for
 * @param {string} fileName Name of the chat file to delete (without .jsonl extension)
 * @returns {Promise<void>} A promise that resolves when the chat is deleted.
 */
export async function deleteCharacterChatByName(characterId, fileName) {
    // Make sure all the data is loaded.
    await unshallowCharacter(characterId);

    /** @type {Character} */
    const character = characters[characterId];
    if (!character) {
        console.warn(`Character with ID ${characterId} not found.`);
        return;
    }

    const response = await fetch('/api/chats/delete', {
        method: 'POST',
        headers: getRequestHeaders(),
        body: JSON.stringify({
            chatfile: `${fileName}.jsonl`,
            avatar_url: character.avatar,
        }),
    });

    if (!response.ok) {
        console.error('Failed to delete chat for character.');
        return;
    }

    if (fileName === character.chat) {
        const chatsResponse = await fetch('/api/characters/chats', {
            method: 'POST',
            headers: getRequestHeaders(),
            body: JSON.stringify({ avatar_url: character.avatar }),
        });
        const chats = Object.values(await chatsResponse.json());
        chats.sort((a, b) => sortMoments(timestampToMoment(a.last_mes), timestampToMoment(b.last_mes)));
        const newChatName = chats.length && typeof chats[0] === 'object' ? chats[0].file_name.replace('.jsonl', '') : `${character.name} - ${humanizedDateTime()}`;
        await updateRemoteChatName(characterId, newChatName);
    }

    await eventSource.emit(event_types.CHAT_DELETED, fileName);
}

export async function replaceCurrentChat() {
    await clearChat({ clearData: true });

    const chatsResponse = await fetch('/api/characters/chats', {
        method: 'POST',
        headers: getRequestHeaders(),
        body: JSON.stringify({ avatar_url: characters[this_chid].avatar }),
    });

    if (chatsResponse.ok) {
        const chats = Object.values(await chatsResponse.json());
        chats.sort((a, b) => sortMoments(timestampToMoment(a.last_mes), timestampToMoment(b.last_mes)));

        if (chats.length && typeof chats[0] === 'object') {
            // pick existing chat
            characters[this_chid].chat = chats[0].file_name.replace('.jsonl', '');
            $('#selected_chat_pole').val(characters[this_chid].chat);
            saveCharacterDebounced();
            await getChat();
        } else {
            // start new chat
            characters[this_chid].chat = `${name2} - ${humanizedDateTime()}`;
            $('#selected_chat_pole').val(characters[this_chid].chat);
            saveCharacterDebounced();
            await getChat();
        }
    }
}

export async function showMoreMessages(messagesToLoad = null) {
    const firstDisplayedMesId = chatElement.children('.mes').first().attr('mesid');
    let messageId = Number(firstDisplayedMesId);
    let count = messagesToLoad || power_user.chat_truncation || Number.MAX_SAFE_INTEGER;

    // If there are no messages displayed, or the message somehow has no mesid, we default to one higher than last message id,
    // so the first "new" message being shown will be the last available message
    if (isNaN(messageId)) {
        messageId = getLastMessageId() + 1;
    }

    console.debug('Inserting messages before', messageId, 'count', count, 'chat length', chat.length);
    const prevHeight = chatElement.prop('scrollHeight');
    const showMoreButton = $('#show_more_messages');
    const isButtonInView = isElementInViewport(showMoreButton[0]);

    const firstId = clamp(messageId - count, 0, Infinity);
    const messageElements = [];
    chat.slice(firstId, messageId).forEach((message, id) => {
        messageElements.push(updateMessageElement(message, { messageId: firstId + id }));
    });
    // This could be faster: https://developer.mozilla.org/en-US/docs/Web/API/Element/insertAdjacentElement
    // Fallback to chatElement if the button isn't where it's expected to be.
    if (showMoreButton[0]) {
        showMoreButton.after(messageElements);
    } else {
        chatElement.prepend(messageElements);
    }

    refreshSwipeButtons();

    if (firstId === 0) {
        showMoreButton.remove();
    }

    if (isButtonInView) {
        const newHeight = chatElement.prop('scrollHeight');
        chatElement.scrollTop(newHeight - prevHeight);
    }

    applyStylePins();
    await eventSource.emit(event_types.MORE_MESSAGES_LOADED);
}

export async function printMessages() {
    if (restoreWorkspaceRenderedChat()) return;

    let startIndex = 0;
    let count = power_user.chat_truncation || Number.MAX_SAFE_INTEGER;

    if (chat.length > count) {
        startIndex = chat.length - count;
        chatElement.append('<div id="show_more_messages">Show more messages</div>');
    }

    await redisplayChat({ startIndex, fade: false });

    scrollChatToBottom({ waitForFrame: true });
    delay(debounce_timeout.short).then(() => scrollOnMediaLoad());
}

/**
 * Visually updates all chat messages including and after index by removing them, then adding them.
 * @param {object} [options] Options
 * @param {ChatMessage[]} [options.targetChat=chat] All messages in chat before startIndex will remain unchanged.
 * @param {Number} [options.startIndex=0] Everything including and after startIndex will be replaced.
 * @param {Boolean} [options.fade=true] When false, the swipe chevrons will not fade in.
 */
export async function redisplayChat({ targetChat = chat, startIndex = 0, fade = true } = {}) {
    const messageElements = chatElement.find('.mes');
    messageElements.removeClass('last_mes');

    //Remove messages after index.
    messageElements.filter(`.mes[mesid="${startIndex}"]`).nextAll('.mes').addBack().remove();

    const t1 = performance.now();

    const messages = targetChat.slice(startIndex);

    if (messages.length > 0) {
        const newMessageElements = messages.map((message, offset) => {
            const i = startIndex + offset;
            const messageElement = updateMessageElement(message, { messageId: i });

            return messageElement[0];
        });

        //The last_mes has been removed, add it to the new last message.
        newMessageElements.at(-1).classList.add('last_mes');

        //Append to chat in one DOM update.
        chatElement.append(newMessageElements);

        applyCharacterTagsToMessageDivs({ mesIds: lodash.range(startIndex, targetChat.length, 1) });
    }

    refreshSwipeButtons(false, fade);
    applyStylePins();
    updateEditArrowClasses();

    console.info(`Rendered ${targetChat.length - startIndex} messages in ${((performance.now() - t1) / 1000).toFixed(3)} seconds.`);
}

export function scrollOnMediaLoad() {
    const started = Date.now();
    const media = chatElement.find('.mes_block img, .mes_block video, .mes_block audio').toArray();
    let mediaLoaded = 0;

    for (const currentElement of media) {
        if (currentElement instanceof HTMLImageElement) {
            if (currentElement.complete) {
                incrementAndCheck();
            } else {
                currentElement.addEventListener('load', incrementAndCheck);
                currentElement.addEventListener('error', incrementAndCheck);
            }
        }
        if (currentElement instanceof HTMLMediaElement) {
            if (currentElement.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
                incrementAndCheck();
            } else {
                currentElement.addEventListener('loadeddata', incrementAndCheck);
                currentElement.addEventListener('error', incrementAndCheck);
            }
        }
    }

    function incrementAndCheck() {
        const MAX_DELAY = 1000; // 1 second
        if ((Date.now() - started) > MAX_DELAY) {
            return;
        }
        mediaLoaded++;
        if (mediaLoaded === media.length) {
            scrollChatToBottom({ waitForFrame: true });
        }
    }
}

/**
 * Cancels the debounced chat save if it is currently pending.
 */
export function cancelDebouncedChatSave() {
    if (chatSaveTimeout) {
        console.debug('Debounced chat save cancelled');
        clearTimeout(chatSaveTimeout);
        chatSaveTimeout = null;
    }
}

/**
 * Visually removes all chat message elements.
 * @param {object} [options] Options
 * @param {boolean} [options.clearData=false] Optionally clear the chat array's contents.
 */
export async function clearChat({ clearData = false } = {}) {
    cancelDebouncedChatSave();
    cancelDebouncedMetadataSave();
    closeMessageEditor();
    extension_prompts = {};
    if (is_delete_mode) {
        $('#dialogue_del_mes_cancel').trigger('click');
    }
    //This will also remove non '.mes' elements, e.g. '<div id="show_more_messages">Show more messages</div>'.
    chatElement.children().remove();
    if ($('.zoomed_avatar[forChar]').length) {
        console.debug('saw avatars to remove');
        $('.zoomed_avatar[forChar]').remove();
    } else { console.debug('saw no avatars'); }

    await saveItemizedPrompts(getCurrentChatId());
    unloadItemizedPrompts();

    if (clearData) chat.length = 0;
}

export async function deleteLastMessage() {
    deleteItemizedPromptForMessage(chat.length - 1);
    chat.length = chat.length - 1;
    chatElement.children('.mes').last().remove();
    await eventSource.emit(event_types.MESSAGE_DELETED, chat.length);
}

function getMessageDeletionStartId(id, deleteToolCalls = true) {
    const message = chat[id];
    if (!deleteToolCalls || message?.is_user || message?.is_system) {
        return id;
    }

    let startId = id;
    while (startId > 0) {
        const previousMessage = chat[startId - 1];
        if (!previousMessage?.is_system || !Array.isArray(previousMessage.extra?.tool_invocations)) {
            break;
        }
        startId--;
    }

    return startId;
}

/**
 * Deletes a message from the chat by its ID, optionally asking for confirmation.
 * @param {number} id The ID of the message to delete.
 * @param {number} [swipeDeletionIndex] Deletes the swipe with that index.
 * @param {boolean} [askConfirmation=false] Whether to ask for confirmation before deleting.
 * @param {boolean} [deleteToolCalls=true] Whether to delete preceding tool-call messages.
 */
export async function deleteMessage(id, swipeDeletionIndex = undefined, askConfirmation = false, deleteToolCalls = true) {
    const canDeleteSwipe = swipeDeletionIndex !== undefined && swipeDeletionIndex !== null;
    if (canDeleteSwipe) {
        if (swipeDeletionIndex < 0) {
            throw new Error('Swipe index cannot be negative');
        }
        if (!Array.isArray(chat[id].swipes)) {
            throw new Error('Message has no swipes to delete');
        }
        if (chat[id].swipes.length <= swipeDeletionIndex) {
            throw new Error('Swipe index out of bounds');
        }
    }

    const minId = getFirstDisplayedMessageId();
    const messageElement = chatElement.find(`.mes[mesid="${id}"]`);
    if (messageElement.length === 0) {
        return;
    }

    let deleteOnlySwipe = canDeleteSwipe;
    if (askConfirmation) {
        const result = await callGenericPopup(t`Are you sure you want to delete this message?`, POPUP_TYPE.CONFIRM, null, {
            okButton: canDeleteSwipe ? t`Delete Swipe` : t`Delete Message`,
            cancelButton: 'Cancel',
            customButtons: canDeleteSwipe ? [t`Delete Message`] : null,
        });
        if (!result) {
            return;
        }
        deleteOnlySwipe = canDeleteSwipe && result === POPUP_RESULT.AFFIRMATIVE; // Default button, not the custom one
    }

    if (deleteOnlySwipe) {
        await deleteSwipe(swipeDeletionIndex, id);
        return;
    }

    const firstMessageId = getMessageDeletionStartId(id, deleteToolCalls);
    const messageIds = Array.from({ length: id - firstMessageId + 1 }, (_, index) => id - index);

    // Delete from the end so earlier indices remain stable.
    for (const messageId of messageIds) {
        chat.splice(messageId, 1);
        chatElement.find(`.mes[mesid="${messageId}"]`).remove();
        deleteItemizedPromptForMessage(messageId);
    }

    chat_metadata.tainted = true;

    const startIndex = firstMessageId <= minId ? firstMessageId : null;
    updateViewMessageIds(startIndex);
    saveChatDebounced();

    if (this_edit_mes_id === id) {
        this_edit_mes_id = undefined;
    }

    refreshSwipeButtons();

    await eventSource.emit(event_types.MESSAGE_DELETED, chat.length);
}

export const reloadChatMutex = new SimpleMutex(reloadCurrentChatUnsafe);
export const reloadCurrentChat = reloadChatMutex.update.bind(reloadChatMutex);

/**
 * Reloads the current chat unsafely, without mutex protection.
 * Use `reloadCurrentChat` instead to ensure thread safety.
 * @returns {Promise<void>} A promise that resolves when the chat is reloaded.
 */
export async function reloadCurrentChatUnsafe() {
    preserveNeutralChat();
    // Persist pending edits first: clearChat cancels the debounced save.
    await flushPendingChatSave();
    await chatSaveQueue;
    // The workspace snapshot only holds the chat as it was when the tab was
    // entered. A reload must read the server copy, not rewind to that snapshot.
    deleteWorkspaceChatSnapshot(getWorkspaceChatIdentity());
    await clearChat({ clearData: true });

    if (selected_group) {
        await getGroupChat(selected_group, true);
    } else if (this_chid !== undefined) {
        await getChat();
    } else {
        resetChatState();
        restoreNeutralChat();
        await getCharacters();
        await printMessages();
        await eventSource.emit(event_types.CHAT_CHANGED, getCurrentChatId());
    }

    refreshSwipeButtons();
}

/**
 * Send the message currently typed into the chat box.
 */
export async function sendTextareaMessage() {
    const workspaceSessionId = isChatWorkspaceChild() ? getChatWorkspaceSessionId() : null;
    // don't proceed during swipeGenerate()
    if (swipeState == SWIPE_STATE.EDITING) {
        toastr.warning(t`Confirm the edit to start a generation.`, t`You cannot send a message during a swipe-edit.`);
        return;
    }
    if (swipeState !== SWIPE_STATE.NONE) return; // don't proceed if mid-swipe.
    if (is_send_press) return;
    if (isExecutingCommandsFromChatInput) return;
    if (workspaceSessionId && workspaceComposerGenerationPendingSessions.has(workspaceSessionId)) return;

    if (workspaceSessionId) {
        // The chat can become visible before its independent CHAT_CHANGED
        // observers finish. Prompt construction must not race those observers
        // (persona, tools, regex, notes, and similar per-chat state).
        workspaceComposerGenerationPendingSessions.add(workspaceSessionId);
        try {
            await pendingWorkspaceChatEvents;
        } catch (error) {
            console.warn('Could not finish preparing the workspace chat before generation', error);
        }
        // Re-check locks after the readiness wait. Another command or
        // generation may have started while the click was queued.
        if (is_send_press || isExecutingCommandsFromChatInput || swipeState !== SWIPE_STATE.NONE) {
            workspaceComposerGenerationPendingSessions.delete(workspaceSessionId);
            return;
        }
    }

    try {
        hideSwipeButtons(); //Swipe buttons must be hidden now, otherwise concurrent generations are possible.

        let generateType = 'normal';
        // "Continue on send" is activated when the user hits "send" (or presses enter) on an empty chat box, and the last
        // message was sent from a character (not the user or the system).
        const textareaText = String($('#send_textarea').val());
        const lastMessage = chat[chat.length - 1];
        if (power_user.continue_on_send &&
            !hasPendingFileAttachment() &&
            !textareaText &&
            !selected_group &&
            chat.length &&
            !lastMessage.is_user &&
            !lastMessage.is_system
        ) {
            generateType = 'continue';
        }

        if (textareaText && !selected_group && this_chid === undefined && name2 !== neutralCharacterName) {
            await newAssistantChat({ temporary: false });
        }

        return await Generate(generateType);
    } finally {
        if (workspaceSessionId) workspaceComposerGenerationPendingSessions.delete(workspaceSessionId);
        showSwipeButtons({ updateCounters: isChatWorkspaceChild(), fade: !isChatWorkspaceChild() });
    }
}

/**
 * Formats raw message text into an HTML string ready for DOM insertion.
 *
 * The pipeline is, in order:
 *   1. Prompt-bias stripping (message 0 only)
 *   2. Comment / hidden-message normalisation
 *   3. `beforeRegex` extension hooks (see {@link MessageFormatter})
 *   4. Custom regex rules (`getRegexedString`)
 *   5. `afterRegex` extension hooks
 *   6. Markdown auto-fix (`fixMarkdown`)
 *   7. HTML tag encoding (`encode_tags`)
 *   8. Showdown Markdown → HTML conversion
 *   9. `afterMarkdown` extension hooks
 *  10. Name-prefix stripping (`allow_name2_display`)
 *  11. DOMPurify sanitization
 *
 * All extension hooks run **before** DOMPurify (steps 3, 5, 9) so their
 * output is always sanitised.
 *
 * @param {string} mes - Raw message text.
 * @param {string} ch_name - Character name associated with the message.
 * @param {boolean} isSystem - Whether the message is a system message.
 * @param {boolean} isUser - Whether the message was sent by the user.
 * @param {number} messageId - Index of the message in the chat array, or -1
 *   for transient messages (e.g. streaming previews).
 * @param {Partial<DOMPurify.Config>} [sanitizerOverrides] - DOMPurify option
 *   overrides. Merged on top of the default config.
 * @param {boolean} [isReasoning=false] - Whether the message is reasoning/thinking
 *   output (affects regex placement and some display rules).
 * @returns {string} Sanitized HTML string ready to assign to `innerHTML`.
 */
export function messageFormatting(mes, ch_name, isSystem, isUser, messageId, sanitizerOverrides = {}, isReasoning = false) {
    if (!mes) {
        return '';
    }

    if (Number(messageId) === 0 && !isSystem && !isUser && !isReasoning) {
        const mesBeforeReplace = mes;
        const chatMessage = chat[messageId];
        mes = substituteParams(mes, undefined, ch_name);
        if (chatMessage && chatMessage.mes === mesBeforeReplace && chatMessage.extra?.display_text !== mesBeforeReplace) {
            chatMessage.mes = mes;
        }
    }

    mesForShowdownParse = mes;

    // Force isSystem = false on comment messages so they get formatted properly
    if (ch_name === COMMENT_NAME_DEFAULT && isSystem && !isUser) {
        isSystem = false;
    }

    // Let hidden messages have markdown
    if (isSystem && ch_name !== systemUserName) {
        isSystem = false;
    }

    // Prompt bias replacement should be applied on the raw message
    const replacedPromptBias = power_user.user_prompt_bias && substituteParams(power_user.user_prompt_bias);
    if (!power_user.show_user_prompt_bias && ch_name && !isUser && !isSystem && replacedPromptBias && mes.startsWith(replacedPromptBias)) {
        mes = mes.slice(replacedPromptBias.length);
    }

    if (!isSystem) {
        function getRegexPlacement() {
            try {
                if (isReasoning) {
                    return regex_placement.REASONING;
                }
                if (isUser) {
                    return regex_placement.USER_INPUT;
                } else if (chat[messageId]?.extra?.type === 'narrator') {
                    return regex_placement.SLASH_COMMAND;
                } else {
                    return regex_placement.AI_OUTPUT;
                }
            } catch {
                return regex_placement.AI_OUTPUT;
            }
        }

        const regexPlacement = getRegexPlacement();
        const usableMessages = chat.map((x, index) => ({ message: x, index: index })).filter(x => !x.message.is_system);
        const indexOf = usableMessages.findIndex(x => x.index === Number(messageId));
        const depth = messageId >= 0 && indexOf !== -1 ? (usableMessages.length - indexOf - 1) : undefined;

        mes = MessageFormatter.runStage(MessageFormatter.stage.BEFORE_REGEX, mes,
            { ch_name, isSystem, isUser, messageId, isReasoning },
        );

        // Always override the character name
        mes = getRegexedString(mes, regexPlacement, {
            characterOverride: ch_name,
            isMarkdown: true,
            depth: depth,
        });

        mes = MessageFormatter.runStage(MessageFormatter.stage.AFTER_REGEX, mes,
            { ch_name, isSystem, isUser, messageId, isReasoning },
        );
    }

    if (power_user.auto_fix_generated_markdown) {
        mes = fixMarkdown(mes, true);
    }

    if (!isSystem && power_user.encode_tags) {
        mes = canUseNegativeLookbehind()
            ? mes.replaceAll('<', '&lt;').replace(new RegExp('(?<!^|\\n\\s*)>', 'g'), '&gt;')
            : mes.replaceAll('<', '&lt;').replaceAll('>', '&gt;');
    }

    // Make sure reasoning strings are always shown, even if they include "<" or ">"
    [power_user.reasoning.prefix, power_user.reasoning.suffix].forEach((reasoningString) => {
        if (!reasoningString || !reasoningString.trim().length) {
            return;
        }
        // Only replace the first occurrence of the reasoning string
        if (mes.includes(reasoningString)) {
            mes = mes.replace(reasoningString, escapeHtml(reasoningString));
        }
    });

    if (!isSystem) {
        // Save double quotes in tags as a special character to prevent them from being encoded
        if (!power_user.encode_tags) {
            mes = mes.replace(/<([^>]+)>/g, function (_, contents) {
                return '<' + contents.replace(/"/g, '\ufffe') + '>';
            });
        }

        mes = mes.replace(
            /<style>[\s\S]*?<\/style>|```[\s\S]*?```|~~~[\s\S]*?~~~|``[\s\S]*?``|`[\s\S]*?`|(".*?")|(\u201C.*?\u201D)|(\u00AB.*?\u00BB)|(\u300C.*?\u300D)|(\u300E.*?\u300F)|(\uFF02.*?\uFF02)/gim,
            function (match, p1, p2, p3, p4, p5, p6) {
                if (p1) {
                    // English double quotes
                    return `<q>"${p1.slice(1, -1)}"</q>`;
                } else if (p2) {
                    // Curly double quotes “ ”
                    return `<q>“${p2.slice(1, -1)}”</q>`;
                } else if (p3) {
                    // Guillemets « »
                    return `<q>«${p3.slice(1, -1)}»</q>`;
                } else if (p4) {
                    // Corner brackets 「 」
                    return `<q>「${p4.slice(1, -1)}」</q>`;
                } else if (p5) {
                    // White corner brackets 『 』
                    return `<q>『${p5.slice(1, -1)}』</q>`;
                } else if (p6) {
                    // Fullwidth quotes ＂ ＂
                    return `<q>＂${p6.slice(1, -1)}＂</q>`;
                } else {
                    // Return the original match if no quotes are found
                    return match;
                }
            },
        );

        // Restore double quotes in tags
        if (!power_user.encode_tags) {
            mes = mes.replace(/\ufffe/g, '"');
        }

        mes = mes.replaceAll('\\begin{align*}', '$$');
        mes = mes.replaceAll('\\end{align*}', '$$');
        mes = converter.makeHtml(mes);

        mes = mes.replace(/<code(.*)>[\s\S]*?<\/code>/g, function (match) {
            // Firefox creates extra newlines from <br>s in code blocks, so we replace them before converting newlines to <br>s.
            return match.replace(/\n/gm, '\u0000');
        });
        mes = mes.replace(/\u0000/g, '\n'); // Restore converted newlines
        mes = mes.trim();

        mes = mes.replace(/<code(.*)>[\s\S]*?<\/code>/g, function (match) {
            return match.replace(/&amp;/g, '&');
        });

        mes = MessageFormatter.runStage(MessageFormatter.stage.AFTER_MARKDOWN, mes,
            { ch_name, isSystem, isUser, messageId, isReasoning },
        );
    }

    if (!power_user.allow_name2_display && ch_name && !isUser && !isSystem) {
        mes = mes.replace(new RegExp(`(^|\n)${escapeRegex(ch_name)}:`, 'g'), '$1');
    }

    /** @type {DOMPurify.Config} */
    const config = {
        RETURN_DOM: false,
        RETURN_DOM_FRAGMENT: false,
        RETURN_TRUSTED_TYPE: false,
        MESSAGE_SANITIZE: true,
        ADD_TAGS: ['custom-style'],
        ...sanitizerOverrides,
    };
    mes = encodeStyleTags(mes);
    mes = DOMPurify.sanitize(mes, config);
    mes = decodeStyleTags(mes, { prefix: '.mes_text ' });

    return mes;
}

/**
 * Creates an Image element for the given API/model icon.
 * The image references the matching SVG file from `/img/` and includes a tooltip with API and model info.
 * The caller is responsible for appending the image to the DOM and optionally calling `SVGInject` on it.
 *
 * @param {string} apiName - API identifier matching an SVG file in /img/ (e.g. 'openai', 'openrouter', 'claude')
 * @param {string} [modelName=''] - Model name shown in the tooltip
 * @returns {HTMLImageElement} The image element (not yet in the DOM)
 */
export function createModelIcon(apiName, modelName = '') {
    const image = new Image();
    image.classList.add('icon-svg');
    image.src = `/img/${apiName}.svg`;
    image.title = modelName ? `${apiName} - ${modelName}` : apiName;
    return image;
}

/**
 * Inserts or replaces an SVG icon adjacent to the provided message's timestamp.
 *
 * @param {JQuery<HTMLElement>} mes - The message element containing the timestamp where the icon should be inserted or replaced.
 * @param {ChatMessageExtra} extra - Contains the API and model details.
 */
function insertSVGIcon(mes, extra) {
    const apiName = extra?.api || '';

    if (!apiName) {
        return;
    }

    const insertOrReplaceSVG = (image, className, targetSelector, insertBefore) => {
        image.onload = async function () {
            let existingSVG = insertBefore ? mes.find(targetSelector).prev(`.${className}`) : mes.find(targetSelector).next(`.${className}`);
            if (existingSVG.length) {
                existingSVG.replaceWith(image);
            } else {
                if (insertBefore) mes.find(targetSelector).before(image);
                else mes.find(targetSelector).after(image);
            }
            await SVGInject(image);
        };
    };

    const insertIcon = (className, targetSelector, insertBefore) => {
        const image = createModelIcon(apiName, extra?.model);
        image.classList.add(className);
        insertOrReplaceSVG(image, className, targetSelector, insertBefore);
    };

    insertIcon('timestamp-icon', '.timestamp');
    insertIcon('thinking-icon', '.mes_reasoning_header_title', true);
}

/**
 * Re-renders a message block with updated content.
 * @param {number} messageId Message ID
 * @param {object} message Message object
 * @param {object} [options={}] Optional arguments
 * @param {boolean} [options.rerenderMessage=true] Whether to re-render the message content (inside <c>.mes_text</c>)
 */
export function updateMessageBlock(messageId, message, { rerenderMessage = true } = {}) {
    hydrateToolResultMedia(message);
    ensureMessageMediaIsArray(message);
    const messageElement = chatElement.find(`[mesid="${messageId}"]`);
    messageElement.toggleClass('xml-tool-exchange-message', isXmlToolExchangeMessage(message));
    if (rerenderMessage) {
        if (message.extra?.is_tool_call) {
            messageElement.find('.mes_text').html(getToolCallMessageHtml(message, messageId));
        } else if (message.extra?.is_tool_result) {
            renderToolResultText(messageElement.find('.mes_text'), message, messageId, message.mes);
        } else {
            const text = message?.extra?.display_text ?? message.mes;
            messageElement.find('.mes_text').html(messageFormatting(text, message.name, message.is_system, message.is_user, messageId, {}, false));
        }
    }

    if (message.extra?.is_tool_call) {
        messageElement.addClass('tool-call-message');
    } else {
        messageElement.removeClass('tool-call-message');
    }

    if (message.extra?.is_tool_result) {
        messageElement.addClass('tool-result-message');
    } else {
        messageElement.removeClass('tool-result-message');
    }

    updateReasoningUI(messageElement);
    updateNarrativeSeedUI(messageElement, message);

    addCopyToCodeBlocks(messageElement);
    appendMediaToMessage(message, messageElement);
}

/**
 * Safely parses tool-call arguments into an object.
 * @param {any} args
 * @returns {Record<string, any>}
 */
function parseToolCallArguments(args) {
    if (args && typeof args === 'object' && !Array.isArray(args)) {
        return args;
    }

    if (typeof args === 'string') {
        try {
            const parsed = JSON.parse(args);
            return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
        } catch {
            return {};
        }
    }

    return {};
}

function isToolDisplayPlainObject(value) {
    return value && typeof value === 'object' && !Array.isArray(value);
}

function formatToolDisplayValue(value) {
    if (typeof value === 'boolean') {
        return value ? 'true' : 'false';
    }

    if (value === null || value === undefined) {
        return '';
    }

    if (typeof value === 'string' || typeof value === 'number') {
        return String(value);
    }

    return JSON.stringify(value, null, 2);
}

function isToolDisplayMetadataKey(key) {
    const normalized = String(key ?? '').trim().toLowerCase();
    return normalized === 'continue'
        || normalized === 'cwd'
        || normalized === 'workspace'
        || normalized === 'character'
        || normalized === 'filename'
        || normalized === 'url'
        || normalized === 'uri'
        || normalized.includes('filepath')
        || normalized.includes('filepaths')
        || normalized.includes('path');
}

function labelToolDisplayKey(key, labelMap = {}) {
    const rawKey = String(key ?? '');
    return String(labelMap[rawKey] || rawKey);
}

function splitToolDisplayObject(value, { labelMap = {}, path = [] } = {}) {
    if (Array.isArray(value)) {
        const metadata = [];
        const payload = [];

        value.forEach((item, index) => {
            const split = splitToolDisplayObject(item, { labelMap: {}, path: [...path, String(index)] });
            metadata.push(...split.metadata);
            if (split.hasPayload) {
                payload.push(split.payload);
            }
        });

        return {
            metadata,
            payload,
            hasPayload: payload.length > 0,
        };
    }

    if (!isToolDisplayPlainObject(value)) {
        return {
            metadata: [],
            payload: value,
            hasPayload: value !== undefined && value !== null && value !== '',
        };
    }

    const metadata = [];
    const payload = {};

    for (const [key, entryValue] of Object.entries(value)) {
        const displayKey = labelToolDisplayKey(key, path.length === 0 ? labelMap : {});
        const displayPath = [...path, displayKey].join('.');

        if (isToolDisplayMetadataKey(key)) {
            metadata.push({
                label: displayPath,
                value: formatToolDisplayValue(entryValue),
            });
            continue;
        }

        const split = splitToolDisplayObject(entryValue, { labelMap: {}, path: [...path, displayKey] });
        metadata.push(...split.metadata);
        if (split.hasPayload) {
            payload[displayKey] = split.payload;
        }
    }

    return {
        metadata,
        payload,
        hasPayload: Object.keys(payload).length > 0,
    };
}

function renderToolMetadataRowsHtml(entries) {
    const rows = entries
        .filter(entry => String(entry?.value ?? '').trim())
        .map(entry => `
            <div class="tool-display-metadata-row">
                <span class="tool-display-metadata-label">${escapeHtml(entry.label)}</span>
                <span class="tool-display-metadata-value${entry?.dangerTrue ? ' tool-display-metadata-value--danger-true' : ''}">${escapeHtml(entry.value)}</span>
            </div>
        `)
        .join('');

    return rows ? `<div class="tool-display-metadata">${rows}</div>` : '';
}

function renderToolPayloadBlockHtml(label, payload, language = 'json') {
    if (payload === undefined || payload === null || payload === '') {
        return '';
    }

    const text = typeof payload === 'string' ? payload : JSON.stringify(payload, null, 2);
    if (language === 'html') {
        return `
            <div class="tool-display-payload">
                <div class="tool-display-payload-label">${DOMPurify.sanitize(label)}</div>
                <div class="tool-display-payload-body">${DOMPurify.sanitize(text)}</div>
            </div>
        `;
    }

    if (language === 'markdown') {
        return `
            <div class="tool-display-payload">
                <div class="tool-display-payload-label">${DOMPurify.sanitize(label)}</div>
                <div class="tool-display-payload-body">${messageFormatting(text, '', false, false, -1, {}, false)}</div>
            </div>
        `;
    }

    const languageClass = language ? ` class="language-${DOMPurify.sanitize(language)}"` : '';
    return `
        <div class="tool-display-payload">
            <div class="tool-display-payload-label">${DOMPurify.sanitize(label)}</div>
            <pre><code${languageClass}>${escapeHtml(text)}</code></pre>
        </div>
    `;
}

const BUILTIN_TOOL_PAYLOAD_KEYS = new Set([
    'content',
    'text',
    'prompt',
    'query',
    'command',
    'code',
    'questions',
    'message',
    'messages',
    'body',
    'script',
    'html',
    'markdown',
    'input',
]);

const BUILTIN_TOOL_CODE_FIELDS = new Set([
    'content',
    'text',
    'prompt',
    'negative_prompt',
    'code',
    'command',
    'script',
]);

const BUILTIN_TOOL_INLINE_ONLY_TOOLS = new Set([
    'browser_open',
    'browser_search',
    'browser_tabs',
    'browser_close',
    'browser_go_back',
    'browser_click',
    'browser_pixel_click',
    'browser_hover',
    'browser_type',
    'browser_key',
    'browser_wait',
    'browser_download',
    'browser_screenshot',
    'dom_fetch',
]);

const BUILTIN_TOOL_INLINE_KEYS = new Set([
    'continue',
    'cwd',
    'workspace',
    'character',
    'filename',
    'url',
    'uri',
    'session_id',
    'tab_index',
    'new_tab',
    'engine',
    'path',
    'filepath',
    'filepaths',
    'overwrite',
    'append',
    'timeout_ms',
    'width',
    'height',
    'steps',
    'cfg_scale',
    'sampler_name',
    'model',
    'action',
    'selector',
    'x',
    'y',
    'button',
    'key',
    'keys',
    'wait_ms',
    'delay',
]);

function isBuiltinToolPayloadKey(key) {
    return BUILTIN_TOOL_PAYLOAD_KEYS.has(String(key ?? '').trim().toLowerCase());
}

function isBuiltinToolInlineKey(key) {
    return BUILTIN_TOOL_INLINE_KEYS.has(String(key ?? '').trim().toLowerCase());
}

function indentBuiltinToolLines(text, indentLevel = 1) {
    const indent = '  '.repeat(Math.max(0, indentLevel));
    return String(text ?? '')
        .split('\n')
        .map(line => `${indent}${line}`)
        .join('\n');
}

function formatBuiltinToolArrayItem(item, indentLevel = 0) {
    const prefix = `${'  '.repeat(Math.max(0, indentLevel))}- `;

    if (item === null || item === undefined || item === '') {
        return `${prefix}`.trimEnd();
    }

    if (typeof item === 'string' || typeof item === 'number' || typeof item === 'boolean') {
        return `${prefix}${String(item)}`;
    }

    const itemText = formatBuiltinToolObjectValue(item, indentLevel + 1);
    if (!itemText) {
        return `${prefix}`.trimEnd();
    }

    const lines = String(itemText).split('\n');
    return [
        `${prefix}${lines[0]}`,
        ...lines.slice(1).map(line => `${'  '.repeat(Math.max(0, indentLevel) + 1)}${line}`),
    ].join('\n');
}

function formatBuiltinToolObjectValue(value, indentLevel = 0) {
    if (Array.isArray(value)) {
        return value
            .map(item => formatBuiltinToolArrayItem(item, indentLevel))
            .filter(Boolean)
            .join('\n');
    }

    if (isToolDisplayPlainObject(value)) {
        return Object.entries(value)
            .filter(([, childValue]) => childValue !== undefined && childValue !== null && String(childValue).trim() !== '')
            .map(([childKey, childValue]) => {
                if (Array.isArray(childValue)) {
                    return `${childKey}:\n${indentBuiltinToolLines(formatBuiltinToolObjectValue(childValue, indentLevel + 1))}`;
                }

                if (isToolDisplayPlainObject(childValue)) {
                    return `${childKey}:\n${indentBuiltinToolLines(formatBuiltinToolObjectValue(childValue, indentLevel + 1))}`;
                }

                return `${childKey}: ${formatToolDisplayValue(childValue)}`;
            })
            .join('\n');
    }

    return formatToolDisplayValue(value);
}

function formatBuiltinToolInlineValue(value) {
    if (Array.isArray(value)) {
        return value
            .map(item => {
                if (item === null || item === undefined) {
                    return '';
                }

                if (typeof item === 'string' || typeof item === 'number' || typeof item === 'boolean') {
                    return formatToolDisplayValue(item);
                }

                return formatBuiltinToolObjectValue(item);
            })
            .filter(Boolean)
            .join(', ');
    }

    if (isToolDisplayPlainObject(value)) {
        return formatBuiltinToolObjectValue(value);
    }

    return formatToolDisplayValue(value);
}

function formatAskUserPayloadHtml(questions) {
    const questionList = Array.isArray(questions) ? questions : [];
    const blocks = questionList.map((question) => {
        if (!isToolDisplayPlainObject(question)) {
            const text = formatBuiltinToolObjectValue(question).trim();
            return text ? `<div class="tool-display-metadata"><div class="tool-display-metadata-row"><span class="tool-display-metadata-value">${escapeHtml(text)}</span></div></div>` : '';
        }

        const prompt = String(question.prompt ?? '').trim();
        const context = String(question.context ?? '').trim();
        const options = Array.isArray(question.options)
            ? question.options.map(option => String(option ?? '').trim()).filter(Boolean)
            : [];
        const rows = [];

        if (prompt) {
            rows.push(`
                <div class="tool-display-metadata-row">
                    <span class="tool-display-metadata-label">prompt</span>
                    <span class="tool-display-metadata-value">${escapeHtml(prompt)}</span>
                </div>
            `);
        }

        if (context) {
            rows.push(`
                <div class="tool-display-metadata-row">
                    <span class="tool-display-metadata-label">context</span>
                    <span class="tool-display-metadata-value">${escapeHtml(context)}</span>
                </div>
            `);
        }

        if (options.length > 0) {
            rows.push(`
                <div class="tool-display-metadata-row">
                    <span class="tool-display-metadata-label">options</span>
                    <span class="tool-display-metadata-value"><ul style="margin: 0; padding-left: 18px;">${options.map(option => `<li>${escapeHtml(option)}</li>`).join('')}</ul></span>
                </div>
            `);
        }

        return rows.length ? `<div class="tool-display-metadata">${rows.join('')}</div>` : '';
    }).filter(Boolean);

    return blocks.join('');
}

function splitBuiltinToolDisplayObject(toolName, value, { labelMap = {} } = {}) {
    if (toolName === 'ask_user') {
        const metadata = [];
        const payload = [];
        const objectValue = isToolDisplayPlainObject(value) ? value : {};
        if (Object.hasOwn(objectValue, 'continue')) {
            metadata.push({
                label: labelToolDisplayKey('continue', labelMap),
                value: formatToolDisplayValue(objectValue.continue),
            });
        }

        if (Object.hasOwn(objectValue, 'questions')) {
            payload.push({
                label: 'questions',
                key: 'questions',
                value: objectValue.questions,
            });
        }

        return {
            metadata,
            payload,
            hasPayload: payload.length > 0,
        };
    }

    if (BUILTIN_TOOL_INLINE_ONLY_TOOLS.has(toolName)) {
        const metadata = [];
        const objectValue = isToolDisplayPlainObject(value) ? value : {};
        for (const [key, entryValue] of Object.entries(objectValue)) {
            const serializedValue = formatBuiltinToolInlineValue(entryValue);
            if (!serializedValue) {
                continue;
            }

            metadata.push({
                label: labelToolDisplayKey(key, labelMap),
                value: serializedValue,
                dangerTrue: String(key ?? '').trim().toLowerCase() === 'continue' && entryValue === false,
            });
        }
        return {
            metadata,
            payload: [],
            hasPayload: false,
        };
    }

    const metadata = [];
    const payload = [];
    const objectValue = isToolDisplayPlainObject(value) ? value : {};

    for (const [key, entryValue] of Object.entries(objectValue)) {
        const normalizedKey = String(key ?? '').trim().toLowerCase();
        const displayKey = labelToolDisplayKey(key, labelMap);
        const serializedValue = formatToolDisplayValue(entryValue);
        if (!serializedValue) {
            continue;
        }

        const shouldPayload = isBuiltinToolPayloadKey(normalizedKey)
            || Array.isArray(entryValue)
            || isToolDisplayPlainObject(entryValue)
            || (typeof entryValue === 'string' && (entryValue.includes('\n') || entryValue.length > 96))
            || (!isBuiltinToolInlineKey(normalizedKey) && typeof entryValue === 'string' && entryValue.length > 48);

        if (shouldPayload) {
            payload.push({
                label: displayKey,
                key,
                value: entryValue,
            });
            continue;
        }

        metadata.push({
            label: displayKey,
            value: serializedValue,
            dangerTrue: normalizedKey === 'overwrite' && entryValue === true,
        });
    }

    if (toolName === 'ask_user' && objectValue.questions && !payload.some(entry => entry.key === 'questions')) {
        payload.push({
            label: 'Questions',
            key: 'questions',
            value: objectValue.questions,
        });
    }

    return {
        metadata,
        payload,
        hasPayload: payload.length > 0,
    };
}

function formatAskUserPayload(questions) {
    return formatAskUserPayloadHtml(questions);
}

function getBuiltinToolPayloadLanguage(toolName) {
    return toolName === 'ask_user' ? 'html' : 'markdown';
}

function formatBuiltinToolPayloadText(toolName, payloadEntries) {
    if (!Array.isArray(payloadEntries) || payloadEntries.length === 0) {
        return '';
    }

    if (toolName === 'ask_user') {
        const questionsEntry = payloadEntries.find(entry => entry.key === 'questions');
        if (questionsEntry) {
            return formatAskUserPayload(questionsEntry.value);
        }
    }

    if (payloadEntries.length === 1) {
        const [entry] = payloadEntries;
        if (typeof entry.value === 'string' && isBuiltinToolPayloadKey(entry.key)) {
            if (BUILTIN_TOOL_CODE_FIELDS.has(String(entry.key ?? '').trim().toLowerCase())) {
                const language = String(entry.key ?? '').trim().toLowerCase() === 'code' && toolName === 'execute_python'
                    ? 'python'
                    : String(entry.key ?? '').trim().toLowerCase() === 'command'
                        ? 'powershell'
                        : '';
                return language
                    ? `\`\`\`${language}\n${entry.value}\n\`\`\``
                    : `\`\`\`\n${entry.value}\n\`\`\``;
            }
            return entry.value;
        }
        if (Array.isArray(entry.value) || isToolDisplayPlainObject(entry.value)) {
            return formatBuiltinToolObjectValue(entry.value);
        }
    }

    return payloadEntries.map((entry) => {
        const value = entry.value;
        const label = entry.label;

        if (typeof value === 'string') {
            if (BUILTIN_TOOL_CODE_FIELDS.has(String(entry.key ?? '').trim().toLowerCase())) {
                const language = String(entry.key ?? '').trim().toLowerCase() === 'code' && toolName === 'execute_python'
                    ? 'python'
                    : String(entry.key ?? '').trim().toLowerCase() === 'command'
                        ? 'powershell'
                        : '';
                return language
                    ? `**${label}:**\n\`\`\`${language}\n${value}\n\`\`\``
                    : `**${label}:**\n\`\`\`\n${value}\n\`\`\``;
            }
            if (payloadEntries.length > 1 && isBuiltinToolPayloadKey(entry.key)) {
                return `${label}: ${value}`;
            }
            if (isBuiltinToolPayloadKey(entry.key)) {
                return value;
            }
            return `${label}: ${value}`;
        }

        if (Array.isArray(value)) {
            const text = formatBuiltinToolObjectValue(value);
            if (payloadEntries.length > 1 && isBuiltinToolPayloadKey(entry.key)) {
                return `${label}: ${text}`;
            }
            return isBuiltinToolPayloadKey(entry.key) ? text : `${label}: ${text}`;
        }

        if (isToolDisplayPlainObject(value)) {
            const text = formatBuiltinToolObjectValue(value);
            if (payloadEntries.length > 1 && isBuiltinToolPayloadKey(entry.key)) {
                return `${label}: ${text}`;
            }
            return isBuiltinToolPayloadKey(entry.key) ? text : `${label}: ${text}`;
        }

        return `${label}: ${formatBuiltinToolObjectValue(value)}`;
    }).filter(Boolean).join('\n\n');
}

function getBuiltinToolPayloadLabel(payloadEntries, fallbackLabel = 'Arguments') {
    if (Array.isArray(payloadEntries) && payloadEntries.length === 1) {
        return payloadEntries[0].label;
    }

    return fallbackLabel;
}

function formatNativeToolResultText(content) {
    return `<result>\n${String(content ?? '')}\n</result>`;
}

/**
 * Checks if the provided tool call targets the PowerShell executor.
 * @param {any} toolInfo
 * @returns {boolean}
 */
function isShellToolCall(toolInfo) {
    return toolInfo?.tool === 'execute_shell';
}

/**
 * Checks if the provided tool call targets the Python executor.
 * @param {any} toolInfo
 * @returns {boolean}
 */
function isPythonToolCall(toolInfo) {
    return toolInfo?.tool === 'execute_python';
}

/**
 * Gets the live command tool kind for a tool call.
 * @param {any} toolInfo
 * @returns {'shell'|'python'|null}
 */
function getLiveCommandToolKind(toolInfo) {
    if (isShellToolCall(toolInfo)) {
        return 'shell';
    }

    if (isPythonToolCall(toolInfo)) {
        return 'python';
    }

    return null;
}

/**
 * Builds a one-line PowerShell command preview.
 * @param {string} command
 * @returns {string}
 */
function getShellCommandDetailsHtml(command) {
    const commandLine = String(command ?? '');
    return `
        <div class="tool-shell-details">
            <div class="tool-shell-detail-row tool-shell-command-row">
                <pre class="tool-shell-command"><code>${escapeHtml(commandLine)}</code></pre>
            </div>
        </div>
    `;
}

/**
 * Formats a shell run status for display.
 * @param {string} status
 * @returns {string}
 */
function formatShellStatusLabel(status) {
    switch (status) {
        case 'running':
            return 'Running';
        case 'failed':
            return 'Failed';
        case 'stopped':
            return 'Stopped';
        case 'timed_out':
            return 'Timed out';
        default:
            return 'Completed';
    }
}

function getNativeToolSegments(message) {
    const storedSegments = Array.isArray(message?.extra?.native_tool_segments)
        ? message.extra.native_tool_segments
        : null;
    if (storedSegments && storedSegments.length > 0) {
        return storedSegments;
    }

    if (!message?.extra?.is_tool_call) {
        return [];
    }

    const segments = [];
    const prefixText = String(message.extra?.prefix_text ?? '');
    if (prefixText) {
        segments.push({ type: 'text', text: prefixText });
    }

    if (message.extra?.tool_call_info || message.extra?.tool_call_parse_error) {
        segments.push({
            type: 'tool',
            tool_call: message.extra.tool_call_info ?? null,
            parse_error: message.extra.tool_call_parse_error ?? null,
            raw_tool_block: message.extra.tool_call_parse_error?.raw_tool_block ?? null,
        });
    }

    return segments;
}

function getNativeToolExecutionState(message, segmentIndex) {
    const nativeState = message?.extra?.native_tool_execution?.[segmentIndex];
    if (nativeState && typeof nativeState.status === 'string') {
        return nativeState.status;
    }

    if (!Array.isArray(message?.extra?.native_tool_segments) && message?.extra?.tool_call_started) {
        return 'running';
    }

    return 'pending';
}

function isBrowserNativeToolName(toolName) {
    const name = String(toolName ?? '').trim();
    return name.startsWith('browser_') || name === 'dom_fetch' || name === 'execute_js';
}

function getBrowserStateFromToolResult(toolResult) {
    try {
        const parsed = typeof toolResult === 'string' ? JSON.parse(toolResult) : toolResult;
        if (!parsed || typeof parsed !== 'object' || !String(parsed.session_id ?? '').trim()) {
            return null;
        }

        const tabIndex = Number(parsed.tab_index);
        return {
            session_id: String(parsed.session_id),
            tab_index: Number.isInteger(tabIndex) ? tabIndex : 0,
            url: String(parsed.url ?? ''),
            title: String(parsed.title ?? ''),
        };
    } catch {
        return null;
    }
}

function buildToolExecuteButtonHtml(toolName, messageId, segmentIndex, status) {
    let label = 'Execute';
    let icon = 'fa-play';
    let className = 'tool-execute-button menu_button menu_button_icon';
    let disabled = '';

    if (status === 'running') {
        label = 'Executing...';
        icon = 'fa-spinner fa-spin';
        className += ' executing';
        disabled = ' disabled';
    } else if (status === 'done') {
        label = 'Execute';
        icon = 'fa-check';
        className += ' done';
    } else if (status === 'failed') {
        label = 'Failed';
        icon = 'fa-rotate-right';
        className += ' failed';
    }

    return `<div class="${className}" data-tool-name="${toolName}" data-message-id="${messageId}" data-segment-index="${segmentIndex}"${disabled} role="button" tabindex="0"><i class="fa-solid ${icon}"></i><span>${label}</span></div>`;
}

function buildToolContinueButtonHtml(toolName, messageId, segmentIndex, message) {
    if (!isBrowserNativeToolName(toolName) || toolName === 'browser_close') {
        return '';
    }

    const browserState = message?.extra?.native_tool_execution?.[segmentIndex]?.browser_state;
    if (!String(browserState?.session_id ?? '').trim()) {
        return '';
    }

    return `<div class="tool-continue-button menu_button menu_button_icon" data-tool-name="${toolName}" data-message-id="${messageId}" data-segment-index="${segmentIndex}" role="button" tabindex="0" title="Capture the browser's current state without executing this tool"><i class="fa-solid fa-forward"></i><span>Continue</span></div>`;
}

const WORKSPACE_LAST_CHAT_PROMPT_KEY = 'workspace_last_chat';
const WORKSPACE_LAST_CHAT_DEFAULT_MAX_CHARS = 8000;

function getWorkspaceLastChatMaxChars() {
    if (!power_user.workspace_last_chat || typeof power_user.workspace_last_chat !== 'object') {
        power_user.workspace_last_chat = {};
    }
    const maxChars = Number(power_user.workspace_last_chat.max_chars);
    power_user.workspace_last_chat.max_chars = Number.isFinite(maxChars) && maxChars >= 0
        ? Math.trunc(maxChars)
        : WORKSPACE_LAST_CHAT_DEFAULT_MAX_CHARS;
    return power_user.workspace_last_chat.max_chars;
}

function buildWorkspaceLastChatData(chatData = chat) {
    const header = { chat_metadata: { ...chat_metadata }, user_name: 'unused', character_name: 'unused' };
    return Array.isArray(chatData) && chatData[0]?.chat_metadata ? chatData : [header, ...(Array.isArray(chatData) ? chatData : [])];
}

/** Syncs the active chat into the workspace mirror. Errors are surfaced to callers so lifecycle code can warn. */
export async function syncWorkspaceLastChat(chatData = chat, workspace = getCurrentSandboxWorkspace()) {
    const request = await compressRequest({
        method: 'POST',
        headers: getRequestHeaders(),
        body: JSON.stringify({ workspace, chat: buildWorkspaceLastChatData(chatData) }),
    });
    const response = await fetch('/api/workspace-last-chat/sync', request);
    if (!response.ok) {
        throw new Error(`Workspace mirror sync failed: ${response.statusText}`);
    }
    return await response.json();
}

/** Captures a compact snapshot from the workspace mirror. */
export async function captureWorkspaceLastChat(workspace = getCurrentSandboxWorkspace()) {
    const response = await fetch('/api/workspace-last-chat/snapshot', {
        method: 'POST',
        headers: getRequestHeaders(),
        body: JSON.stringify({ workspace, max_chars: getWorkspaceLastChatMaxChars() }),
    });
    if (!response.ok) {
        throw new Error(`Workspace mirror snapshot failed: ${response.statusText}`);
    }
    return await response.json();
}

/** Flushes the active chat and freezes the previous workspace mirror for a new chat. */
export async function prepareWorkspaceLastChatForNewChat() {
    const workspace = getCurrentSandboxWorkspace();
    try {
        await workspaceMirrorWriter.flush();
    } catch (error) {
        console.warn('Could not flush the workspace last-chat mirror before creating a chat:', error);
    }
    await saveChatConditional();

    let snapshot = { snapshot: '', path: '', workspace };
    try {
        snapshot = await captureWorkspaceLastChat(workspace);
    } catch (error) {
        console.warn('Could not capture the previous workspace chat:', error);
        toastr.warning(t`Workspace last-chat snapshot could not be captured.`, t`Workspace last-chat mirror`);
    }

    return {
        sandbox_workspace: workspace,
        workspace_last_chat: {
            snapshot: String(snapshot.snapshot ?? ''),
            enabled: false,
            source_workspace: String(snapshot.workspace ?? workspace),
        },
    };
}

function applyWorkspaceLastChatPrompt() {
    const context = chat_metadata?.workspace_last_chat;
    const snapshot = context?.enabled === true ? String(context.snapshot ?? '').trim() : '';
    const value = snapshot ? `<last_chat>\n${snapshot}\n</last_chat>` : '';
    setExtensionPrompt(WORKSPACE_LAST_CHAT_PROMPT_KEY, value, extension_prompt_types.IN_PROMPT, 0, false, extension_prompt_roles.SYSTEM);
}

function updateWorkspaceLastChatUi() {
    const toggle = document.getElementById('workspace_last_chat_toggle');
    if (toggle instanceof HTMLInputElement) {
        toggle.checked = chat_metadata?.workspace_last_chat?.enabled === true;
        toggle.disabled = !chat_metadata?.workspace_last_chat;
    }
    const maxChars = document.getElementById('workspace_last_chat_max_chars');
    if (maxChars instanceof HTMLInputElement) {
        maxChars.value = String(getWorkspaceLastChatMaxChars());
    }
    const pathLabel = document.getElementById('workspace_last_chat_path');
    if (pathLabel instanceof HTMLElement) {
        captureWorkspaceLastChat().then(result => {
            pathLabel.textContent = String(result.path ?? '');
        }).catch(() => {
            pathLabel.textContent = '';
            if (chat_metadata?.workspace_last_chat) {
                toastr.warning(t`Workspace last-chat mirror could not be read.`, t`Workspace last-chat mirror`);
            }
        });
    }
}

function initWorkspaceLastChatUi() {
    getWorkspaceLastChatMaxChars();
    const toggle = document.getElementById('workspace_last_chat_toggle');
    toggle?.addEventListener('change', async () => {
        if (!chat_metadata?.workspace_last_chat) {
            return;
        }
        chat_metadata.workspace_last_chat.enabled = toggle.checked;
        saveChatDebounced();
    });
    const maxChars = document.getElementById('workspace_last_chat_max_chars');
    maxChars?.addEventListener('change', () => {
        const value = Number(maxChars.value);
        power_user.workspace_last_chat.max_chars = Number.isFinite(value)
            ? Math.max(0, Math.trunc(value))
            : WORKSPACE_LAST_CHAT_DEFAULT_MAX_CHARS;
        maxChars.value = String(power_user.workspace_last_chat.max_chars);
        saveSettingsDebounced();
    });
    eventSource.on(event_types.CHAT_CHANGED, updateWorkspaceLastChatUi);
    updateWorkspaceLastChatUi();
}

const sdToolWorkflowIntervals = new Map();

function getSdToolWorkflowState(message, segmentIndex) {
    return message?.extra?.native_tool_execution?.[segmentIndex]?.sd_workflow ?? null;
}

function ensureSdToolWorkflowState(message, segmentIndex, toolArgsObject = {}) {
    message.extra ??= {};
    message.extra.native_tool_execution ??= {};
    message.extra.native_tool_execution[segmentIndex] ??= { status: 'pending' };
    const nativeState = message.extra.native_tool_execution[segmentIndex];
    nativeState.sd_workflow ??= {
        prompt: String(toolArgsObject?.prompt ?? ''),
        negative_prompt: String(toolArgsObject?.negative_prompt ?? ''),
        model: String(toolArgsObject?.model ?? ''),
        width: Number(toolArgsObject?.width) || 1024,
        height: Number(toolArgsObject?.height) || 1024,
        cfg_scale: Number(toolArgsObject?.cfg_scale) || 5,
        sampler_name: String(toolArgsObject?.sampler_name ?? 'Euler a'),
        scheduler: String(toolArgsObject?.scheduler ?? ''),
        seed: -1,
        warnings: [],
        error: '',
        batches: [],
        selected_batch_id: '',
        selected_draft_index: -1,
        generate_progress: 0,
        finish_progress: 0,
        generate_task_id: '',
        finish_task_id: '',
    };
    return nativeState.sd_workflow;
}

function getSdToolSelectedDraft(state) {
    if (!state?.selected_batch_id || !Number.isInteger(state?.selected_draft_index) || state.selected_draft_index < 0) {
        return null;
    }

    const batch = Array.isArray(state.batches) ? state.batches.find(item => item.id === state.selected_batch_id) : null;
    return batch?.images?.[state.selected_draft_index] ?? null;
}

function isSdToolProgressActive(progress) {
    const value = Number(progress) || 0;
    return value > 0 && value < 1;
}

function renderSdToolProgressButtonHtml(label, action, enabled, progress = 0) {
    const disabled = enabled ? '' : ' disabled';
    const safeProgress = Math.max(0, Math.min(1, Number(progress) || 0));
    const activeClass = isSdToolProgressActive(safeProgress) ? ' executing' : '';
    return `<button type="button" class="menu_button menu_button_icon sd-tool-progress-button${activeClass}" data-sd-action="${action}" style="--progress:${safeProgress};"${disabled}><span>${escapeHtml(label)}</span></button>`;
}

function renderSdToolWorkflowHtml(message, messageId, segmentIndex, toolArgsObject) {
    const state = ensureSdToolWorkflowState(message, segmentIndex, toolArgsObject);
    const selectedDraft = getSdToolSelectedDraft(state);
    const generateActive = isSdToolProgressActive(state.generate_progress);
    const finishActive = isSdToolProgressActive(state.finish_progress);
    const anyActive = generateActive || finishActive;
    const warnings = Array.isArray(state.warnings) ? state.warnings : [];
    const warningHtml = warnings.length
        ? `<div class="sd-tool-warning-list">${warnings.map(warning => `<div class="sd-tool-warning">${escapeHtml(String(warning))}</div>`).join('')}</div>`
        : '';
    const errorHtml = state.error ? `<p class="tool-call-error">Error: ${escapeHtml(String(state.error))}</p>` : '';
    const gridsHtml = Array.isArray(state.batches) ? state.batches.map(batch => {
        const cells = Array.from({ length: 4 }, (_, index) => {
            const image = batch.images?.[index] ?? null;
            const selected = state.selected_batch_id === batch.id && state.selected_draft_index === index;
            const buttonClass = `sd-tool-draft-cell${selected ? ' sd-tool-draft-cell--selected' : ''}`;
            const imgHtml = image
                ? `<img src="${escapeHtml(buildSandboxDownloadUrl(image.filepath, image.workspace, image.character))}" alt="Draft ${index + 1}" class="sd-tool-draft-image" />`
                : '<div class="sd-tool-draft-placeholder"></div>';
            return `<button type="button" class="${buttonClass}" data-sd-action="select-draft" data-batch-id="${escapeHtml(batch.id)}" data-draft-index="${index}" aria-pressed="${selected ? 'true' : 'false'}">${imgHtml}</button>`;
        }).join('');
        return `<div class="sd-tool-grid-batch"><div class="sd-tool-grid" style="aspect-ratio:${escapeHtml(`${batch.width} / ${batch.height}`)}">${cells}</div></div>`;
    }).join('') : '';

    return `
        <div class="sd-tool-workflow" data-message-id="${messageId}" data-segment-index="${segmentIndex}">
            <div class="sd-tool-actions">
                ${renderSdToolProgressButtonHtml('Generate', 'generate', !anyActive, state.generate_progress)}
                ${renderSdToolProgressButtonHtml('Finish', 'finish', !!selectedDraft && !anyActive, state.finish_progress)}
            </div>
            ${warningHtml}
            ${errorHtml}
            <div class="sd-tool-batches">${gridsHtml}</div>
        </div>
    `;
}

function getConfiguredSdToolUrl() {
    const toolUrl = String(power_user.sd_tool_url ?? '').trim();
    if (toolUrl) {
        return toolUrl;
    }

    const extensionUrl = String(extension_settings?.sd?.auto_url ?? '').trim();
    if (extensionUrl) {
        return extensionUrl;
    }

    return 'http://localhost:7860';
}

function renderNativeToolSegmentHtml(message, messageId, segment, segmentIndex, { includeExecuteButton = true } = {}) {
    const toolInfo = segment?.tool_call ?? null;
    const parseError = segment?.parse_error ?? null;
    const hasValidToolInfo = !!toolInfo;
    const detectedToolName = String(toolInfo?.tool ?? segment?.detected_tool_name ?? parseError?.tool_name ?? 'invalid_tool_call').trim();

    if (!hasValidToolInfo && !parseError) {
        return '';
    }

    const toolName = DOMPurify.sanitize(detectedToolName || 'invalid_tool_call');
    const toolArgsObject = hasValidToolInfo ? parseToolCallArguments(toolInfo.args) : null;
    const canExecuteTool = includeExecuteButton && (hasValidToolInfo || !!parseError);
    const executionState = getNativeToolExecutionState(message, segmentIndex);

    let html = '';
    if (hasValidToolInfo && isShellToolCall(toolInfo)) {
        const explanation = String(toolArgsObject.explanation ?? '').trim() || 'Runs a PowerShell command.';
        const command = String(toolArgsObject.command ?? '');
        const cwd = String(toolArgsObject.cwd ?? '.').trim() || '.';

        html += '<div class="tool-call-box tool-shell-call-box">';
        html += '<div class="tool-call-header">';
        html += `<h4><i class="fa-solid fa-terminal"></i> ${escapeHtml(detectedToolName)}</h4>`;
        if (canExecuteTool) {
            html += `<div class="tool-call-header-actions">${buildToolExecuteButtonHtml(toolName, messageId, segmentIndex, executionState)}</div>`;
        }
        html += '</div>';
        html += `<div class="tool-shell-summary"><p class="tool-shell-explanation">${DOMPurify.sanitize(explanation)}</p></div>`;
        html += renderToolMetadataRowsHtml([
            { label: 'cwd', value: cwd },
            { label: 'continue', value: toolInfo?.continue !== false ? 'true' : 'false' },
        ]);
        html += getShellCommandDetailsHtml(command);
        html += '</div>';

        return html;
    }

    const parseErrorMessage = String(parseError?.message ?? '').trim();
    const rawToolBlock = String(segment?.raw_tool_block ?? parseError?.raw_tool_block ?? '').trim();
    const displayInfo = ToolManager.getToolDisplayInfo(detectedToolName);
    const displayName = displayInfo.displayName || detectedToolName || 'Tool';
    const metadataEntries = [];
    const isManualSdTool = hasValidToolInfo && detectedToolName === 'sd_txt2img' && power_user.tool_click_to_execute;

    if (hasValidToolInfo) {
        if (displayInfo.displayMetadata?.type === 'mcp') {
            metadataEntries.push(
                { label: 'MCP server', value: displayInfo.displayMetadata.serverName },
                { label: 'MCP tool', value: displayInfo.displayMetadata.toolTitle || displayInfo.displayMetadata.toolName },
            );
        }
    }

    html += '<div class="tool-call-box">';
    html += '<div class="tool-call-header">';
    html += `<h4><i class="fa-solid fa-cogs"></i> ${escapeHtml(detectedToolName)}</h4>`;
    if (canExecuteTool && !isManualSdTool) {
        html += `<div class="tool-call-header-actions">${buildToolExecuteButtonHtml(toolName, messageId, segmentIndex, executionState)}${buildToolContinueButtonHtml(detectedToolName, messageId, segmentIndex, message)}</div>`;
    }
    html += '</div>';
    if (parseErrorMessage) {
        html += `<p class="tool-call-error">Error: ${DOMPurify.sanitize(parseErrorMessage)}</p>`;
    }

    if (hasValidToolInfo) {
        const split = splitBuiltinToolDisplayObject(detectedToolName, {
            ...toolArgsObject,
            continue: toolInfo?.continue !== false,
        }, {
            labelMap: displayInfo.argumentLabels,
        });

            html += renderToolMetadataRowsHtml([...metadataEntries, ...split.metadata]);
            if (split.hasPayload) {
                html += renderToolPayloadBlockHtml(
                    getBuiltinToolPayloadLabel(split.payload),
                    formatBuiltinToolPayloadText(detectedToolName, split.payload),
                    getBuiltinToolPayloadLanguage(detectedToolName),
                );
            }
            if (isManualSdTool) {
                html += renderSdToolWorkflowHtml(message, messageId, segmentIndex, toolArgsObject);
            }
    } else {
        html += renderToolMetadataRowsHtml(metadataEntries);
        if (rawToolBlock) {
            html += renderToolPayloadBlockHtml('Raw tool block', rawToolBlock, 'xml');
        }
    }
    html += '</div>';

    return html;
}

/**
 * Builds formatted HTML for a tool call message.
 * @param {ChatMessage} message Message object
 * @param {number} messageId Message ID
 * @param {object} [options={}] Render options
 * @param {boolean} [options.includeExecuteButton=true] Include execute button when manual mode is enabled
 * @returns {string} Tool call HTML
 */
function getToolCallMessageHtml(message, messageId, { includeExecuteButton = true } = {}) {
    const segments = getNativeToolSegments(message);
    if (segments.length === 0) {
        return '';
    }

    const htmlParts = [];
    segments.forEach((segment, segmentIndex) => {
        if (segment?.type === 'text') {
            const text = String(segment.text ?? '');
            if (!text) {
                return;
            }

            const textHtml = messageFormatting(
                text,
                message.name,
                message.is_system,
                message.is_user,
                messageId,
                {},
                false,
            );
            htmlParts.push(`<div class="tool-prefix-text">${textHtml}</div>`);
            return;
        }

        if (segment?.type === 'tool') {
            htmlParts.push(renderNativeToolSegmentHtml(message, messageId, segment, segmentIndex, { includeExecuteButton }));
        }
    });

    return htmlParts.join('');
}

/**
 * Gets tool result text for display.
 * @param {ChatMessage} message Message object
 * @param {string} [fallbackText=''] Fallback text if tool_result_content is absent
 * @returns {string} Display-ready tool result text
 */
function getToolResultDisplayText(message, fallbackText = '') {
    const result = message?.extra?.tool_result_content ?? fallbackText;
    const resultText = typeof result === 'string' ? result : String(result ?? '');
    const isAgnosticToolResult = typeof message?.mes === 'string' && message.mes.includes('<result>');

    if (!isAgnosticToolResult) {
        return resultText;
    }

    return resultText
        .replace(/(^|[^\\])\\r\\n/g, '$1\n')
        .replace(/(^|[^\\])\\n/g, '$1\n');
}

/**
 * Gets the main editable text for a message.
 * Keeps reasoning in its dedicated editor instead of duplicating inline `<think>` blocks in the main textarea.
 * @param {ChatMessage} message Message object
 * @returns {string} Editable message text
 */
function getMessageEditText(message) {
    if (message?.extra?.is_tool_call) {
        return String(message?.mes ?? '');
    }

    if (message?.extra?.is_tool_result) {
        return getToolResultDisplayText(message, message.mes);
    }

    return String(message?.mes ?? '');
}

/**
 * Removes native tool-call markup from reasoning text.
 * @param {string} reasoning Reasoning text
 * @returns {string} Clean reasoning text
 */
function stripToolCallFromReasoning(reasoning) {
    return trimSpaces(
        ToolManager.stripNativeToolCallFromText(String(reasoning ?? ''))
            .replace(/<\/?think>\s*/gi, ''),
    );
}

/**
 * Parses native tool calls from message text and, optionally, the separate reasoning field.
 * Literal <think> blocks inside the message text are handled by ToolManager itself.
 * @param {string} text Message text to parse
 * @param {string} [reasoning=''] Separate reasoning text to parse when enabled
 * @returns {object} Combined native tool parse result
 */
export function parseNativeToolCallsForMessage(text, reasoning = '') {
    const messageText = String(text ?? '');
    const reasoningText = String(reasoning ?? '');
    const textParse = ToolManager.findAndParseNativeToolCalls(messageText);

    if (!oai_settings.parse_tools_in_thinking_blocks || !reasoningText.trim().length) {
        return {
            ...textParse,
            original_text: messageText,
        };
    }

    const reasoningParse = ToolManager.findAndParseNativeToolCalls(reasoningText);
    const reasoningToolSegments = Array.isArray(reasoningParse?.segments)
        ? reasoningParse.segments.filter(segment => segment?.type === 'tool')
        : [];

    return {
        segments: [
            ...reasoningToolSegments,
            ...(Array.isArray(textParse?.segments) ? textParse.segments : []),
        ],
        hasToolCalls: !!(reasoningParse?.hasToolCalls || textParse?.hasToolCalls),
        hasErrors: !!(reasoningParse?.hasErrors || textParse?.hasErrors),
        shouldContinue: !!(reasoningParse?.shouldContinue || textParse?.shouldContinue),
        original_text: messageText,
    };
}

/**
 * Normalizes a parsed native tool call against the current message state.
 * This keeps streamed reasoning separate from any leftover raw `</think>` or duplicated reasoning text
 * that may still be present in the final accumulated output.
 * @param {object} parsedTool Parsed tool call payload
 * @param {ChatMessage} [message=null] Existing message state
 * @returns {object} Normalized parsed tool call payload
 */
function normalizeNativeToolCallParse(parsedTool, message = null) {
    const oldSegments = Array.isArray(message?.extra?.native_tool_segments) ? message.extra.native_tool_segments : [];
    const oldExecution = message?.extra?.native_tool_execution && typeof message.extra.native_tool_execution === 'object'
        ? message.extra.native_tool_execution
        : {};
    const execution = {};
    const segments = Array.isArray(parsedTool?.segments) ? parsedTool.segments : [];

    segments.forEach((segment, index) => {
        if (segment?.type !== 'tool') {
            return;
        }

        const previousSegment = oldSegments[index];
        const previousState = oldExecution[index];
        if (
            previousSegment?.type === 'tool' &&
            previousState &&
            previousSegment.raw_tool_block === segment.raw_tool_block
        ) {
            const clonedState = structuredClone(previousState);
            delete clonedState.sd_workflow;
            execution[index] = clonedState;
        }
    });

    return {
        ...parsedTool,
        segments,
        execution,
    };
}

/**
 * Applies native tool parsing state to a message while preserving raw text for manual fixes.
 * @param {ChatMessage} message Message object
 * @param {object|null} parsedTool Parsed native tool call result
 * @param {object} [options={}] Apply options
 * @param {boolean} [options.formatForDisplay=false] Replace message text with canonical tool-call formatting
 * @returns {{ valid: boolean, parsedTool: object | null }}
 */
export function applyNativeToolCallParseToMessage(message, parsedTool, { formatForDisplay = false } = {}) {
    message.extra = message.extra || {};

    if (parsedTool?.hasToolCalls) {
        const normalizedTool = normalizeNativeToolCallParse(parsedTool, message);
        message.extra.is_tool_call = true;
        message.extra.native_tool_segments = normalizedTool.segments;
        message.extra.native_tool_execution = normalizedTool.execution;
        delete message.extra.tool_call_info;
        delete message.extra.tool_call_parse_error;
        delete message.extra.prefix_text;

        if (formatForDisplay && typeof parsedTool.original_text === 'string') {
            message.mes = parsedTool.original_text;
        }

        return {
            valid: normalizedTool.segments.some(segment => segment?.type === 'tool' && !!segment.tool_call),
            parsedTool: normalizedTool,
        };
    }

    delete message.extra.is_tool_call;
    delete message.extra.tool_call_info;
    delete message.extra.tool_call_parse_error;
    delete message.extra.native_tool_segments;
    delete message.extra.native_tool_execution;
    delete message.extra.prefix_text;

    return { valid: false, parsedTool: null };
}

/**
 * Builds formatted HTML for a text tool result message.
 * @param {ChatMessage} message Message object
 * @param {number} messageId Message ID
 * @param {string} [fallbackText=''] Fallback text if tool_result_content is absent
 * @returns {string} Tool result HTML
 */
function getToolResultMessageHtml(message, messageId, fallbackText = '') {
    const toolResult = getToolResultDisplayText(message, fallbackText);
    const shellCommand = message?.extra?.shell_command;
    const pythonCommand = message?.extra?.python_command;

    if (shellCommand) {
        const status = typeof shellCommand.status === 'string' ? shellCommand.status : 'completed';
        const statusLabel = formatShellStatusLabel(status);
        const statusBadge = status === 'running'
            ? ''
            : `<span class="tool-shell-status tool-shell-status-${DOMPurify.sanitize(status)}">${statusLabel}</span>`;
        const stopButton = status === 'running'
            ? `<button class="tool-stop-command-button" data-command-kind="shell" data-message-id="${messageId}"><i class="fa-solid fa-stop"></i> Stop command</button>`
            : '';
        const outputHtml = toolResult
            ? `<pre><code>${DOMPurify.sanitize(toolResult)}</code></pre>`
            : `<div class="tool-shell-empty">${status === 'running' ? 'Waiting for output...' : 'No output.'}</div>`;

        return `
            <div class="tool-result-box tool-shell-result-box">
                <div class="tool-shell-header">
                    <h4><i class="fa-solid fa-terminal"></i> Powershell</h4>
                    <div class="tool-shell-header-actions">
                        ${statusBadge}
                        ${stopButton}
                    </div>
                </div>
                ${outputHtml}
            </div>
        `;
    }

    if (pythonCommand) {
        const status = typeof pythonCommand.status === 'string' ? pythonCommand.status : 'completed';
        const statusLabel = formatShellStatusLabel(status);
        const stopButton = status === 'running'
            ? `<button class="tool-stop-command-button" data-command-kind="python" data-message-id="${messageId}"><i class="fa-solid fa-stop"></i> Stop command</button>`
            : '';
        const statusBadge = status === 'running'
            ? ''
            : `<span class="tool-shell-status tool-shell-status-${DOMPurify.sanitize(status)}">${statusLabel}</span>`;
        const outputHtml = toolResult
            ? `<pre><code>${DOMPurify.sanitize(toolResult)}</code></pre>`
            : `<div class="tool-shell-empty">${status === 'running' ? 'Waiting for output...' : 'No output.'}</div>`;

        return `
            <div class="tool-result-box tool-shell-result-box tool-python-result-box">
                <div class="tool-shell-header">
                    <h4><i class="fa-brands fa-python"></i> Python</h4>
                    <div class="tool-shell-header-actions">
                        ${statusBadge}
                        ${stopButton}
                    </div>
                </div>
                ${outputHtml}
            </div>
        `;
    }

    return `
        <div class="tool-result-box">
            <div class="tool-result-header">
                <h4><i class="fa-solid fa-check-circle"></i> Tool Result</h4>
                <span class="tool-result-token-count" title="Token count of the tool result text" hidden></span>
            </div>
            <pre><code>${DOMPurify.sanitize(toolResult)}</code></pre>
        </div>
    `;
}

/**
 * Pending token count updates for rendered tool result boxes, keyed by the message text container.
 * @type {WeakMap<HTMLElement, ReturnType<typeof setTimeout>>}
 */
const toolResultTokenCountTimers = new WeakMap();

/**
 * Schedules an asynchronous token count update for a rendered tool result box.
 * Tokenization happens off the render path via the cache-backed tokenizer, and a
 * short debounce coalesces repeated re-renders of the same container.
 * @param {HTMLElement} root Message text container holding a tool result box
 * @param {ChatMessage} message Message object
 * @param {string} [fallbackText=''] Fallback text if tool_result_content is absent
 */
function scheduleToolResultTokenCount(root, message, fallbackText = '') {
    if (!(root instanceof HTMLElement) || !root.querySelector('.tool-result-token-count')) {
        return;
    }

    const pendingTimer = toolResultTokenCountTimers.get(root);
    if (pendingTimer) {
        clearTimeout(pendingTimer);
    }

    toolResultTokenCountTimers.set(root, setTimeout(async () => {
        toolResultTokenCountTimers.delete(root);
        const tokenCountElement = root.querySelector('.tool-result-token-count');
        if (!tokenCountElement) {
            return;
        }

        const resultText = getToolResultDisplayText(message, fallbackText);
        if (!resultText.trim()) {
            tokenCountElement.hidden = true;
            return;
        }

        try {
            const tokenCount = await getTokenCountAsync(resultText, 0);
            if (!tokenCountElement.isConnected) {
                return;
            }
            tokenCountElement.textContent = `${tokenCount} tokens`;
            tokenCountElement.hidden = false;
        } catch {
            // Leave the counter hidden when the tokenizer is unavailable.
        }
    }, 150));
}

/**
 * Renders tool result text into a message container.
 * Tool results may also include media, so the text should remain visible.
 * @param {JQuery<HTMLElement>} container
 * @param {ChatMessage} message
 * @param {number} messageId
 * @param {string} [fallbackText='']
 */
function renderToolResultText(container, message, messageId, fallbackText = '') {
    container.html(getToolResultMessageHtml(message, messageId, fallbackText));
    scheduleToolResultTokenCount(container.get(0), message, fallbackText);
}

/**
 * Builds a media attachment from a sandbox tool result payload item.
 * @param {{ filepath?: string, workspace?: string, character?: string, type?: string }} item
 * @returns {MediaAttachment|null}
 */
function buildToolResultMediaAttachment(item) {
    if (!item?.filepath) {
        return null;
    }

    return {
        url: buildSandboxDownloadUrl(item.filepath, item.workspace, item.character),
        type: item.type === 'video_display' ? MEDIA_TYPE.VIDEO : MEDIA_TYPE.IMAGE,
        title: item.title || item.filepath,
        source: MEDIA_SOURCE.API,
    };
}

/**
 * Extracts media attachments from structured tool results, including browser screenshots.
 * @param {any} parsedToolResult Parsed tool result object
 * @returns {MediaAttachment[]}
 */
function extractToolResultMediaAttachments(parsedToolResult) {
    if (!parsedToolResult || typeof parsedToolResult !== 'object') {
        return [];
    }

    const attachments = [];
    const candidates = [];

    if (parsedToolResult.type === 'image_display' || parsedToolResult.type === 'image_context' || parsedToolResult.type === 'video_display') {
        candidates.push(parsedToolResult);
    }
    if (parsedToolResult.screenshot?.filepath) {
        candidates.push(parsedToolResult.screenshot);
    }
    if (parsedToolResult.pre_click_screenshot?.filepath) {
        candidates.push(parsedToolResult.pre_click_screenshot);
    }
    if (parsedToolResult.opened_tab_screenshot?.filepath) {
        candidates.push(parsedToolResult.opened_tab_screenshot);
    }

    for (const candidate of candidates) {
        const attachment = buildToolResultMediaAttachment(candidate);
        if (!attachment || attachments.some(existing => existing.url === attachment.url)) {
            continue;
        }
        attachments.push(attachment);
    }

    return attachments;
}

/**
 * Hydrates media attachments from stored tool_result_content for browser/image tool results.
 * @param {ChatMessage} mes Message object
 */
function hydrateToolResultMedia(mes) {
    if (!mes?.extra?.is_tool_result || Array.isArray(mes.extra.media) && mes.extra.media.length > 0) {
        return;
    }

    const rawResult = mes.extra.tool_result_content;
    if (typeof rawResult !== 'string' || !rawResult.trim()) {
        return;
    }

    try {
        const parsed = JSON.parse(rawResult);
        const attachments = extractToolResultMediaAttachments(parsed);
        if (attachments.length === 0) {
            return;
        }

        mes.extra.media = attachments;
        mes.extra.media_index = 0;
        mes.extra.inline_image = true;
    } catch {
        // Text-only tool results are expected here too.
    }
}

/**
 * Builds a media-bearing tool result message when the tool returned an image/video or browser screenshot.
 * @param {string|object} toolResult Tool result payload
 * @returns {Promise<ChatMessage|null>}
 */
async function createSpecialToolResultMessage(toolResult, options = {}) {
    try {
        let parsed = toolResult;
        if (typeof toolResult === 'string') {
            const trimmed = toolResult.trim();
            if (!trimmed || !['{', '['].includes(trimmed[0])) {
                return null;
            }
            parsed = JSON.parse(trimmed);
        }
        const attachments = extractToolResultMediaAttachments(parsed);
        if (attachments.length === 0) {
            return null;
        }

        const rawToolResult = typeof toolResult === 'string' ? toolResult : JSON.stringify(toolResult);
        const cappedToolResult = options.isBrowserObservation ? rawToolResult : await capToolOutput(rawToolResult);
        return {
            name: systemUserName,
            is_user: false,
            is_system: true,
            mes: formatNativeToolResultText(cappedToolResult),
            extra: {
                is_tool_result: true,
                tool_result_content: cappedToolResult,
                media: attachments,
                media_index: 0,
                inline_image: true,
                ...(options.isBrowserObservation ? {
                    browser_observation: {
                        source_message_id: options.sourceMessageId,
                        segment_index: options.segmentIndex,
                        tool_name: options.toolName,
                        ...getBrowserStateFromToolResult(toolResult),
                    },
                } : {}),
            },
        };
    } catch (error) {
        console.error('[Tool Result] Failed to parse special tool result:', error);
        return null;
    }
}

/**
 * Creates a live PowerShell result message in the running state.
 * @param {any} toolInfo
 * @returns {ChatMessage}
 */
function createShellToolResultMessage(toolInfo) {
    const toolArgs = parseToolCallArguments(toolInfo?.args);
    const command = String(toolArgs.command ?? '');
    const explanation = String(toolArgs.explanation ?? '').trim() || 'PowerShell command';
    const cwd = String(toolArgs.cwd ?? '.').trim() || '.';
    return {
        name: systemUserName,
        is_user: false,
        is_system: true,
        mes: formatNativeToolResultText(''),
        extra: {
            is_tool_result: true,
            tool_result_content: '',
            shell_command: {
                command,
                cwd,
                explanation,
                started_at: Date.now(),
                status: 'running',
            },
        },
    };
}

/**
 * Creates a live Python result message in the running state.
 * @param {any} toolInfo
 * @returns {ChatMessage}
 */
function createPythonToolResultMessage(toolInfo) {
    const toolArgs = parseToolCallArguments(toolInfo?.args);
    const timeoutMs = Number.isFinite(Number(toolArgs.timeout_ms))
        ? Math.floor(Number(toolArgs.timeout_ms))
        : null;
    return {
        name: systemUserName,
        is_user: false,
        is_system: true,
        mes: formatNativeToolResultText(''),
        extra: {
            is_tool_result: true,
            tool_result_content: '',
            python_command: {
                started_at: Date.now(),
                status: 'running',
                timeout_ms: timeoutMs,
            },
        },
    };
}

/**
 * Builds a plain text tool result message for tools that do not return media.
 * @param {string|object} toolResult
 * @returns {Promise<ChatMessage>}
 */
async function createTextToolResultMessage(toolResult, options = {}) {
    const rawToolResult = String(toolResult);
    const cappedToolResult = options.isBrowserObservation ? rawToolResult : await capToolOutput(rawToolResult);
    return {
        name: systemUserName,
        is_user: false,
        is_system: true,
        mes: formatNativeToolResultText(cappedToolResult),
        extra: {
            is_tool_result: true,
            tool_result_content: cappedToolResult,
            ...(options.isBrowserObservation ? {
                browser_observation: {
                    source_message_id: options.sourceMessageId,
                    segment_index: options.segmentIndex,
                    tool_name: options.toolName,
                    ...getBrowserStateFromToolResult(toolResult),
                },
            } : {}),
        },
    };
}

/**
 * Builds the persisted result message for a completed non-shell tool invocation.
 * @param {string|object} toolResult
 * @returns {Promise<ChatMessage>}
 */
async function createCompletedToolResultMessage(toolResult, options = {}) {
    const specialMessage = await createSpecialToolResultMessage(toolResult, options);
    return specialMessage || createTextToolResultMessage(toolResult, options);
}

function getStaleBrowserObservationNotice(message) {
    const url = String(message?.extra?.browser_observation?.url ?? '').trim();
    const location = url ? ` for ${url}` : '';
    return `[The full browser observation${location} was removed from model context because it is no longer the latest conversation message and may describe stale browser state. It originally contained page text, interactive elements, viewport details, and any screenshot that was available.]`;
}

function getNativeToolSegmentEntries(message) {
    return getNativeToolSegments(message)
        .map((segment, segmentIndex) => ({ segment, segmentIndex }))
        .filter(entry => entry.segment?.type === 'tool');
}

function getNativeToolParseErrors(parsedTool) {
    const segments = Array.isArray(parsedTool?.segments) ? parsedTool.segments : [];
    return segments
        .filter(segment => segment?.type === 'tool' && segment.parse_error)
        .map(segment => segment.parse_error)
        .filter(Boolean);
}

function hasExecutableNativeToolSegments(parsedTool) {
    const segments = Array.isArray(parsedTool?.segments) ? parsedTool.segments : [];
    return segments.some(segment => segment?.type === 'tool' && (!!segment.tool_call || !!segment.parse_error));
}

function setNativeToolExecutionState(message, segmentIndex, status, extra = {}) {
    message.extra ??= {};
    if (!message.extra.native_tool_execution || typeof message.extra.native_tool_execution !== 'object') {
        message.extra.native_tool_execution = {};
    }

    message.extra.native_tool_execution[segmentIndex] = {
        ...(message.extra.native_tool_execution[segmentIndex] ?? {}),
        ...extra,
        status,
    };
}

function shouldContinueAfterNativeTool(toolInfo) {
    return !(toolInfo?.continue === false || String(toolInfo?.continue).trim().toLowerCase() === 'false');
}

function shouldContinueAfterNativeToolSegment(segment) {
    if (segment?.tool_call) {
        return shouldContinueAfterNativeTool(segment.tool_call);
    }

    return !(segment?.continue === false || String(segment?.continue).trim().toLowerCase() === 'false');
}

function nativeToolMessageRequiresManualExecution(message) {
    if (power_user.tool_click_to_execute) {
        return true;
    }

    return getNativeToolSegmentEntries(message)
        .some(({ segment }) => segment?.tool_call?.tool && ToolManager.requiresManualApproval(segment.tool_call.tool));
}

function getNativeToolExecutionSummary(message) {
    const toolSegments = getNativeToolSegmentEntries(message)
        .filter(({ segment }) => !!segment.tool_call || !!segment.parse_error);
    const statuses = toolSegments.map(({ segmentIndex }) => getNativeToolExecutionState(message, segmentIndex));
    const allDone = statuses.length > 0 && statuses.every(status => status === 'done');
    const anyContinue = toolSegments.some(({ segment }) => shouldContinueAfterNativeToolSegment(segment));
    const hasPending = statuses.some(status => status === 'pending' || status === 'running');
    const hasFailure = statuses.some(status => status === 'failed');

    return {
        allDone,
        anyContinue,
        hasPending,
        hasFailure,
    };
}

async function executeNativeToolSegment(messageId, segmentIndex, { signal } = {}) {
    const message = chat[messageId];
    const segment = getNativeToolSegments(message)[segmentIndex];
    const toolInfo = segment?.tool_call;
    const parseError = segment?.parse_error ?? null;
    if (!toolInfo && !parseError) {
        throw new Error('Tool call information not found');
    }

    if (getNativeToolExecutionState(message, segmentIndex) === 'running') {
        return {
            executed: false,
            shouldContinue: shouldContinueAfterNativeToolSegment(segment),
            stopped: false,
            failed: false,
        };
    }

    setNativeToolExecutionState(message, segmentIndex, 'running');
    updateMessageBlock(messageId, message);

    if (!toolInfo && parseError) {
        const parseErrorMessage = `Error: ${String(parseError.message ?? 'Failed to parse tool call.').trim()}`;
        const resultMessage = await createCompletedToolResultMessage(parseErrorMessage);
        chat.push(resultMessage);
        addOneMessage(resultMessage);
        setNativeToolExecutionState(message, segmentIndex, 'done');
        updateMessageBlock(messageId, message);

        return {
            executed: true,
            shouldContinue: shouldContinueAfterNativeToolSegment(segment),
            stopped: false,
            failed: false,
        };
    }

    const liveCommandToolKind = getLiveCommandToolKind(toolInfo);
    let liveCommandMessageId = null;
    if (liveCommandToolKind) {
        const liveShellMessage = liveCommandToolKind === 'shell'
            ? createShellToolResultMessage(toolInfo)
            : createPythonToolResultMessage(toolInfo);
        chat.push(liveShellMessage);
        liveCommandMessageId = chat.length - 1;
        addOneMessage(liveShellMessage);
    }

    const toolResult = await ToolManager.invokeFunctionTool(toolInfo.tool, toolInfo.args, {
        signal,
        liveMessageId: liveCommandMessageId,
    });

    const failed = toolResult instanceof Error;
    const shouldContinue = shouldContinueAfterNativeTool(toolInfo);
    const isBrowserObservation = isBrowserNativeToolName(toolInfo?.tool);
    const browserState = !failed && isBrowserObservation ? getBrowserStateFromToolResult(toolResult) : null;
    const resultMessageOptions = {
        isBrowserObservation,
        sourceMessageId: messageId,
        segmentIndex,
        toolName: toolInfo?.tool,
    };
    let stopped = false;

    if (liveCommandToolKind) {
        const commandStatus = liveCommandMessageId !== null
            ? chat[liveCommandMessageId]?.extra?.shell_command?.status ?? chat[liveCommandMessageId]?.extra?.python_command?.status
            : null;
        if (commandStatus === 'stopped') {
            stopped = true;
        }
        if (failed && liveCommandMessageId === null) {
            const errorMessage = await createCompletedToolResultMessage(toolResult.toString(), resultMessageOptions);
            chat.push(errorMessage);
            addOneMessage(errorMessage);
        }
    } else {
        const resultPayload = failed ? toolResult.toString() : toolResult;
        const resultMessage = await createCompletedToolResultMessage(resultPayload, resultMessageOptions);
        chat.push(resultMessage);
        addOneMessage(resultMessage);
    }

    setNativeToolExecutionState(message, segmentIndex, failed ? 'failed' : 'done', browserState ? { browser_state: browserState } : {});
    updateMessageBlock(messageId, message);
    await eventSource.emit(event_types.TOOL_CALLS_RENDERED, [{
        name: toolInfo.tool,
        result: failed ? toolResult.toString() : toolResult,
        error: failed,
    }]);

    return {
        executed: true,
        shouldContinue,
        stopped,
        failed,
    };
}

async function continueNativeBrowserToolSegment(messageId, segmentIndex, { signal } = {}) {
    const message = chat[messageId];
    const segment = getNativeToolSegments(message)[segmentIndex];
    const toolInfo = segment?.tool_call;
    const browserState = message?.extra?.native_tool_execution?.[segmentIndex]?.browser_state;
    if (!toolInfo || !isBrowserNativeToolName(toolInfo.tool)) {
        throw new Error('Continue is only available for browser tools.');
    }
    if (!String(browserState?.session_id ?? '').trim()) {
        throw new Error('No browser session is available for this tool result.');
    }

    const toolResult = await ToolManager.invokeFunctionTool('browser_screenshot', {
        session_id: browserState.session_id,
        tab_index: browserState.tab_index,
        full_page: false,
    }, { signal });
    const failed = toolResult instanceof Error;
    const resultPayload = failed ? toolResult.toString() : toolResult;
    const resultMessage = await createCompletedToolResultMessage(resultPayload, {
        isBrowserObservation: true,
        sourceMessageId: messageId,
        segmentIndex,
        toolName: toolInfo.tool,
    });
    if (resultMessage.extra?.browser_observation) {
        resultMessage.extra.browser_observation.captured_by_continue = true;
    }
    chat.push(resultMessage);
    addOneMessage(resultMessage);

    const updatedBrowserState = !failed ? getBrowserStateFromToolResult(toolResult) : null;
    if (updatedBrowserState) {
        setNativeToolExecutionState(message, segmentIndex, 'done', {
            browser_state: updatedBrowserState,
        });
        updateMessageBlock(messageId, message);
    }

    return {
        executed: true,
        shouldContinue: shouldContinueAfterNativeTool(toolInfo),
        stopped: false,
        failed,
    };
}

async function executeNativeToolSegmentsForMessage(messageId, { signal } = {}) {
    const message = chat[messageId];
    const toolEntries = getNativeToolSegmentEntries(message)
        .filter(({ segment }) => !!segment.tool_call || !!segment.parse_error);
    let anyContinue = false;
    let stopped = false;
    let failed = false;

    for (const { segmentIndex } of toolEntries) {
        const result = await executeNativeToolSegment(messageId, segmentIndex, { signal });
        anyContinue = anyContinue || result.shouldContinue;
        stopped = stopped || result.stopped;
        failed = failed || result.failed;
    }

    return {
        anyContinue,
        stopped,
        failed,
    };
}

async function addStableDiffusionWorkflowImageMessage(prompt, image) {
    const message = {
        name: systemUserName,
        force_avatar: system_avatar,
        is_system: true,
        is_user: false,
        send_date: getMessageTimeStamp(),
        mes: String(prompt || 'Generated image'),
        extra: {
            media: [{
                url: buildSandboxDownloadUrl(image.filepath, image.workspace, image.character),
                type: MEDIA_TYPE.IMAGE,
                title: prompt || 'Generated image',
                source: MEDIA_SOURCE.API,
            }],
            media_display: MEDIA_DISPLAY.GALLERY,
            media_index: 0,
            inline_image: false,
        },
    };
    chat.push(message);
    const messageId = chat.length - 1;
    await eventSource.emit(event_types.MESSAGE_RECEIVED, messageId, 'extension');
    addOneMessage(message);
    await eventSource.emit(event_types.CHARACTER_MESSAGE_RENDERED, messageId, 'extension');
    saveChatDebounced();
}

function startSdToolProgressPolling(intervalKey, messageId, segmentIndex, state, key, taskIdKey) {
    clearInterval(sdToolWorkflowIntervals.get(intervalKey));
    state[key] = 0.02;
    updateMessageBlock(messageId, chat[messageId]);
    const intervalId = setInterval(async () => {
        try {
            const params = new URLSearchParams({ url: getConfiguredSdToolUrl() });
            if (taskIdKey && state?.[taskIdKey]) {
                params.set('task_id', state[taskIdKey]);
            }
            const response = await fetch(`/api/extensions/tools/sd_txt2img/progress?${params.toString()}`, {
                method: 'GET',
                headers: getRequestHeaders(),
            });
            const data = await response.json();
            const progress = Math.max(0, Math.min(0.97, Number(data?.progress) || 0));
            state[key] = progress;
        } catch {
            state[key] = Math.min(0.97, (Number(state[key]) || 0) + 0.05);
        }
        updateMessageBlock(messageId, chat[messageId]);
    }, 1000);
    sdToolWorkflowIntervals.set(intervalKey, intervalId);
}

function stopSdToolProgressPolling(intervalKey, messageId, segmentIndex, state, key) {
    clearInterval(sdToolWorkflowIntervals.get(intervalKey));
    sdToolWorkflowIntervals.delete(intervalKey);
    state[key] = 0;
    updateMessageBlock(messageId, chat[messageId]);
}

async function handleSdToolGenerate(messageId, segmentIndex) {
    const message = chat[messageId];
    const segment = getNativeToolSegments(message)[segmentIndex];
    const toolArgs = parseToolCallArguments(segment?.tool_call?.args);
    const state = ensureSdToolWorkflowState(message, segmentIndex, toolArgs);
    const workspace = getCurrentSandboxWorkspace();
    const character = getCurrentSandboxCharacterName();
    const batchId = `draft_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    state.error = '';
    const pendingBatch = {
        id: batchId,
        width: state.width,
        height: state.height,
        images: [],
    };
    state.batches.push(pendingBatch);
    updateMessageBlock(messageId, message);

    const intervalKey = `${messageId}:${segmentIndex}:generate`;
    state.generate_task_id = `task(${Math.random().toString(36).slice(2)}${Date.now().toString(36)})`;
    startSdToolProgressPolling(intervalKey, messageId, segmentIndex, state, 'generate_progress', 'generate_task_id');
    try {
        console.warn('SD workflow browser request', {
            source: 'native-tool-generate',
            stage: 'draft',
            task_id: state.generate_task_id,
            promptLength: String(state.prompt ?? '').length,
            width: state.width,
            height: state.height,
            sampler_name: state.sampler_name,
            scheduler: state.scheduler,
            cfg_scale: state.cfg_scale,
            url: getConfiguredSdToolUrl(),
            workspace,
            character,
        });
        const response = await fetch('/api/extensions/tools/sd_txt2img/workflow', {
            method: 'POST',
            headers: getRequestHeaders(),
            body: JSON.stringify({
                stage: 'draft',
                prompt: state.prompt,
                negative_prompt: state.negative_prompt,
                model: state.model,
                width: state.width,
                height: state.height,
                cfg_scale: state.cfg_scale,
                sampler_name: state.sampler_name,
                scheduler: state.scheduler,
                task_id: state.generate_task_id,
                url: getConfiguredSdToolUrl(),
                workspace,
                character,
            }),
        });
        const result = await response.json();
        if (!response.ok) {
            throw new Error(result?.error || response.statusText);
        }

        const batch = state.batches.find(item => item.id === batchId);
        if (batch) {
            batch.images = (Array.isArray(result.images) ? result.images : []).map(image => ({
                ...image,
                workspace,
                character,
                prompt: state.prompt,
                negative_prompt: state.negative_prompt,
                model: state.model,
                width: state.width,
                height: state.height,
                sampler_name: state.sampler_name,
                scheduler: state.scheduler,
                cfg_scale: state.cfg_scale,
            }));
        }
        state.generate_task_id = String(result?.taskId ?? state.generate_task_id ?? '');
        state.warnings = Array.isArray(result.warnings) ? result.warnings : [];
    } catch (error) {
        state.error = String(error?.message ?? error);
        state.batches = state.batches.filter(batch => batch.id !== batchId || (Array.isArray(batch.images) && batch.images.length > 0));
    } finally {
        stopSdToolProgressPolling(intervalKey, messageId, segmentIndex, state, 'generate_progress');
        updateMessageBlock(messageId, message);
        saveChatDebounced();
    }
}

async function handleSdToolFinish(messageId, segmentIndex) {
    const message = chat[messageId];
    const segment = getNativeToolSegments(message)[segmentIndex];
    const state = getSdToolWorkflowState(message, segmentIndex);
    const selectedDraft = getSdToolSelectedDraft(state);
    const workspace = getCurrentSandboxWorkspace();
    const character = getCurrentSandboxCharacterName();
    if (!selectedDraft) {
        return;
    }

    state.error = '';
    const selectedSeed = selectedDraft.seed;
    const intervalKey = `${messageId}:${segmentIndex}:finish`;
    state.finish_task_id = `task(${Math.random().toString(36).slice(2)}${Date.now().toString(36)})`;
    startSdToolProgressPolling(intervalKey, messageId, segmentIndex, state, 'finish_progress', 'finish_task_id');
    try {
        console.warn('SD workflow browser request', {
            source: 'native-tool-finish',
            stage: 'final',
            task_id: state.finish_task_id,
            promptLength: String(state.prompt ?? '').length,
            width: state.width,
            height: state.height,
            sampler_name: state.sampler_name,
            scheduler: state.scheduler,
            cfg_scale: state.cfg_scale,
            selected_seed: selectedSeed,
            url: getConfiguredSdToolUrl(),
            workspace,
            character,
        });
        const response = await fetch('/api/extensions/tools/sd_txt2img/workflow', {
            method: 'POST',
            headers: getRequestHeaders(),
            body: JSON.stringify({
                stage: 'final',
                prompt: state.prompt,
                negative_prompt: state.negative_prompt,
                model: state.model,
                width: state.width,
                height: state.height,
                cfg_scale: state.cfg_scale,
                sampler_name: state.sampler_name,
                scheduler: state.scheduler,
                selected_seed: selectedSeed,
                task_id: state.finish_task_id,
                url: getConfiguredSdToolUrl(),
                workspace,
                character,
            }),
        });
        const result = await response.json();
        if (!response.ok) {
            throw new Error(result?.error || response.statusText);
        }

        state.finish_task_id = String(result?.taskId ?? state.finish_task_id ?? '');
        state.warnings = Array.isArray(result.warnings) ? result.warnings : [];
        if (result.image?.filepath) {
            await addStableDiffusionWorkflowImageMessage(state.prompt, {
                ...result.image,
                workspace,
                character,
            });
        }

        if (power_user.tool_auto_continue && shouldContinueAfterNativeToolSegment(segment)) {
            const currentDepth = Number.isFinite(Number(message.extra?.depth)) ? Number(message.extra.depth) : 0;
            await Generate('normal', { depth: currentDepth + 1 });
        }
    } catch (error) {
        state.error = String(error?.message ?? error);
    } finally {
        stopSdToolProgressPolling(intervalKey, messageId, segmentIndex, state, 'finish_progress');
        updateMessageBlock(messageId, message);
        saveChatDebounced();
    }
}

/**
 * Ensures that the message media properties are arrays, adding getters/setters for single media items.
 * @param {ChatMessage} mes Message object
 */
export function ensureMessageMediaIsArray(mes) {
    /**
     * Determines if a property of an object is a plain property (not a getter/setter or non-enumerable).
     * @param {object} obj Object to check
     * @param {string} name Property name
     * @returns {boolean} True if the property is a plain property, false otherwise
     */
    function isPlainObjectProperty(obj, name) {
        const hasProperty = Object.hasOwn(obj, name);
        if (hasProperty) {
            const descriptor = Object.getOwnPropertyDescriptor(obj, name);
            return descriptor && descriptor.enumerable && descriptor.configurable && descriptor.writable;
        }
        return false;
    }

    /**
     * Determines if a property of an object is a getter (not a plain property).
     * @param {object} obj Object to check
     * @param {string} name Property name
     * @returns {boolean} True if the property is a getter, false otherwise
     */
    function isGetterObjectProperty(obj, name) {
        const hasProperty = Object.hasOwn(obj, name);
        if (hasProperty) {
            const descriptor = Object.getOwnPropertyDescriptor(obj, name);
            return descriptor && typeof descriptor.get === 'function';
        }
        return false;
    }

    /**
     * Adds a plain property to an object that wraps around an array property.
     * @param {object} obj Object to add property to
     * @param {string} plainProperty Plain property name
     * @param {string} arrayProperty Array property to back the plain property
     * @param {(value: any) => boolean} [filterFn] Optional filter function to apply when getting/setting the plain property
     * @param {(value: any) => any} [mapFn] Optional map function to apply when getting/setting the plain property
     */
    function addArrayAutoWrapper(obj, plainProperty, arrayProperty, filterFn = () => true, mapFn = (t) => t) {
        // If the plain property is already a getter, do nothing.
        const hasGetterProperty = isGetterObjectProperty(obj, plainProperty);
        if (hasGetterProperty) {
            return;
        }

        // Define the plain property as a getter/setter that wraps around the array property.
        Object.defineProperty(obj, plainProperty, {
            // Getting the plain property returns the first item in the array property, or undefined if the array is empty.
            get: function () {
                console.trace(`Attempting to GET an array-wrapped property '${plainProperty}'. Use the array property '${arrayProperty}' instead.`);
                const array = Array.isArray(this[arrayProperty]) ? this[arrayProperty].filter(filterFn).map(mapFn) : [];
                return array.length > 0 ? array[0] : void 0;
            },
            // Setting the plain property is not supported, as it would be ambiguous.
            set: function () {
                console.trace(`Attempting to SET an array-wrapped property '${plainProperty}'. Use the array property '${arrayProperty}' instead.`);
            },
            // Exclude the property from JSON serialization and from being listed in for...in loops.
            enumerable: false,
            // Make the property non-configurable to prevent deletion or redefinition.
            configurable: false,
        });
    }

    /**
     * Migrates image swipes from a single image property to an array.
     * @param {ChatMessageExtra} obj
     */
    function migrateMediaToArray(obj) {
        if (isPlainObjectProperty(obj, 'file')) {
            if (!Array.isArray(obj.files)) {
                obj.files = [];
            }
            const fileValue = obj.file;
            delete obj.file;
            if (fileValue) {
                obj.files.push(fileValue);
            }
        }

        if (Array.isArray(obj.image_swipes)) {
            if (!Array.isArray(obj.media)) {
                obj.media = [];
            }
            for (const swipe of obj.image_swipes) {
                if (swipe && typeof swipe === 'string') {
                    obj.media_display = MEDIA_DISPLAY.GALLERY;
                    obj.media.push({ type: MEDIA_TYPE.IMAGE, url: swipe });
                }
            }
            delete obj.image_swipes;
        }

        if (isPlainObjectProperty(obj, 'image')) {
            if (!Array.isArray(obj.media)) {
                obj.media = [];
            }
            const imageValue = obj.image;
            delete obj.image;
            if (imageValue && typeof imageValue === 'string') {
                obj.media.push({ type: MEDIA_TYPE.IMAGE, url: imageValue });
            }
            if (obj.media_display === MEDIA_DISPLAY.GALLERY) {
                const selectedIndex = obj.media.findIndex(t => t.url === imageValue);
                if (selectedIndex > -1) {
                    obj.media_index = selectedIndex;
                }
            }
            obj.media = obj.media.filter((v, i, a) => i === a.findIndex(t => t.url === v.url));
        }

        if (isPlainObjectProperty(obj, 'video')) {
            if (!Array.isArray(obj.media)) {
                obj.media = [];
            }
            const videoValue = obj.video;
            delete obj.video;
            if (videoValue && typeof videoValue === 'string') {
                obj.media.push({ type: MEDIA_TYPE.VIDEO, url: videoValue });
            }
        }
    }

    if (!mes || !mes.extra || typeof mes.extra !== 'object') {
        return;
    }

    migrateMediaToArray(mes.extra);
    addArrayAutoWrapper(mes.extra, 'file', 'files');
    addArrayAutoWrapper(mes.extra, 'image', 'media', (t) => t.type === MEDIA_TYPE.IMAGE, (t) => t.url);
    addArrayAutoWrapper(mes.extra, 'video', 'media', (t) => t.type === MEDIA_TYPE.VIDEO, (t) => t.url);
}

/**
 * Gets the media display setting for a message.
 * @param {ChatMessage} mes Message object
 * @returns {MEDIA_DISPLAY} Media display setting
 */
export function getMediaDisplay(mes) {
    const value = mes?.extra?.media_display || power_user.media_display || MEDIA_DISPLAY.LIST;
    return Object.values(MEDIA_DISPLAY).includes(value) ? value : MEDIA_DISPLAY.LIST;
}

/**
 * Gets the media index for a message.
 * @param {ChatMessage} mes Message object
 * @returns {number} Media index
 */
export function getMediaIndex(mes) {
    if (!Array.isArray(mes?.extra?.media)) {
        return 0;
    }
    const value = mes.extra?.media_index;
    if (isNaN(value) || value < 0 || value >= mes.extra.media.length) {
        return 0;
    }
    return value;
}

/**
 * Appends image or file to the message element.
 * @param {ChatMessage} mes Message object
 * @param {JQuery<HTMLElement>} messageElement Message element
 * @param {string} [scrollBehavior] Scroll behavior when adjusting scroll position
 */
export function appendMediaToMessage(mes, messageElement, scrollBehavior = SCROLL_BEHAVIOR.ADJUST) {
    ensureMessageMediaIsArray(mes);

    const fileWrapper = messageElement.find('.mes_file_wrapper');
    const mediaWrapper = messageElement.find('.mes_media_wrapper');

    const hasMedia = Array.isArray(mes?.extra?.media) && mes.extra.media.length > 0;
    const hasFiles = Array.isArray(mes?.extra?.files) && mes.extra.files.length > 0;
    const mediaDisplay = hasMedia ? getMediaDisplay(mes) : null;
    const hideMessageText = hasMedia && mes?.extra?.inline_image === false;

    const mediaBlocks = [];
    const mediaPromises = [];

    const chatHeight = (hasMedia || hasFiles) ? chatElement.prop('scrollHeight') : 0;
    const scrollPosition = (hasMedia || hasFiles) ? chatElement.scrollTop() : 0;
    const doAdjustScroll = () => {
        if (!hasMedia && !hasFiles) {
            return;
        }
        if (scrollBehavior === SCROLL_BEHAVIOR.NONE) {
            return;
        }
        if (scrollBehavior === SCROLL_BEHAVIOR.KEEP) {
            chatElement.scrollTop(scrollPosition);
            return;
        }
        const newChatHeight = chatElement.prop('scrollHeight');
        const diff = newChatHeight - chatHeight;
        chatElement.scrollTop(scrollPosition + diff);
    };

    // Set media display attribute
    messageElement.attr('data-media-display', mediaDisplay);
    // Toggle text visibility
    messageElement.find('.mes_text').toggleClass('inline_media', hideMessageText);

    /**
     * Appends a single image attachment to the message element.
     * @param {MediaAttachment} attachment Image attachment object
     * @param {number} index Index of the image attachment
     * @returns {JQuery<HTMLElement>} The appended image container element
     */
    function appendImageAttachment(attachment, index) {
        const template = $('#message_image_template .mes_img_container').clone();
        template.attr('data-index', index);

        const image = template.find('.mes_img');
        image.attr('src', attachment.url);
        image.attr('title', attachment.title || mes.extra.title || '');
        mediaPromises.push(new Promise((resolve) => {
            function onLoad() {
                image.removeAttr('alt');
                image.removeClass('error');
                resolve();
            }
            function onError() {
                image.attr('alt', '');
                image.addClass('error');
                resolve();
            }
            if (image.prop('complete')) {
                onLoad();
            } else {
                image.off('load').on('load', onLoad);
                image.off('error').on('error', onError);
            }
        }));

        mediaBlocks.push(template);
        return template;
    }

    /**
     * Appends a single video attachment to the message element.
     * @param {MediaAttachment} attachment Video attachment object
     * @param {number} index Index of the video attachment
     * @returns {JQuery<HTMLElement>} The appended video container element
     */
    function appendVideoAttachment(attachment, index) {
        const template = $('#message_video_template .mes_video_container').clone();
        template.attr('data-index', index);

        const video = template.find('.mes_video');
        video.attr('src', attachment.url);
        video.attr('title', attachment.title || mes.extra.title || '');
        mediaPromises.push(new Promise((resolve) => {
            function onLoad() {
                resolve();
            }
            function onError() {
                video.addClass('error');
                resolve();
            }
            if (video.prop('readyState') >= HTMLMediaElement.HAVE_CURRENT_DATA) {
                onLoad();
            } else {
                video.off('loadeddata').on('loadeddata', onLoad);
                video.off('error').on('error', onError);
            }
        }));

        mediaBlocks.push(template);
        return template;
    }

    /**
     * Appends a single audio attachment to the message element.
     * @param {MediaAttachment} attachment Audio attachment object
     * @param {number} index Index of the audio attachment
     * @returns {JQuery<HTMLElement>} The appended audio container element
     */
    function appendAudioAttachment(attachment, index) {
        const template = $('#message_audio_template .mes_audio_container').clone();
        template.attr('data-index', index);
        const audio = template.find('.mes_audio');
        audio.attr('src', attachment.url);
        audio.attr('title', attachment.title || mes.extra.title || '');

        mediaPromises.push(new Promise((resolve) => {
            function onLoad() {
                resolve();
            }
            function onError() {
                audio.addClass('error');
                resolve();
            }
            if (audio.prop('readyState') >= HTMLMediaElement.HAVE_CURRENT_DATA) {
                onLoad();
            } else {
                audio.off('loadeddata').on('loadeddata', onLoad);
                audio.off('error').on('error', onError);
            }
        }));

        new AudioPlayer(audio.get(0), template.get(0));

        mediaBlocks.push(template);
        return template;
    }

    /**
     * Appends a media attachment to the message element.
     * @param {MediaAttachment} attachment Media attachment object
     * @param {number} index Index of the media attachment
     * @returns {JQuery<HTMLElement>} The appended media container element
     */
    function appendMediaAttachment(attachment, index) {
        if (!attachment.type) {
            attachment.type = MEDIA_TYPE.IMAGE;
        }
        switch (attachment.type) {
            case MEDIA_TYPE.IMAGE:
                return appendImageAttachment(attachment, index);
            case MEDIA_TYPE.VIDEO:
                return appendVideoAttachment(attachment, index);
            case MEDIA_TYPE.AUDIO:
                return appendAudioAttachment(attachment, index);
        }

        console.warn(`Unknown media type: ${attachment.type}, defaulting to image.`, attachment);
        return appendImageAttachment(attachment, index);
    }

    /**
     * Saves the current playback times of media elements in the message.
     * @returns {Map<string, MediaState>} Media playback times by source URL
     */
    function saveMediaStates() {
        const states = new Map();
        const media = mediaWrapper.find('video, audio');
        media.each((_, element) => {
            if (element instanceof HTMLMediaElement) {
                if (!element.currentSrc || element.readyState === HTMLMediaElement.HAVE_NOTHING) {
                    return;
                }
                const state = { currentTime: element.currentTime, paused: element.paused };
                states.set(element.currentSrc, state);
            }
        });
        return states;
    }

    /**
     * Restores the playback times of media elements in the message.
     * @param {Map<string, MediaState>} states Media playback times by source URL
     */
    function restoreMediaStates(states) {
        const media = mediaWrapper.find('video, audio');
        media.each((_, element) => {
            if (element instanceof HTMLMediaElement) {
                const restoreState = () => {
                    if (!states.has(element.currentSrc)) {
                        return;
                    }
                    const state = states.get(element.currentSrc);
                    element.currentTime = state.currentTime;
                    if (!state.paused) {
                        element.play();
                    }
                };
                if (element.readyState < HTMLMediaElement.HAVE_METADATA) {
                    element.addEventListener('loadedmetadata', () => restoreState(), { once: true });
                } else {
                    restoreState();
                }
            }
        });
    }

    // Add media gallery to message
    if (hasMedia && mediaDisplay === MEDIA_DISPLAY.GALLERY) {
        const mediaIndex = getMediaIndex(mes);
        const selectedMedia = mes.extra.media[mediaIndex];

        const galleryControls = $('#message_gallery_controls .mes_img_swipes').clone();
        const counter = galleryControls.find('.mes_img_swipe_counter');
        counter.text(`${mediaIndex + 1}/${mes.extra.media.length}`);

        const template = appendMediaAttachment(selectedMedia, mediaIndex);
        template.addClass('img_swipes');
        template.append(galleryControls);
    }

    // Add media as a list to message
    if (hasMedia && mediaDisplay === MEDIA_DISPLAY.LIST) {
        for (let index = 0; index < mes.extra.media.length; index++) {
            const attachment = mes.extra.media[index];
            appendMediaAttachment(attachment, index);
        }
    }

    // Remove existing file containers
    fileWrapper.empty();

    // Add files to message
    if (hasFiles) {
        for (let index = 0; index < mes.extra.files.length; index++) {
            const file = mes.extra.files[index];
            const template = $('#message_file_template .mes_file_container').clone();
            template.attr('data-index', index);
            template.find('.mes_file_name').text(file.name).attr('title', file.name);
            template.find('.mes_file_size').text(humanFileSize(file.size)).attr('title', file.size);
            fileWrapper.append(template);
        }
    }

    // Early return if no media
    if (!hasMedia) {
        mediaWrapper.empty();
        doAdjustScroll();
        return;
    }

    // TODO: Consider making this awaitable
    Promise.race([Promise.all(mediaPromises), delay(debounce_timeout.short)]).then(() => {
        const states = saveMediaStates();
        mediaWrapper.empty().append(mediaBlocks);
        restoreMediaStates(states);
        doAdjustScroll();
    });
}

/**
 * Adds a download link under each <video> in message HTML. Native video download goes through the
 * browser's download manager, which (notably on Firefox Android) doesn't send the session/basic-auth
 * credentials and fails with 401. The link is handled by the `a[download]` click handler in chats.js,
 * which downloads via an authenticated fetch instead.
 * @param {HTMLElement|JQuery<HTMLElement>} messageElement
 */
function addDownloadToVideos(messageElement) {
    const videos = $(messageElement).find('.mes_text video');
    for (const video of videos.toArray()) {
        if (video.nextElementSibling?.classList.contains('mes_media_download')) {
            continue;
        }
        const src = video.getAttribute('src') || video.querySelector('source[src]')?.getAttribute('src');
        if (!src || /^(blob|data):/i.test(src)) {
            continue;
        }
        const link = document.createElement('a');
        link.classList.add('mes_media_download', 'interactable');
        link.href = src;
        link.setAttribute('download', '');
        link.title = 'Download video';
        link.style.cssText = 'display:inline-block;margin:4px 2px;font-size:0.85em;opacity:0.8;cursor:pointer;';
        link.innerHTML = '<i class="fa-solid fa-download"></i> Download';
        video.insertAdjacentElement('afterend', link);
    }
}

export function addCopyToCodeBlocks(messageElement) {
    addDownloadToVideos(messageElement);
    const codeBlocks = $(messageElement).find('pre code');
    for (let i = 0; i < codeBlocks.length; i++) {
        const block = codeBlocks.get(i);
        // Only run hljs when the code block has an explicit language class (e.g. class="language-python").
        // Without a declared language, hljs.highlightElement() falls back to full auto-detection which
        // probes every registered language — O(N×languages) synchronous work that causes main-thread jank.
        const hasLanguageClass = Array.from(block.classList).some(c => c.startsWith('language-'));
        if (hasLanguageClass) {
            hljs.highlightElement(block);
        }
        // Tool-call blocks are rendered as <details><summary>…</summary><pre><code class="language-json">
        // by tool-calling.js. Skip the copy button for these — they are collapsible JSON payloads, not
        // user-facing code snippets.
        if (block.closest('details') !== null) {
            continue;
        }
        const copyButton = document.createElement('i');
        copyButton.classList.add('fa-solid', 'fa-copy', 'code-copy', 'interactable');
        copyButton.title = 'Copy code';
        block.appendChild(copyButton);
        copyButton.addEventListener('click', function (e) {
            e.stopPropagation();
        });
        copyButton.addEventListener('pointerup', async function () {
            const text = codeBlocks.get(i).textContent;
            await copyText(text);
            toastr.info(t`Copied!`, '', { timeOut: 2000 });
        });
    }
}

/**
 * Shows or hides the Prompt display button
 * @param {ChatMessage} message Message object
 * @param {object} options Options
 * @param {number} [options.messageId] Message ID
 * @param {JQuery<HTMLElement>} [options.messageElement] Message element
 * @return {void}
 */
function updateMessageItemizedPromptButton(message, { messageId = chat.indexOf(message), messageElement = chatElement.find(`.mes[mesid="${messageId}"]`) }) {
    //if we have itemized messages, and the array isn't null..
    if (!message.is_user && Array.isArray(itemizedPrompts) && itemizedPrompts.length > 0) {
        const itemizedPrompt = itemizedPrompts.find(x => Number(x.mesId) === Number(messageId));
        if (itemizedPrompt) {
            messageElement.find('.mes_prompt').show();
        }
    }
}

/**
 * Gets messageFormatting for a ChatMessage object.
 * @param {ChatMessage} message
 * @param {object} options Options
 * @param {number} [options.messageId] Message ID
 * @returns {string} Formatted message HTML
 */
function getMessageTextHTML(message, { messageId = chat.indexOf(message) }) {
    // if mes.extra.uses_system_ui is true, set an override on the sanitizer options
    /** @type {Partial<DOMPurify.Config>} */
    const sanitizerOverrides = message.extra?.uses_system_ui ? { MESSAGE_ALLOW_SYSTEM_UI: true } : {};

    return messageFormatting(
        message.extra?.display_text || message.mes,
        message.name,
        message.is_system,
        message.is_user,
        messageId,
        sanitizerOverrides,
        false,
    );
}

/**
 * Adds a single message to the chat.
 * @param {ChatMessage} mes Message object
 * @param {object} [options] Options
 * @param {string} [options.type=undefined|'swipe'] Deprecated. Use updateMessageElement instead.
 * @param {number} [options.insertAfter=null] Message ID to insert the new message after
 * @param {boolean} [options.scroll=true] Whether to scroll to the new message
 * @param {number} [options.insertBefore=null] Message ID to insert the new message before
 * @param {number} [options.forceId=null] Force the message ID
 * @param {boolean} [options.showSwipes=true] Whether to refresh the swipe buttons.
 * @returns {JQuery<HTMLElement>} The newly added message element
 */
export function addOneMessage(mes, { type = undefined, insertAfter = null, scroll = true, insertBefore = null, forceId = null, showSwipes = true } = {}) {
    // Callers push the new message to chat before calling addOneMessage
    const messageId = (() => {
        if (typeof forceId === 'number') {
            return forceId;
        }
        if (typeof insertBefore === 'number') {
            return insertBefore - 1;
        }
        if (typeof insertAfter === 'number') {
            return insertAfter + 1;
        }
        const index = chat.indexOf(mes);
        if (index !== -1) {
            return index;
        }
        return chat.length - 1;
    })();

    let messageElement;

    if (type === 'swipe') {
        // Forbidden black magic
        // This allows to use "continue" on user messages
        mes.swipe_id ??= 0;
        mes.swipes ??= [mes.mes];
        //This keeps listeners intact.
        messageElement = chatElement.find(`[mesid="${messageId}"]`);
        updateMessageElement(mes, { messageId, messageElement, adjustMediaScroll: scroll ? SCROLL_BEHAVIOR.ADJUST : SCROLL_BEHAVIOR.NONE });
    } else {
        messageElement = updateMessageElement(mes, { messageId, adjustMediaScroll: scroll ? SCROLL_BEHAVIOR.ADJUST : SCROLL_BEHAVIOR.NONE });
        if (typeof insertAfter === 'number' && insertAfter >= 0) {
            const target = chatElement.find(`.mes[mesid="${insertAfter}"]`);
            $(messageElement).insertAfter(target);
        } else if (typeof insertBefore === 'number' && insertBefore >= 0) {
            const target = chatElement.find(`.mes[mesid="${insertBefore}"]`);
            $(messageElement).insertBefore(target);
        } else {
            chatElement.append(messageElement);
        }
    }


    //last_mes should always be updated.
    chatElement.find('.mes').removeClass('last_mes');
    chatElement.find('.mes').last().addClass('last_mes');

    if (showSwipes) refreshSwipeButtons();
    // Don't scroll if not inserting last
    if (!insertAfter && !insertBefore && scroll) {
        scrollChatToBottom({ waitForFrame: true });
    }

    applyCharacterTagsToMessageDivs({ mesIds: messageId });
    updateEditArrowClasses();
    return messageElement;
}

/**
 * Creates the element of a single message as if it were the last message or at forceMesId
 * @param {ChatMessage} mes Message object
 * @param {object} [options] Options
 * @param {number} [options.messageId=chat.length - 1] Force the message ID
 * @param {JQuery<HTMLElement>} [options.messageElement=messageTemplate.clone()] This message element will be updated with the ChatMessage object.
 * @param {SCROLL_BEHAVIOR} [options.adjustMediaScroll=SCROLL_BEHAVIOR.NONE] Scroll behavior option passed to appendMediaToMessage.
 * @returns {JQuery<HTMLElement>} Rendered HTMLElement.
 */
export function updateMessageElement(mes, { messageId = chat.length - 1, messageElement = messageTemplate.clone(), adjustMediaScroll = SCROLL_BEHAVIOR.NONE } = {}) {
    hydrateToolResultMedia(mes);
    ensureMessageMediaIsArray(mes);
    let avatarImg = getThumbnailUrl('persona', user_avatar);

    //for non-user messages
    if (!mes.is_user) {
        if (mes.force_avatar) {
            avatarImg = mes.force_avatar;
        } else if (this_chid === undefined) {
            avatarImg = system_avatar;
        } else if (characters[this_chid] && characters[this_chid].avatar !== 'none') {
            avatarImg = getThumbnailUrl('avatar', characters[this_chid].avatar);
        } else {
            avatarImg = default_avatar;
        }
        //old processing:
        //if message is from system, use the name provided in the message JSONL to proceed,
        //if not system message, use name2 (char's name) to proceed
        //characterName = mes.is_system || mes.force_avatar ? mes.name : name2;
    } else if (mes.is_user && mes.force_avatar) {
        // Special case for persona images.
        avatarImg = mes.force_avatar;
    }
    const momentDate = timestampToMoment(mes.send_date);
    const timestamp = momentDate.isValid() ? momentDate.format('LL LT') : '';
    const messageHTML = getMessageTextHTML(mes, { messageId });
    const bookmarkLink = mes?.extra?.bookmark_link;
    const tokenCount = mes.extra?.token_count;
    const messageCost = formatMessageCost(mes.extra?.message_cost);
    const { timerValue, timerTitle } = formatGenerationTimer(mes.gen_started, mes.gen_finished, mes.extra?.token_count, mes.extra?.reasoning_duration, mes.extra?.time_to_first_token);

    messageElement.attr({
        'mesid': messageId,
        'swipeid': mes.swipe_id ?? 0,
        'ch_name': mes.name,
        'is_user': mes.is_user,
        'is_system': !!mes.is_system,
        'bookmark_link': bookmarkLink,
        'force_avatar': !!mes.force_avatar,
        'timestamp': timestamp,
        // ...(type ?? { type }),
        'type': mes.extra?.type ?? '',
    });
    messageElement.toggleClass('xml-tool-exchange-message', isXmlToolExchangeMessage(mes));

    messageElement.find('.avatar img').attr('src', avatarImg);
    messageElement.find('.ch_name .name_text').text(mes.name);
    messageElement.find('.timestamp').text(timestamp).attr('title', `${mes.extra?.api ? mes.extra.api + ' - ' : ''}${mes.extra?.model ?? ''}`);
    messageElement.find('.mesIDDisplay').text(`#${messageId}`);
    tokenCount && messageElement.find('.tokenCounterDisplay').text(`${tokenCount}t`);
    messageElement.find('.messageCostDisplay').text(messageCost);
    mes.title && messageElement.attr('title', mes.title);
    timerValue && messageElement.find('.mes_timer').attr('title', timerTitle).text(timerValue);
    bookmarkLink && updateBookmarkDisplay(messageElement);

    if (mes.extra?.bias !== '') {
        const bias = messageFormatting(mes.extra?.bias, '', false, false, -1, {}, false);
        messageElement.find('.mes_bias').html(bias);
    }

    updateReasoningUI(messageElement);
    updateNarrativeSeedUI(messageElement, mes);

    if (power_user.timestamp_model_icon && mes.extra?.api) {
        insertSVGIcon(messageElement, mes.extra);
    }

    if (mes.extra?.is_tool_call) {
        messageElement.addClass('tool-call-message');
        messageElement.find('.mes_text').html(getToolCallMessageHtml(mes, messageId));
    } else if (mes.extra?.is_tool_result) {
        messageElement.addClass('tool-result-message');
        renderToolResultText(messageElement.find('.mes_text'), mes, messageId, mes.mes);
        appendMediaToMessage(mes, messageElement);
    } else {
        if (mes?.extra?.isSmallSys === true) {
            messageElement.addClass('smallSysMes');
        }

        appendMediaToMessage(mes, messageElement, adjustMediaScroll);
        messageElement.find('.mes_text').html(messageHTML);
    }

    if (Array.isArray(mes?.extra?.tool_invocations)) {
        messageElement.addClass('toolCall');
    }

    updateMessageItemizedPromptButton(mes, { messageId, messageElement });

    messageElement.find('.avatar img').on('error', function () {
        $(this).hide();
        $(this).parent().html('<div class="missing-avatar fa-solid fa-user-slash"></div>');
    });

    addCopyToCodeBlocks(messageElement);

    // Set the swipes counter for all non-user messages.
    if (!mes.is_user) {
        updateSwipeCounter(messageId, { message: mes, messageElement });
    }

    return messageElement;
}

/**
 * Returns the URL of the avatar for the given character Id.
 * @param {number|string} characterId Character Id
 * @returns {string} Avatar URL
 */
export function getCharacterAvatar(characterId) {
    const character = characters[characterId];
    const avatarImg = character?.avatar;

    if (!avatarImg || avatarImg === 'none') {
        return default_avatar;
    }

    return formatCharacterAvatar(avatarImg);
}

export function formatCharacterAvatar(characterAvatar) {
    return `characters/${characterAvatar}`;
}

/**
 * Formats the title for the generation timer.
 * @param {MessageTimestamp} gen_started Date when generation was started
 * @param {MessageTimestamp} gen_finished Date when generation was finished
 * @param {number} tokenCount Number of tokens generated (0 if not available)
 * @param {number?} [reasoningDuration=null] Reasoning duration (null if no reasoning was done)
 * @param {number?} [timeToFirstToken=null] Time to first token
 * @returns {Object} Object containing the formatted timer value and title
 * @example
 * const { timerValue, timerTitle } = formatGenerationTimer(gen_started, gen_finished, tokenCount);
 * console.log(timerValue); // 1.2s
 * console.log(timerTitle); // Generation queued: 12:34:56 7 Jan 2021\nReply received: 12:34:57 7 Jan 2021\nTime to generate: 1.2 seconds\nToken rate: 5 t/s
 */
function formatGenerationTimer(gen_started, gen_finished, tokenCount, reasoningDuration = null, timeToFirstToken = null) {
    if (!gen_started || !gen_finished) {
        return {};
    }

    const dateFormat = 'HH:mm:ss D MMM YYYY';
    const start = moment(gen_started);
    const finish = moment(gen_finished);
    const seconds = finish.diff(start, 'seconds', true);
    const timerValue = `${seconds.toFixed(1)}s`;
    const timerTitle = [
        `Generation queued: ${start.format(dateFormat)}`,
        `Reply received: ${finish.format(dateFormat)}`,
        `Time to generate: ${seconds} seconds`,
        timeToFirstToken ? `Time to first token: ${timeToFirstToken / 1000} seconds` : '',
        reasoningDuration > 0 ? `Time to think: ${reasoningDuration / 1000} seconds` : '',
        tokenCount > 0 ? `Token rate: ${Number(tokenCount / seconds).toFixed(3)} t/s` : '',
    ].filter(x => x).join('\n').trim();

    if (isNaN(seconds) || seconds < 0) {
        return { timerValue: '', timerTitle };
    }

    return { timerValue, timerTitle };
}

/**
 * Formats a message cost for display in the chat metadata row.
 * @param {number|string|null|undefined} cost Message cost
 * @returns {string}
 */
function formatMessageCost(cost) {
    if (typeof cost === 'number' && Number.isFinite(cost)) {
        if (cost === 0) {
            return '0¢';
        }
        const cents = Math.abs(cost) * 100;
        const integerDigits = cents < 1 ? 1 : Math.floor(Math.log10(cents)) + 1;
        const decimalPlaces = Math.max(0, 4 - integerDigits);
        const multiplier = Math.pow(10, decimalPlaces);
        const centsVal = Math.ceil(cents * multiplier) / multiplier;
        return `${cost < 0 ? '-' : ''}${Number(centsVal.toFixed(decimalPlaces))}¢`;
    }

    return '';
}

function cancelPendingScrollChatToBottom() {
    if (pendingScrollChatToBottomRequestId === null) return;
    cancelAnimationFrame(pendingScrollChatToBottomRequestId);
    pendingScrollChatToBottomRequestId = null;
}

/**
 * Scrolls the chat to the bottom if configured to do so.
 * @param {object} [options] Options
 * @param {boolean} [options.waitForFrame] If true, waits for the animation frame before scrolling
 */
export function scrollChatToBottom({ waitForFrame } = {}) {
    if (!power_user.auto_scroll_chat_to_bottom) {
        return;
    }

    const doScroll = () => {
        let position = chatElement[0].scrollHeight;

        if (power_user.waifuMode) {
            const lastMessage = chatElement.find('.mes').last();
            if (lastMessage.length) {
                const lastMessagePosition = lastMessage.position().top;
                position = chatElement.scrollTop() + lastMessagePosition;
            }
        }

        chatElement.scrollTop(position);
        pendingScrollChatToBottomRequestId = null;
    };

    // Do not check truthiness. A request ID can loop to zero.
    cancelPendingScrollChatToBottom();

    if (!waitForFrame) {
        doScroll();
        return;
    }

    // This prevents layout thrashing.
    // https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame#return_value
    // https://gist.github.com/paulirish/5d52fb081b3570c81e3a#file-what-forces-layout-md
    pendingScrollChatToBottomRequestId = requestAnimationFrame(() => doScroll());
}

/**
 * @deprecated Function is not needed anymore, as the new signature of substituteParams is more flexible.
 *
 * Substitutes {{macro}} parameters in a string.
 * @returns {string} The string with substituted parameters.
 */
export function substituteParamsExtended(content, additionalMacro = {}, postProcessFn = (x) => x) {
    return substituteParams(content, { dynamicMacros: additionalMacro, postProcessFn });
}

/**
 * Substitutes {{macro}} parameters in a string.
 * @param {string} content - The string to substitute parameters in.
 * @param {string} [_name1] - The name of the user. Uses global name1 if not provided.
 * @param {string} [_name2] - The name of the character. Uses global name2 if not provided.
 * @param {string} [_original] - The original message for {{original}} substitution.
 * @param {string} [_group] - The group members list for {{group}} substitution.
 * @param {boolean} [_replaceCharacterCard] - Whether to replace character card macros.
 * @param {Record<string,any>} [additionalMacro] - Additional environment variables for substitution.
 * @param {(x: string) => string} [postProcessFn] - Post-processing function for each substituted macro.
 * @returns {string} The string with substituted parameters.
 */
export function substituteParamsLegacy(content, _name1, _name2, _original, _group, _replaceCharacterCard = true, additionalMacro = {}, postProcessFn = (x) => x) {
    if (!content) {
        return '';
    }

    // If experimental macro engine is enabled, use it. This code will be cleaned up in the future.
    if (power_user?.experimental_macro_engine) {
        return substituteParams(content, {
            name1Override: _name1,
            name2Override: _name2,
            original: _original,
            groupOverride: _group,
            replaceCharacterCard: _replaceCharacterCard ?? true,
            dynamicMacros: additionalMacro ?? {},
            postProcessFn: postProcessFn ?? ((x) => x),
        });
    }

    // Try to roughly detect experimental macro features to show the onboarding if needed.
    // This does not have to be 100% accurate, only best effort what we can quickly check.
    // Only do this if the warning wasn't shown yet, to prevent needless regex checks.
    if (accountStorage.getItem('slash_command_experimental_engine_warning_shown') !== 'true') {
        let feature = /** @type {string|null} */ (null);
        if (/{{\s*if/.test(content)) feature = '{{if}} macro';
        else if (/{{\s*\//.test(content)) feature = 'scoped macro';
        else if (/{{\s*[!?~#/]/.test(content)) feature = 'macro flags';
        else if (/{{\s*[.$]/.test(content)) feature = 'variable shorthands';
        else if (/\{\{(?:(?!\}\}).)*\{\{(?=[\s\S]*?\}\}[\s\S]*?\}\})/.test(content)) feature = 'nested macro';
        else if (/{{(?:greeting|charFirstMessage)(?:::\d+)?}}/i.test(content)) feature = 'greeting macro';

        if (feature) void onboardingExperimentalMacroEngine(feature);
    }

    const environment = {};

    if (typeof _original === 'string') {
        let originalSubstituted = false;
        environment.original = () => {
            if (originalSubstituted) {
                return '';
            }

            originalSubstituted = true;
            return _original;
        };
    }

    const getGroupValue = (includeMuted) => {
        if (typeof _group === 'string') {
            return _group;
        }

        if (selected_group) {
            const members = groups.find(x => x.id === selected_group)?.members;
            /** @type {string[]} */
            const disabledMembers = groups.find(x => x.id === selected_group)?.disabled_members ?? [];
            const isMuted = x => includeMuted ? true : !disabledMembers.includes(x);
            const names = Array.isArray(members)
                ? members.filter(isMuted).map(m => characters.find(c => c.avatar === m)?.name).filter(Boolean).join(', ')
                : '';
            return names;
        } else {
            return _name2 ?? name2;
        }
    };

    const getNotCharValue = () => {
        const currentUser = _name1 ?? name1;
        const currentSpeaker = _name2 ?? name2;

        // Single character chat
        if (!selected_group) {
            return currentUser;
        }

        // Group chat
        const members = groups.find(x => x.id === selected_group)?.members;

        if (!Array.isArray(members)) {
            return currentUser;
        }

        const memberNames = members
            .map(m => characters.find(c => c.avatar === m)?.name)
            .filter(Boolean); // Filter out any null/undefined names

        // Filter out the current speaker and add the user
        const otherMembers = memberNames.filter(name => name !== currentSpeaker);
        otherMembers.push(currentUser);

        return otherMembers.join(', ');
    };

    if (_replaceCharacterCard) {
        const fields = getCharacterCardFields();
        environment.charPrompt = fields.system || '';
        environment.charInstruction = environment.charJailbreak = fields.jailbreak || '';
        environment.description = fields.description || '';
        environment.personality = fields.personality || '';
        environment.scenario = fields.scenario || '';
        environment.persona = fields.persona || '';
        environment.mesExamples = () => {
            const isInstruct = power_user.instruct.enabled && main_api !== 'openai';
            const mesExamplesArray = parseMesExamples(fields.mesExamples, isInstruct);
            if (isInstruct) {
                const instructExamples = formatInstructModeExamples(mesExamplesArray, name1, name2);
                return instructExamples.join('');
            }
            return mesExamplesArray.join('');
        };
        environment.mesExamplesRaw = fields.mesExamples || '';
        environment.charVersion = fields.version || '';
        environment.char_version = fields.version || '';
        environment.charDepthPrompt = fields.charDepthPrompt || '';
        environment.creatorNotes = fields.creatorNotes || '';
    }

    // Must be substituted last so that they're replaced inside {{description}}
    environment.user = _name1 ?? name1;
    environment.char = _name2 ?? name2;
    environment.group = environment.charIfNotGroup = getGroupValue(true);
    environment.groupNotMuted = getGroupValue(false);
    environment.notChar = getNotCharValue();
    environment.model = getGeneratingModel();

    if (additionalMacro && typeof additionalMacro === 'object') {
        Object.assign(environment, additionalMacro);
    }

    return evaluateMacros(content, environment, postProcessFn);
}

/** @typedef {import('./scripts/macros/engine/MacroRegistry.js').MacroHandler} MacroHandler */

/**
 * Substitutes {{macros}} in a string using the new macro engine.
 *
 * This will replace all registered macros and dynamic additional macros as environment context.
 *
 * @param {string} content - The string to substitute parameters in.
 * @param {Object} [options={}] - Options for the substitution.
 * @param {string} [options.name1Override] - The name of the user. Uses global name1 if not provided.
 * @param {string} [options.name2Override] - The name of the character. Uses global name2 if not provided.
 * @param {string} [options.original] - The original message for {{original}} substitution.
 * @param {string} [options.groupOverride] - The group members list for {{group}} substitution.
 * @param {boolean} [options.replaceCharacterCard=true] - Whether to replace character card macros.
 * @param {Record<string, import('./scripts/macros/engine/MacroEnv.types.js').DynamicMacroValue>} [options.dynamicMacros={}] - Additional environment variables as dynamic macros for substitution. Registered as macro functions.
 * @param {(x: string) => string} [options.postProcessFn=(x) => x] - Post-processing function for each substituted macro.
 * @returns {string} The string with substituted parameters.
 */
export function substituteParams(content, options = {}) {
    if (!content) return '';

    if (typeof content !== 'string') {
        console.warn('substituteParams: content will be coerced to string', content);
        content = String(content);
    }

    // Handle legacy signature calls to substituteParams
    // We'll simply re-route them to a temporary legacy function. In the future, we'll remove this and cleanly build the options object ourselves.
    const isOptionsObject = options && typeof options === 'object' && !Array.isArray(options);
    if (!isOptionsObject) {
        return substituteParamsLegacy.call(this, ...arguments);
    }

    // Keep the new macro engine behind a feature switch for now
    if (!power_user?.experimental_macro_engine) {
        return substituteParamsLegacy(content, options.name1Override, options.name2Override, options.original, options.groupOverride, options.replaceCharacterCard, options.dynamicMacros, options.postProcessFn);
    }

    const ctx = /** @type {import('./scripts/macros/engine/MacroEnvBuilder.js').MacroEnvRawContext} */ ({
        content,
        name1Override: options.name1Override,
        name2Override: options.name2Override,
        original: options.original,
        groupOverride: options.groupOverride,
        replaceCharacterCard: options.replaceCharacterCard ?? true,
        dynamicMacros: options.dynamicMacros ?? {},
        postProcessFn: options.postProcessFn ?? ((x) => x),
    });

    const env = MacroEnvBuilder.buildFromRawEnv(ctx);
    const result = MacroEngine.evaluate(content, env);
    return result;
}


/**
 * Gets stopping sequences for the prompt.
 * @param {boolean} isImpersonate A request is made to impersonate a user
 * @param {boolean} isContinue A request is made to continue the message
 * @param {string} [api] Optional API name to get API-specific stopping sequences for
 * @returns {string[]} Array of stopping strings
 */
export function getStoppingStrings(isImpersonate, isContinue, api = main_api) {
    // Only custom stop strings apply to Chat Completion
    if (api === 'openai') {
        return getCustomStoppingStrings();
    }

    const result = [];

    if (power_user.context.names_as_stop_strings) {
        const charString = `\n${name2}:`;
        const userString = `\n${name1}:`;
        result.push(isImpersonate ? charString : userString);

        result.push(userString);

        if (isContinue && Array.isArray(chat) && chat[chat.length - 1]?.is_user) {
            result.push(charString);
        }

        // Add group members as stopping strings if generating for a specific group member or user. (Allow slash commands to work around name stopping string restrictions)
        if (selected_group && (name2 || isImpersonate)) {
            const group = groups.find(x => x.id === selected_group);

            if (group && Array.isArray(group.members)) {
                const names = group.members
                    .map(x => characters.find(y => y.avatar == x))
                    .filter(x => x && x.name && x.name !== name2)
                    .map(x => `\n${x.name}:`);
                result.push(...names);
            }
        }
    }

    result.push(...getInstructStoppingSequences());
    result.push(...getCustomStoppingStrings());

    if (power_user.single_line) {
        result.unshift('\n');
    }

    return result.filter(x => x).filter(onlyUnique);
}

/**
 * Background generation based on the provided prompt.
 * @typedef {object} GenerateQuietPromptParams
 * @prop {string} [quietPrompt] Instruction prompt for the AI
 * @prop {boolean} [quietToLoud] Whether the message should be sent in a foreground (loud) or background (quiet) mode
 * @prop {boolean} [skipWIAN] Whether to skip addition of World Info and Author's Note into the prompt
 * @prop {string} [quietImage] Image to use for the quiet prompt
 * @prop {string} [quietName] Name to use for the quiet prompt (defaults to "System:")
 * @prop {number} [responseLength] Maximum response length. If unset, the global default value is used.
 * @prop {number} [forceChId] Character ID to use for this generation run. Works in groups only.
 * @prop {object} [jsonSchema] JSON schema to use for the structured generation. Usually requires a special instruction.
 * @prop {boolean} [removeReasoning] Parses and removes the reasoning block according to reasoning format preferences
 * @prop {boolean} [trimToSentence] Whether to trim the response to the last complete sentence
 * @param {GenerateQuietPromptParams} params Parameters for the quiet prompt generation
 * @returns {Promise<string>} Generated text. If using structured output, will contain a serialized JSON object.
 */
export async function generateQuietPrompt({ quietPrompt = '', quietToLoud = false, skipWIAN = false, quietImage = null, quietName = null, responseLength = null, forceChId = null, jsonSchema = null, removeReasoning = true, trimToSentence = false } = {}) {
    if (arguments.length > 0 && typeof arguments[0] !== 'object') {
        console.trace('generateQuietPrompt called with positional arguments. Please use an object instead.');
        [quietPrompt, quietToLoud, skipWIAN, quietImage, quietName, responseLength, forceChId, jsonSchema] = arguments;
    }

    const responseLengthCustomized = typeof responseLength === 'number' && responseLength > 0;
    let eventHook = () => { };
    try {
        /** @type {GenerateOptions} */
        const generateOptions = {
            quiet_prompt: quietPrompt ?? '',
            quietToLoud: quietToLoud ?? false,
            skipWIAN: skipWIAN ?? false,
            force_name2: true,
            quietImage: quietImage ?? null,
            quietName: quietName ?? null,
            force_chid: forceChId ?? null,
            jsonSchema: jsonSchema ?? null,
        };
        if (responseLengthCustomized) {
            TempResponseLength.save(main_api, responseLength);
            eventHook = TempResponseLength.setupEventHook(main_api);
        }
        let result = await Generate('quiet', generateOptions);
        result = trimToSentence ? trimToEndSentence(result) : result;
        result = removeReasoning ? removeReasoningFromString(result) : result;
        return result;
    } finally {
        if (responseLengthCustomized && TempResponseLength.isCustomized()) {
            TempResponseLength.restore(main_api);
            TempResponseLength.removeEventHook(main_api, eventHook);
        }
    }
}

/**
 * Executes slash commands and returns the new text and whether the generation was interrupted.
 * @param {string} message Text to be sent
 * @returns {Promise<boolean>} Whether the message sending was interrupted
 */
export async function processCommands(message) {
    if (!message || !message.trim().startsWith('/')) {
        return false;
    }
    await executeSlashCommandsOnChatInput(message, {
        clearChatInput: true,
    });
    return true;
}

/**
 * Extracts the contents of bias macros from a message.
 * @param {string} message Message text
 * @returns {string} Message bias extracted from the message (or an empty string if not found)
 */
export function extractMessageBias(message) {
    if (!message) {
        return '';
    }

    try {
        const biasHandlebars = Handlebars.create();
        const biasMatches = [];
        biasHandlebars.registerHelper('bias', function (text) {
            biasMatches.push(text);
            return '';
        });
        const template = biasHandlebars.compile(message);
        template({});

        if (biasMatches && biasMatches.length > 0) {
            return ` ${biasMatches.join(' ')}`;
        }

        return '';
    } catch {
        return '';
    }
}

/**
 * Removes impersonated group member lines from the group member messages.
 * Doesn't do anything if group reply trimming is disabled.
 * @param {string} getMessage Group message
 * @returns Cleaned-up group message
 */
function cleanGroupMessage(getMessage) {
    if (power_user.disable_group_trimming) {
        return getMessage;
    }

    const group = groups.find((x) => x.id == selected_group);

    if (group && Array.isArray(group.members) && group.members) {
        for (let member of group.members) {
            const character = characters.find(x => x.avatar == member);

            if (!character) {
                continue;
            }

            const name = character.name;

            // Skip current speaker.
            if (name === name2) {
                continue;
            }

            const regex = new RegExp(`(^|\n)${escapeRegex(name)}:`);
            const nameMatch = getMessage.match(regex);
            if (nameMatch) {
                getMessage = getMessage.substring(0, nameMatch.index);
            }
        }
    }
    return getMessage;
}

function addPersonaDescriptionExtensionPrompt(includePersona = true) {
    const INJECT_TAG = 'PERSONA_DESCRIPTION';
    setExtensionPrompt(INJECT_TAG, '', extension_prompt_types.IN_PROMPT, 0);

    if (!includePersona || !power_user.persona_description || power_user.persona_description_position === persona_description_positions.NONE) {
        return;
    }

    const promptPositions = [persona_description_positions.BOTTOM_AN, persona_description_positions.TOP_AN];

    if (promptPositions.includes(power_user.persona_description_position) && shouldWIAddPrompt) {
        const originalAN = extension_prompts[NOTE_MODULE_NAME].value;
        const ANWithDesc = power_user.persona_description_position === persona_description_positions.TOP_AN
            ? `${power_user.persona_description}\n${originalAN}`
            : `${originalAN}\n${power_user.persona_description}`;

        setExtensionPrompt(NOTE_MODULE_NAME, ANWithDesc, chat_metadata[metadata_keys.position], chat_metadata[metadata_keys.depth], extension_settings.note.allowWIScan, chat_metadata[metadata_keys.role]);
    }

    if (power_user.persona_description_position === persona_description_positions.AT_DEPTH) {
        setExtensionPrompt(INJECT_TAG, power_user.persona_description, extension_prompt_types.IN_CHAT, power_user.persona_description_depth, true, power_user.persona_description_role);
    }
}

/**
 * Returns all extension prompts combined.
 * @returns {Promise<string>} Combined extension prompts
 */
async function getAllExtensionPrompts() {
    const values = [];

    for (const prompt of Object.values(extension_prompts)) {
        const value = prompt?.value?.trim();

        if (!value) {
            continue;
        }

        const hasFilter = typeof prompt.filter === 'function';
        if (hasFilter && !await prompt.filter()) {
            continue;
        }

        values.push(value);
    }

    return substituteParams(values.join('\n'));
}

/**
 * Wrapper to fetch extension prompts by module name
 * @param {string} moduleName Module name
 * @returns {Promise<string>} Extension prompt
 */
export async function getExtensionPromptByName(moduleName) {
    if (!moduleName) {
        return '';
    }

    const prompt = extension_prompts[moduleName];

    if (!prompt) {
        return '';
    }

    const hasFilter = typeof prompt.filter === 'function';

    if (hasFilter && !await prompt.filter()) {
        return '';
    }

    return substituteParams(prompt.value);
}

/**
 * Gets the maximum depth of extension prompts.
 * @returns {number} Maximum depth of extension prompts
 */
export function getExtensionPromptMaxDepth() {
    return MAX_INJECTION_DEPTH;
    /*
    const prompts = Object.values(extension_prompts);
    const maxDepth = Math.max(...prompts.map(x => x.depth ?? 0));
    // Clamp to 1 <= depth <= MAX_INJECTION_DEPTH
    return Math.max(Math.min(maxDepth, MAX_INJECTION_DEPTH), 1);
    */
}

/**
 * Returns the extension prompt for the given position, depth, and role.
 * If multiple prompts are found, they are joined with a separator.
 * @param {number} [position] Position of the prompt
 * @param {number} [depth] Depth of the prompt
 * @param {string} [separator] Separator for joining multiple prompts
 * @param {number} [role] Role of the prompt
 * @param {boolean} [wrap] Wrap start and end with a separator
 * @returns {Promise<string>} Extension prompt
 */
export async function getExtensionPrompt(position = extension_prompt_types.IN_PROMPT, depth = undefined, separator = '\n', role = undefined, wrap = true) {
    const filterByFunction = async (prompt) => {
        const hasFilter = typeof prompt.filter === 'function';
        if (hasFilter && !await prompt.filter()) {
            return false;
        }
        return true;
    };
    const promptPromises = Object.keys(extension_prompts)
        .sort()
        .map((x) => extension_prompts[x])
        .filter(x => x.position == position && x.value)
        .filter(x => depth === undefined || x.depth === undefined || x.depth === depth)
        .filter(x => role === undefined || x.role === undefined || x.role === role)
        .filter(filterByFunction);
    const prompts = await Promise.all(promptPromises);

    let values = prompts.map(x => x.value.trim()).join(separator);
    if (wrap && values.length && !values.startsWith(separator)) {
        values = separator + values;
    }
    if (wrap && values.length && !values.endsWith(separator)) {
        values = values + separator;
    }
    if (values.length) {
        values = substituteParams(values);
    }
    return values;
}

/**
 * Base chat replacement function for character card fields.
 * 1. Substitutes macros using substituteParams.
 * 2. Collapses newlines if enabled in power user settings.
 * 3. Removes carriage return characters.
 * @param {string} value Input string
 * @param {string?} name1Override Override for name1
 * @param {string?} name2Override Override for name2
 * @returns {string} Processed string
 */
export function baseChatReplace(value, name1Override = null, name2Override = null) {
    if (typeof value === 'string' && value.length > 0) {
        value = substituteParams(value, { name1Override, name2Override, replaceCharacterCard: false });

        if (power_user.collapse_newlines) {
            value = collapseNewlines(value);
        }

        value = value.replace(/\r/g, '');
    }
    return value;
}

/**
 * @typedef {Object} CharacterCardFields
 * @property {string} system System prompt
 * @property {string} mesExamples Message examples
 * @property {string} description Description
 * @property {string} personality Personality
 * @property {string} persona Persona
 * @property {string} scenario Scenario
 * @property {string} jailbreak Jailbreak instructions
 * @property {string} version Character version
 * @property {string} charDepthPrompt Character depth note
 * @property {string} creatorNotes Character creator notes
 * @property {string} firstMessage Character first message / greeting
 * @property {string[]} alternateGreetings Character alternate greetings
 */

/**
 * Helper to create an object with lazy, memoized getters from a map of field resolvers.
 * @param {Record<string, () => string|string[]>} resolvers Map of field names to resolver functions
 * @returns {CharacterCardFields} Object with lazy getters
 */
export function createLazyFields(resolvers) {
    const result = /** @type {CharacterCardFields} */ ({});
    for (const [key, resolver] of Object.entries(resolvers)) {
        let cached;
        let resolved = false;
        Object.defineProperty(result, key, {
            get() {
                if (!resolved) {
                    cached = resolver();
                    resolved = true;
                }
                return cached;
            },
            enumerable: true,
            configurable: true,
        });
    }
    return result;
}

/**
 * Returns the character card fields for the current character as lazy getters.
 * Each field is only processed (baseChatReplace) when first accessed.
 * @param {Object} [options={}]
 * @param {number} [options.chid] Optional character index
 * @param {string|null} [options.name1Override] Optional override for {{user}}
 * @param {string|null} [options.name2Override] Optional override for {{char}}
 * @returns {CharacterCardFields} Character card fields with lazy evaluation
 */
export function getCharacterCardFieldsLazy({ chid = undefined, name1Override = null, name2Override = null } = {}) {
    const currentChid = chid ?? this_chid;
    const character = characters[currentChid];

    // For group chats, we need to check if group cards should be used
    const useGroupCards = selected_group && character;
    const groupCardsLazy = useGroupCards ? getGroupCharacterCardsLazy(selected_group, Number(currentChid)) : null;

    /** @type {Record<string, () => string|string[]>} */
    const resolvers = {
        persona: () => baseChatReplace(power_user.persona_description?.trim()),
        system: () => {
            if (!character) return '';
            const systemPrompt = chat_metadata.system_prompt || character.data?.system_prompt || '';
            return power_user.prefer_character_prompt ? baseChatReplace(systemPrompt.trim(), name1Override, name2Override) : '';
        },
        jailbreak: () => {
            if (!character) return '';
            return power_user.prefer_character_jailbreak ? baseChatReplace(character.data?.post_history_instructions?.trim(), name1Override, name2Override) : '';
        },
        version: () => character?.data?.character_version ?? '',
        charDepthPrompt: () => {
            if (!character) return '';
            return baseChatReplace(character.data?.extensions?.depth_prompt?.prompt?.trim(), name1Override, name2Override);
        },
        creatorNotes: () => {
            if (!character) return '';
            return baseChatReplace(character.data?.creator_notes?.trim(), name1Override, name2Override);
        },
        // These four fields may be overridden by group cards
        description: () => {
            if (groupCardsLazy) return groupCardsLazy.description;
            if (!character) return '';
            return baseChatReplace(character.description?.trim(), name1Override, name2Override);
        },
        personality: () => {
            if (groupCardsLazy) return groupCardsLazy.personality;
            if (!character) return '';
            return baseChatReplace(character.personality?.trim(), name1Override, name2Override);
        },
        scenario: () => {
            if (groupCardsLazy) return groupCardsLazy.scenario;
            if (!character) return '';
            const scenarioText = chat_metadata.scenario || character.scenario || '';
            return baseChatReplace(scenarioText.trim(), name1Override, name2Override);
        },
        mesExamples: () => {
            if (groupCardsLazy) return groupCardsLazy.mesExamples;
            if (!character) return '';
            const exampleDialog = chat_metadata.mes_example || character.mes_example || '';
            return baseChatReplace(exampleDialog.trim(), name1Override, name2Override);
        },
        firstMessage: () => {
            if (!character) return '';
            const firstMes = character.first_mes?.trim() || '';
            return baseChatReplace(firstMes, name1Override, name2Override);
        },
        alternateGreetings: () => {
            if (!character) return [];
            const altGreetings = character.data?.alternate_greetings;
            if (!Array.isArray(altGreetings)) return [];
            return altGreetings.map(greeting => baseChatReplace(greeting?.trim(), name1Override, name2Override));
        },
    };

    return createLazyFields(resolvers);
}

/**
 * Returns the character card fields for the current character.
 * @param {Object} [options={}]
 * @param {number} [options.chid] Optional character index
 * @param {string|null} [options.name1Override] Optional override for {{user}}
 * @param {string|null} [options.name2Override] Optional override for {{char}}
 * @returns {CharacterCardFields} Character card fields
 */
export function getCharacterCardFields({ chid = undefined, name1Override = null, name2Override = null } = {}) {
    const lazy = getCharacterCardFieldsLazy({ chid, name1Override, name2Override });

    // Resolve all lazy fields into a plain object
    return {
        system: lazy.system,
        mesExamples: lazy.mesExamples,
        description: lazy.description,
        personality: lazy.personality,
        persona: lazy.persona,
        scenario: lazy.scenario,
        jailbreak: lazy.jailbreak,
        version: lazy.version,
        charDepthPrompt: lazy.charDepthPrompt,
        creatorNotes: lazy.creatorNotes,
        firstMessage: lazy.firstMessage,
        alternateGreetings: lazy.alternateGreetings,
    };
}

/**
 * Parses an examples string.
 * @param {string} examplesStr
 * @returns {string[]} Examples array with block heading
 */
export function parseMesExamples(examplesStr, isInstruct) {
    if (!examplesStr || examplesStr.length === 0 || examplesStr === '<START>') {
        return [];
    }

    if (!examplesStr.startsWith('<START>')) {
        examplesStr = '<START>\n' + examplesStr.trim();
    }

    const exampleSeparator = power_user.context.example_separator ? `${substituteParams(power_user.context.example_separator)}\n` : '';
    const blockHeading = (main_api === 'openai' || isInstruct) ? '<START>\n' : exampleSeparator;
    const splitExamples = examplesStr.split(/<START>/gi).slice(1).map(block => `${blockHeading}${block.trim()}\n`);

    return splitExamples;
}

export function isStreamingEnabled() {
    return (
        (main_api == 'openai' &&
            oai_settings.stream_openai &&
            !(oai_settings.chat_completion_source == chat_completion_sources.OPENAI && ['o1-2024-12-17', 'o1'].includes(oai_settings.openai_model))
        )
        || (main_api == 'kobold' && kai_settings.streaming_kobold && kai_flags.can_use_streaming)
        || (main_api == 'novel' && nai_settings.streaming_novel)
        || (main_api == 'textgenerationwebui' && textgen_settings.streaming));
}

function showStopButton() {
    $('#mes_stop').css({ 'display': 'flex' });
}

function hideStopButton() {
    // prevent NOOP, because hideStopButton() gets called multiple times
    if ($('#mes_stop').css('display') !== 'none') {
        $('#mes_stop').css({ 'display': 'none' });
        eventSource.emit(event_types.GENERATION_ENDED, chat.length);
    }
}

function setWorkspaceGenerationUi(processor) {
    if (processor) {
        streamingProcessor = processor;
        abortController = processor.abortController;
        is_send_press = true;
        if (processor.type === 'swipe') {
            swipeState = SWIPE_STATE.SWIPING;
            document.body.dataset.swiping = 'true';
        }
        showStopButton();
        hideSwipeButtons({ hideCounters: true });
        document.body.dataset.generating = 'true';
        return;
    }

    streamingProcessor = null;
    abortController = new AbortController();
    is_send_press = false;
    $('#mes_stop').css({ display: 'none' });
    showSwipeButtons({ updateCounters: true, fade: false });
    delete document.body.dataset.generating;
    setGenerationProgress(0);
}

function canDetachWorkspaceGenerationType(type) {
    return isChatWorkspaceChild()
        && getChatWorkspaceSessionId()
        && !selected_group
        && ['normal', 'swipe'].includes(type);
}

function registerWorkspaceStreamingProcessor(processor) {
    const sessionId = getChatWorkspaceSessionId();
    if (!canDetachWorkspaceGenerationType(processor.type)) return;

    processor.workspaceSessionId = sessionId;
    processor.workspaceDetachable = true;
    workspaceStreamingProcessors.set(sessionId, processor);
    chatSaveDirty = true;
    notifyWorkspaceState(getWorkspaceChatState({ status: 'generating', canNavigateWhileGenerating: true }));
}

function releaseWorkspaceStreamingProcessor(processor) {
    const sessionId = processor?.workspaceSessionId;
    if (!sessionId || workspaceStreamingProcessors.get(sessionId) !== processor) return;
    workspaceStreamingProcessors.delete(sessionId);
    processor.workspaceDetachable = false;
    if (sessionId === getChatWorkspaceSessionId()) {
        notifyWorkspaceState(getWorkspaceChatState({ status: 'idle', canNavigateWhileGenerating: false }));
    }
}

async function pauseWorkspaceGeneration(sessionId = getChatWorkspaceSessionId()) {
    const processor = workspaceStreamingProcessors.get(sessionId);
    if (!processor) return false;
    if (!processor.canDetachWorkspaceOutput()) {
        throw new Error('Generation is finishing and cannot switch chats yet.');
    }
    await processor.pauseWorkspaceOutput();
    if (streamingProcessor === processor) {
        if (processor.type === 'swipe') {
            swipeState = SWIPE_STATE.NONE;
            delete document.body.dataset.swiping;
        }
        setWorkspaceGenerationUi(null);
    }
    return true;
}

async function flushWorkspacePendingChat() {
    await pendingWorkspaceChatEvents;
    if (workspaceStreamingProcessors.has(getChatWorkspaceSessionId())) {
        if (chatSaveDirty) {
            await saveChatConditional();
        }
    } else {
        await flushPendingChatSave();
    }
    // A queued save must not run after the next activation replaces the chat
    // globals it would capture.
    await chatSaveQueue;
    setWorkspaceChatSnapshot(getWorkspaceChatIdentity(), chat_metadata, chat);
}

async function resumeWorkspaceGeneration(sessionId = getChatWorkspaceSessionId()) {
    const processor = workspaceStreamingProcessors.get(sessionId);
    if (!processor) {
        if (!streamingProcessor) setWorkspaceGenerationUi(null);
        return false;
    }
    setWorkspaceGenerationUi(processor);
    await processor.resumeWorkspaceOutput();
    return true;
}

class StreamingProcessor {
    /**
     * Creates a new streaming processor.
     * @param {string} type Generation type
     * @param {string} type Generation type
     * @param {object} generateOptions The options object from the Generate function call.
     * @param {boolean} dryRun Whether this is a dry run.
     * @param {Date} timeStarted Date when generation was started
     * @param {string} continueMessage Previous message if the type is 'continue'
     * @param {PromptReasoning} promptReasoning Prompt reasoning instance
     */
    constructor(type, generateOptions, dryRun, timeStarted, continueMessage, promptReasoning) {
        this.result = '';
        this.messageId = -1;
        /** @type {HTMLElement} */
        this.messageDom = null;
        /** @type {HTMLElement} */
        this.messageTextDom = null;
        /** @type {HTMLElement} */
        this.messageTimerDom = null;
        /** @type {HTMLElement} */
        this.messageTokenCounterDom = null;
        /** @type {HTMLElement} */
        this.messageCostDom = null;
        /** @type {HTMLTextAreaElement} */
        this.sendTextarea = document.querySelector('#send_textarea');
        this.type = type;
        this.generateOptions = generateOptions;
        this.dryRun = dryRun;
        this.force_name2 = generateOptions.force_name2;
        this.isStopped = false;
        this.isFinished = false;
        this.generator = this.nullStreamingGeneration;
        this.abortController = new AbortController();
        this.firstMessageText = '...';
        this.timeStarted = timeStarted;
        /** @type {number?} */
        this.timeToFirstToken = null;
        this.createdAt = new Date();
        this.continueMessage = type === 'continue' ? continueMessage : '';
        this.swipes = [];
        /** @type {import('./scripts/logprobs.js').TokenLogprobs[]} */
        this.messageLogprobs = [];
        this.jspaceCapture = null;
        this.toolCalls = [];
        // Initialize reasoning in its own handler
        this.reasoningHandler = new ReasoningHandler(timeStarted);
        /** @type {PromptReasoning} */
        this.promptReasoning = promptReasoning;
        /** @type {string[]} */
        this.images = [];
        /** @type {string?} */
        this.reasoningSignature = null;
        /** @type {number|string|null} */
        this.messageCost = null;
        /** @type {{ cost: number|string|null, energy: object|null } | null} */
        this.providerReport = null;
        this.workspaceSessionId = null;
        this.workspaceDetachable = false;
        this.workspaceOutputPaused = false;
        this.workspaceFinalizing = false;
        this.workspaceStreamSettled = false;
        this.workspaceNeedsCatchUp = false;
        this.workspaceReasoning = null;
        this.workspacePresentation = Promise.resolve();
        this.workspaceResumeWaiters = [];
        this.workspacePrepared = false;
    }

    canDetachWorkspaceOutput() {
        return this.workspaceDetachable && !this.isStopped && !this.workspaceFinalizing;
    }

    #queueWorkspacePresentation(callback) {
        const presentation = this.workspacePresentation.then(callback, callback);
        this.workspacePresentation = presentation.catch(() => {});
        return presentation;
    }

    async pauseWorkspaceOutput() {
        if (!this.canDetachWorkspaceOutput()) return;
        this.workspaceOutputPaused = true;
        await this.workspacePresentation;
        this.messageDom = null;
        this.messageTextDom = null;
        this.messageTimerDom = null;
        this.messageTokenCounterDom = null;
        this.messageCostDom = null;
        this.reasoningHandler.messageDom = null;
        this.reasoningHandler.messageReasoningDetailsDom = null;
        this.reasoningHandler.messageReasoningContentDom = null;
        this.reasoningHandler.messageReasoningHeaderDom = null;
    }

    async resumeWorkspaceOutput() {
        if (!this.workspaceDetachable) return;
        while (this.workspaceNeedsCatchUp) {
            this.workspaceNeedsCatchUp = false;
            await this.#queueWorkspacePresentation(async () => {
                this.reasoningHandler.updateReasoning(this.messageId, this.workspaceReasoning);
                await eventSource.emit(event_types.STREAM_TOKEN_RECEIVED, this.result);
                await this.onProgressStreaming(this.messageId, this.continueMessage + this.result, false);
            });
        }
        if (this.workspaceStreamSettled) {
            this.workspaceFinalizing = true;
            notifyWorkspaceState(getWorkspaceChatState({ canNavigateWhileGenerating: false }));
        }
        this.workspaceOutputPaused = false;
        const waiters = this.workspaceResumeWaiters.splice(0);
        for (const resolve of waiters) resolve();
    }

    async #waitForWorkspaceResume() {
        if (!this.workspaceOutputPaused) return;
        await new Promise(resolve => this.workspaceResumeWaiters.push(resolve));
    }

    async #settleWorkspaceStream() {
        this.workspaceStreamSettled = true;
        await this.#waitForWorkspaceResume();
        await this.workspacePresentation;
        this.workspaceFinalizing = true;
        notifyWorkspaceState(getWorkspaceChatState({ canNavigateWhileGenerating: false }));
    }

    /**
     * Initializes DOM elements for the current message.
     * @param {number} messageId Current message ID
     * @param {boolean?} continueOnReasoning If continuing on reasoning
     */
    async #checkDomElements(messageId, continueOnReasoning = null) {
        if (this.messageDom === null || this.messageTextDom === null) {
            this.messageDom = document.querySelector(`#chat .mes[mesid="${messageId}"]`);
            this.messageTextDom = this.messageDom?.querySelector('.mes_text');
            this.messageTimerDom = this.messageDom?.querySelector('.mes_timer');
            this.messageTokenCounterDom = this.messageDom?.querySelector('.tokenCounterDisplay');
            this.messageCostDom = this.messageDom?.querySelector('.messageCostDisplay');
        }
        if (continueOnReasoning) {
            await this.reasoningHandler.process(messageId, false, this.promptReasoning);
        }
        this.reasoningHandler.updateDom(messageId);
    }

    #updateMessageBlockVisibility() {
        if (this.messageDom instanceof HTMLElement && Array.isArray(this.toolCalls) && this.toolCalls.length > 0) {
            const shouldHide = ['', '...'].includes(this.result) && !this.reasoningHandler.reasoning;
            this.messageDom.classList.toggle('displayNone', shouldHide);
        }
    }

    markUIGenStarted() {
        deactivateSendButtons();
    }

    markUIGenStopped() {
        unblockGeneration();
    }

    async onStartStreaming(text) {
        const continueOnReasoning = !!(this.type === 'continue' && this.promptReasoning.prefixReasoning);
        if (continueOnReasoning) {
            this.reasoningHandler.initContinue(this.promptReasoning);
        }

        let messageId = -1;

        if (this.type == 'impersonate') {
            this.sendTextarea.value = '';
            this.sendTextarea.dispatchEvent(new Event('input', { bubbles: true }));
        } else {
            await saveReply({ type: this.type, getMessage: text, fromStreaming: true });
            messageId = chat.length - 1;
            await this.#checkDomElements(messageId, continueOnReasoning);
            this.markUIGenStarted();
            const identity = getWorkspaceChatIdentity();
            const identityKey = getWorkspaceIdentityCacheKey(identity);
            const chatKey = identityKey || (selected_group ? `group:${selected_group}` : (characters[this_chid] ? `character:${characters[this_chid].avatar || this_chid}:${characters[this_chid].chat || 'default'}` : 'default'));
            this.reasoningHandler.generationOrigin = {
                chatKey,
                chatIdentity: identity,
                targetChat: chat,
                targetMessage: chat[messageId],
                messageId,
                swipeId: chat[messageId]?.swipe_id ?? 0,
                processor: this,
            };
        }
        hideSwipeButtons({ hideCounters: true });
        scrollChatToBottom({ waitForFrame: true });
        return messageId;
    }

    async prepareWorkspaceStreaming() {
        if (this.workspacePrepared) return;
        this.messageId = await this.onStartStreaming(this.firstMessageText);
        const isImpersonate = this.type === 'impersonate';
        const isContinue = this.type === 'continue';
        this.stoppingStrings = getStoppingStrings(isImpersonate, isContinue, main_api);
        await delay(1); // delay for message to be rendered
        scrollLock = false;
        this.workspacePrepared = true;
        registerWorkspaceStreamingProcessor(this);
    }

    async onProgressStreaming(messageId, text, isFinal) {
        const isImpersonate = this.type == 'impersonate';
        const isContinue = this.type == 'continue';

        if (!isImpersonate && !isContinue && Array.isArray(this.swipes) && this.swipes.length > 0) {
            for (let i = 0; i < this.swipes.length; i++) {
                this.swipes[i] = cleanUpMessage({
                    getMessage: this.swipes[i],
                    isImpersonate: false,
                    isContinue: false,
                    displayIncompleteSentences: true,
                    stoppingStrings: this.stoppingStrings,
                });
            }
        }

        let processedText = cleanUpMessage({
            getMessage: text,
            isImpersonate: isImpersonate,
            isContinue: isContinue,
            displayIncompleteSentences: !isFinal,
            stoppingStrings: this.stoppingStrings,
        });

        const charsToBalance = ['*', '"', '```', '~~~'];
        for (const char of charsToBalance) {
            if (!isFinal && isOdd(countOccurrences(processedText, char))) {
                const separator = char.length > 1 ? '\n' : '';
                processedText = processedText.trimEnd() + separator + char;
            }
        }

        if (isImpersonate) {
            this.sendTextarea.value = processedText;
            this.sendTextarea.dispatchEvent(new Event('input', { bubbles: true }));
        } else {
            const mesChanged = chat[messageId].mes !== processedText;
            await this.#checkDomElements(messageId);
            this.#updateMessageBlockVisibility();
            const currentTime = new Date();
            // Streaming ticks bypass saveChatDebounced; keep the flush dirty
            // flag current so a tab switch persists the generated tail.
            chatSaveDirty = true;
            chat[messageId].mes = processedText;
            chat[messageId].gen_started = this.timeStarted;
            chat[messageId].gen_finished = currentTime;
            if (!chat[messageId].extra) {
                chat[messageId].extra = {};
            }
            chat[messageId].extra.time_to_first_token = this.timeToFirstToken;

            // Update reasoning
            await this.reasoningHandler.process(messageId, mesChanged, this.promptReasoning);
            processedText = chat[messageId].mes;

            // Token count update.
            const tokenCountText = this.reasoningHandler.reasoning + processedText;
            const currentTokenCount = isFinal && power_user.message_token_count_enabled ? await getTokenCountAsync(tokenCountText, 0) : 0;
            if (currentTokenCount) {
                chat[messageId].extra.token_count = currentTokenCount;
                if (this.messageTokenCounterDom instanceof HTMLElement) {
                    this.messageTokenCounterDom.textContent = `${currentTokenCount}t`;
                }
            }

            if ((this.type == 'swipe' || this.type === 'continue') && Array.isArray(chat[messageId].swipes)) {
                chat[messageId].swipes[chat[messageId].swipe_id] = processedText;
                chat[messageId].swipe_info[chat[messageId].swipe_id] = {
                    'send_date': chat[messageId].send_date,
                    'gen_started': chat[messageId].gen_started,
                    'gen_finished': chat[messageId].gen_finished,
                    'extra': structuredClone(chat[messageId].extra),
                };
            }

            const formattedText = messageFormatting(
                processedText,
                chat[messageId].name,
                chat[messageId].is_system,
                chat[messageId].is_user,
                messageId,
                {},
                false,
            );
            if (this.messageTextDom instanceof HTMLElement) {
                const isTextToolResult = !!chat[messageId].extra?.is_tool_result;
                if (isTextToolResult) {
                    this.messageTextDom.innerHTML = getToolResultMessageHtml(chat[messageId], messageId, processedText);
                    if (isFinal) {
                        scheduleToolResultTokenCount(this.messageTextDom, chat[messageId], processedText);
                    }
                } else if (power_user.stream_fade_in) {
                    applyStreamFadeIn(this.messageTextDom, formattedText);
                } else {
                    this.messageTextDom.innerHTML = formattedText;
                }
            }

            const timePassed = formatGenerationTimer(this.timeStarted, currentTime, currentTokenCount, this.reasoningHandler.getDuration(), this.timeToFirstToken);
            if (this.messageTimerDom instanceof HTMLElement) {
                this.messageTimerDom.textContent = timePassed.timerValue;
                this.messageTimerDom.title = timePassed.timerTitle;
            }

            this.setFirstSwipe(messageId);
        }

        if (!scrollLock) {
            scrollChatToBottom({ waitForFrame: true });
        }
    }

    /**
     * Finalizes an intermediary message after generation is complete, or a tool call is performed.
     * Performs essential message processing (code blocks, reasoning, swipes, attachments, events)
     * without the heavier finish operations (UI unlock - optional, auto-swipe, sound, save chat).
     * @param {number} messageId - The message ID to finalize.
     * @param {string} text - The message text.
     * @param {Object} options - Additional options for finalization.
     * @param {boolean} options.unlockUI - Whether to unlock the generation UI.
     */
    async finalizeIntermediaryMessage(messageId, text, { unlockUI = true }) {
        await this.onProgressStreaming(messageId, text, true);
        const messageElement = chatElement.find(`.mes[mesid="${messageId}"]`);
        const message = chat[messageId];
        addCopyToCodeBlocks(messageElement);

        await this.reasoningHandler.finish(messageId);

        if (Array.isArray(this.swipes) && this.swipes.length > 0) {
            const swipeInfoExtra = structuredClone(message.extra ?? {});
            delete swipeInfoExtra.token_count;
            delete swipeInfoExtra.reasoning;
            delete swipeInfoExtra.reasoning_duration;
            const swipeInfo = {
                send_date: message.send_date,
                gen_started: message.gen_started,
                gen_finished: message.gen_finished,
                extra: swipeInfoExtra,
            };
            const swipeInfoArray = Array(this.swipes.length).fill().map(() => structuredClone(swipeInfo));
            parseReasoningInSwipes(this.swipes, swipeInfoArray, message.extra?.reasoning_duration);
            message.swipes.push(...this.swipes);
            message.swipe_info.push(...swipeInfoArray);
        }

        await captureJSpaceFromSavedMessage({ type: this.type, messageId, swipes: this.swipes });
        syncMesToSwipe(messageId);
        saveLogprobsForActiveMessage(this.messageLogprobs.filter(Boolean), this.continueMessage);

        if (Array.isArray(this.images) && this.images.length > 0) {
            await processImageAttachment(message, { imageUrls: this.images });
            appendMediaToMessage(message, $(this.messageDom));
        }

        if (this.reasoningSignature) {
            message.extra = message.extra || {};
            message.extra.reasoning_signature = this.reasoningSignature;
        }

        if (this.messageCost !== null) {
            message.extra = message.extra || {};
            message.extra.message_cost = this.messageCost;
            if (this.messageCostDom instanceof HTMLElement) {
                this.messageCostDom.textContent = formatMessageCost(this.messageCost);
            }
        }

        if (this.providerReport) {
            message.extra = message.extra || {};
            message.extra.provider_report = structuredClone(this.providerReport);
        }

        if (unlockUI) {
            this.markUIGenStopped();
        }

        if (this.type !== 'impersonate') {
            await eventSource.emit(event_types.MESSAGE_RECEIVED, this.messageId, this.type);
            await eventSource.emit(event_types.CHARACTER_MESSAGE_RENDERED, this.messageId, this.type);
        } else {
            await eventSource.emit(event_types.IMPERSONATE_READY, text);
        }

        updateSwipeCounter(messageId, { message, messageElement });
    }

    async onFinishStreaming(messageId, text) {
        setPendingJSpaceResponse(this.jspaceCapture);
        await this.finalizeIntermediaryMessage(messageId, text, { unlockUI: true });

        // A stop can arrive after the stream has ended but while finalization is
        // still running. Do not continue into tool execution or a blocking save.
        if (this.isStopped) {
            saveChatDebounced();
            return { suppressAutoContinue: true };
        }

        if (oai_settings.native_tool_calling && this.type !== 'impersonate' && this.type !== 'regenerate') {
            const parsedTool = parseNativeToolCallsForMessage(text, chat[messageId]?.extra?.reasoning ?? '');
            const parseOutcome = applyNativeToolCallParseToMessage(chat[messageId], parsedTool, { formatForDisplay: true });
            if (parseOutcome.parsedTool?.hasToolCalls) {
                updateMessageBlock(messageId, chat[messageId]);
                const parseErrors = getNativeToolParseErrors(parseOutcome.parsedTool);
                const hasExecutableToolCalls = hasExecutableNativeToolSegments(parseOutcome.parsedTool);

                if (parseErrors.length > 0) {
                    if (parseErrors[0]) {
                        ToolManager.showNativeToolCallParseError(parseErrors[0]);
                    }
                }

                if (!hasExecutableToolCalls) {
                    saveChatDebounced();
                    unblockGeneration();
                    return { suppressAutoContinue: true };
                }

                if (nativeToolMessageRequiresManualExecution(chat[messageId])) {
                    saveChatDebounced();
                    unblockGeneration();
                    return { suppressAutoContinue: true };
                }

                const executionResult = await executeNativeToolSegmentsForMessage(messageId, {
                    signal: this.abortController.signal,
                });
                saveChatDebounced();

                const allowNativeToolAutoContinue = this.generateOptions.nativeToolAutoContinue ?? power_user.tool_auto_continue;
                if (allowNativeToolAutoContinue && executionResult.anyContinue && !executionResult.stopped && !executionResult.failed) {
                    const newOptions = { ...this.generateOptions, depth: this.generateOptions.depth + 1 };
                    await Generate('normal', newOptions, this.dryRun);
                    return { suppressAutoContinue: true };
                }

                unblockGeneration();
                return { suppressAutoContinue: true };
            } else {
                if (chat[messageId].extra?.is_tool_call) {
                    delete chat[messageId].extra.is_tool_call;
                    delete chat[messageId].extra.tool_call_info;
                    delete chat[messageId].extra.prefix_text;
                    delete chat[messageId].extra.tool_call_parse_error;
                    delete chat[messageId].extra.native_tool_segments;
                    delete chat[messageId].extra.native_tool_execution;
                    const toolMsgEl = chatElement.find(`.mes[mesid="${messageId}"]`);
                    toolMsgEl.removeClass('tool-call-message');
                }
            }
        }

        const isAborted = this.abortController.signal.aborted;
        if (!isAborted && power_user.auto_swipe && generatedTextFiltered(text)) {
            return await swipe(null, SWIPE_DIRECTION.RIGHT, { source: SWIPE_SOURCE.AUTO_SWIPE, repeated: true, forceMesId: chat.length - 1 });
        }
        saveChatDebounced();

        playMessageSound();
        return { suppressAutoContinue: false };
    }

    onErrorStreaming() {
        this.abortController.abort();
        this.isStopped = true;

        this.markUIGenStopped();

        const noEmitTypes = ['swipe', 'impersonate', 'continue'];
        if (!noEmitTypes.includes(this.type)) {
            eventSource.emit(event_types.MESSAGE_RECEIVED, this.messageId, this.type);
            eventSource.emit(event_types.CHARACTER_MESSAGE_RENDERED, this.messageId, this.type);
        }
    }

    setFirstSwipe(messageId) {
        if (this.type !== 'swipe' && this.type !== 'impersonate') {
            if (Array.isArray(chat[messageId].swipes) && chat[messageId].swipes.length === 1 && chat[messageId].swipe_id === 0) {
                chat[messageId].swipes[0] = chat[messageId].mes;
                chat[messageId].swipe_info[0] = {
                    'send_date': chat[messageId].send_date,
                    'gen_started': chat[messageId].gen_started,
                    'gen_finished': chat[messageId].gen_finished,
                    'extra': structuredClone(chat[messageId].extra),
                };
            }
        }
    }

    onStopStreaming() {
        const generationAlreadyComplete = this.isFinished;
        this.abortController.abort();
        this.isStopped = true;
        this.isFinished = true;

        // Once token generation is complete, remaining work is bookkeeping.
        // Cancellation must not leave the controls gated on that bookkeeping.
        if (generationAlreadyComplete) this.markUIGenStopped();
    }

    /**
     * @returns {AsyncGenerator<{ text: string, swipes: string[], logprobs: import('./scripts/logprobs.js').TokenLogprobs, toolCalls: any[], state: any }, void, void>}
     */
    async* nullStreamingGeneration() {
        throw new Error('Generation function for streaming is not hooked up');
    }

    async generate() {
        await this.prepareWorkspaceStreaming();

        try {
            const sw = new Stopwatch(1000 / power_user.streaming_fps);
            const timestamps = [];
            for await (const { text, swipes, logprobs, toolCalls, state, jspace } of this.generator()) {
                const now = Date.now();
                timestamps.push(now);
                if (!this.timeToFirstToken) {
                    this.timeToFirstToken = now - this.createdAt.getTime();
                }
                if (this.isStopped || this.abortController.signal.aborted) {
                    return this.result;
                }

                this.toolCalls = toolCalls;
                this.result = text;
                this.swipes = Array.from(swipes ?? []);
                if (logprobs) {
                    this.messageLogprobs.push(...(Array.isArray(logprobs) ? logprobs : [logprobs]));
                }
                // Keep hidden reasoning on the processor until its chat is restored.
                if (state?.reasoning !== undefined) this.workspaceReasoning = state.reasoning;
                this.images = state?.images ?? [];
                this.reasoningSignature = state?.signature ?? null;
                this.messageCost = state?.messageCost ?? this.messageCost;
                this.providerReport = state?.providerReport ?? this.providerReport;
                this.jspaceCapture = mergeJSpaceCaptures(this.jspaceCapture, jspace);
                if (this.workspaceOutputPaused) {
                    this.workspaceNeedsCatchUp = true;
                    continue;
                }
                await this.#queueWorkspacePresentation(async () => {
                    if (this.workspaceOutputPaused) {
                        this.workspaceNeedsCatchUp = true;
                        return;
                    }
                    this.reasoningHandler.updateReasoning(this.messageId, this.workspaceReasoning);
                    await eventSource.emit(event_types.STREAM_TOKEN_RECEIVED, text);
                    await sw.tick(async () => await this.onProgressStreaming(this.messageId, this.continueMessage + text));
                });
            }
            const seconds = (timestamps[timestamps.length - 1] - timestamps[0]) / 1000;
            console.warn(`Stream stats: ${timestamps.length} tokens, ${seconds.toFixed(2)} seconds, rate: ${Number(timestamps.length / seconds).toFixed(2)} TPS`);
        } catch (err) {
            // in the case of a self-inflicted abort, we have already cleaned up
            if (!this.isFinished) {
                await this.#settleWorkspaceStream();
                console.error(err);
                this.onErrorStreaming();
            }
            return this.result;
        }

        await this.#settleWorkspaceStream();
        this.isFinished = true;
        return this.result;
    }
}

/**
 * Constructs a prompt to be used for either Text Completion or Chat Completion. Input is format-agnostic.
 * @param {string | object[]} prompt Input prompt. Can be a string or an array of chat-style messages, i.e. [{role: '', content: ''}, ...]
 * @param {string} api API to use.
 * @param {boolean} instructOverride true to override instruct mode, false to use the default value
 * @param {boolean} quietToLoud true to generate a message in system mode, false to generate a message in character mode
 * @param {string} [systemPrompt] System prompt to use.
 * @param {string} [prefill] Prefill for the prompt.
 * @param {boolean} [substituteMacros=true] Whether to substitute SillyTavern macros in the prompt.
 * @returns {string | object[]} Prompt ready for use in generation. If using TC, this will be a string. If using CC, this will be an array of chat-style messages.
 */
export function createRawPrompt(prompt, api, instructOverride, quietToLoud, systemPrompt, prefill, substituteMacros = true) {
    const isInstruct = power_user.instruct.enabled && api !== 'openai' && api !== 'novel' && !instructOverride;

    // If the prompt was given as a string, convert to a message-style object assuming user role
    if (typeof prompt === 'string') {
        const message = { role: 'user', content: prompt.trim() };
        prompt = [message];
    } else {  // checks for message-style object
        if (prompt.length === 0 && !systemPrompt) throw Error('No messages provided');
    }

    // Substitute the prefill if provided
    prefill = substituteMacros ? substituteParams(prefill ?? '') : (prefill ?? '');

    // Format each message in the prompt, accounting for the provided roles
    for (const message of prompt) {
        let name = '';
        if (message.role === 'user') name = message.name ?? name1;
        if (message.role === 'assistant') name = message.name ?? name2;
        if (message.role === 'system') name = message.name ?? '';
        const prefix = isInstruct || api === 'openai' ? '' : (name ? `${name}: ` : '');
        if (Array.isArray(message.content)) {
            message.content = message.content.map(part => {
                if (part?.type !== 'text') return part;
                const text = substituteMacros ? substituteParams(part.text ?? '') : (part.text ?? '');
                return { ...part, text: prefix + text };
            });
        } else {
            const content = substituteMacros ? substituteParams(message.content ?? '') : (message.content ?? '');
            message.content = prefix + content;
        }
        if (isInstruct) {  // instruct formatting for text completion
            const isUser = message.role === 'user';
            const isNarrator = message.role === 'system';
            const textContent = Array.isArray(message.content)
                ? message.content.filter(part => part?.type === 'text').map(part => part.text).join('\n')
                : message.content;
            message.content = formatInstructModeChat(name, textContent, isUser, isNarrator, '', name1, name2, false);
        }
    }

    // prepend system prompt, if provided
    if (systemPrompt) {
        systemPrompt = substituteMacros ? substituteParams(systemPrompt) : systemPrompt;
        systemPrompt = isInstruct ? formatInstructModeStoryString(systemPrompt) : systemPrompt.trim();
        if (isInstruct && systemPrompt.length > 0 && !systemPrompt.endsWith('\n')) {
            if (power_user.instruct.wrap && !power_user.instruct.story_string_suffix) {
                systemPrompt += '\n';
            }
        }
        prompt.unshift({ role: 'system', content: systemPrompt });
    }

    // with Chat Completion, the prefill is an additional assistant message at the end.
    if (api === 'openai' && prefill) {
        prompt.push({ role: 'assistant', content: prefill });
    }

    // if text completion, convert to text prompt by concatenating all message contents and adding the prefill as a promptBias.
    if (api !== 'openai') {
        const joiner = isInstruct ? '' : '\n';
        prompt = prompt.map(message => message.content).join(joiner);
        prompt = api === 'novel' ? adjustNovelInstructionPrompt(prompt) : prompt;
        prompt = prompt + (isInstruct ? formatInstructModePrompt(name2, false, prefill, name1, name2, true, quietToLoud) : `\n${prefill}`);  // add last line
    }

    return prompt;
}

/**
 * @typedef {object} GenerateRawParams
 * @prop {string | object[]} [prompt] Prompt to generate a message from. Can be a string or an array of chat-style messages, i.e. [{role: '', content: ''}, ...]
 * @prop {string} [api] API to use. Main API is used if not specified.
 * @prop {boolean} [instructOverride] true to override instruct mode, false to use the default value
 * @prop {boolean} [quietToLoud] true to generate a message in system mode, false to generate a message in character mode
 * @prop {string} [systemPrompt] System prompt to use.
 * @prop {number} [responseLength] Maximum response length. If unset, the global default value is used.
 * @prop {boolean} [trimNames] Whether to allow trimming "{{user}}:" and "{{char}}:" from the response.
 * @prop {string} [prefill] An optional prefill for the prompt.
 * @prop {JsonSchema} [jsonSchema] JSON schema to use for the structured generation. Usually requires a special instruction.
 * @prop {boolean} [stream] Stream a raw OpenAI response. Returns an async-generator factory when supported. Ignored when `jsonSchema` is set, or when the model cannot stream.
 * @prop {AbortSignal} [signal] Optional signal used to stop this generation.
 * @prop {boolean} [substituteMacros=true] Whether to substitute SillyTavern macros in the prompt.
 */

/**
 * Generates a raw data object using the provided prompt.
 * This used to be part of `generateRaw`, but separating it out allows extensions to access other data such as reasoning message.
 *
 * When `stream` is set and the API supports it, this resolves to an async-generator
 * factory instead of response data. Teardown (abort forwarding, the stop-event hook
 * and any customized response length) is deferred to that generator, so the factory
 * **must** be called and iterated to completion, or disposed of by breaking out of a
 * `for await`. Dropping it without iterating leaks those listeners.
 * @param {GenerateRawParams} params Parameters for generating a message
 * @returns {Promise<object | string>} Raw API response data, or a JSON string extracted from the response when `jsonSchema` is provided.
 */
export async function generateRawData({ prompt = '', api = null, instructOverride = false, quietToLoud = false, systemPrompt = '', responseLength = null, prefill = '', jsonSchema = null, stream = false, signal = null, substituteMacros = true } = {}) {
    if (!api) {
        api = main_api;
    }

    const abortController = new AbortController();
    const forwardAbort = () => abortController.abort(signal?.reason || new Error('Generation stopped'));
    if (signal?.aborted) forwardAbort();
    else signal?.addEventListener('abort', forwardAbort, { once: true });
    const responseLengthCustomized = typeof responseLength === 'number' && responseLength > 0;
    let eventHook = () => { };
    let cleanupDeferred = false;

    // construct final prompt from the input. Can either be a string or an array of chat-style messages.
    prompt = createRawPrompt(prompt, api, instructOverride, quietToLoud, systemPrompt, prefill, substituteMacros);

    // Allow extensions to stop generation before it happens
    const eventAbortController = new AbortController();
    const abortHook = () => {
        abortController.abort(new Error('Cancelled by stop event'));
        eventAbortController.abort(new Error('Cancelled by extension'));
    };
    eventSource.on(event_types.GENERATION_STOPPED, abortHook);
    const cleanup = () => {
        signal?.removeEventListener('abort', forwardAbort);
        eventSource.removeListener(event_types.GENERATION_STOPPED, abortHook);
        if (responseLengthCustomized && TempResponseLength.isCustomized()) {
            TempResponseLength.restore(api);
            TempResponseLength.removeEventHook(api, eventHook);
        }
    };

    try {
        if (responseLengthCustomized) {
            TempResponseLength.save(api, responseLength);
        }
        /** @type {object|any[]} */
        let generateData = {};

        // Allow extensions to modify the prompt before generation
        // 1. for text completion
        if (typeof prompt === 'string') {
            const eventData = { prompt: prompt, dryRun: false };
            await eventSource.emit(event_types.GENERATE_AFTER_COMBINE_PROMPTS, eventData);
            prompt = eventData.prompt;
        }
        // 2. for chat completion
        if (Array.isArray(prompt)) {
            const eventData = { chat: prompt, dryRun: false };
            await eventSource.emit(event_types.CHAT_COMPLETION_PROMPT_READY, eventData);
            prompt = eventData.chat;
        }

        // Check if the generation was aborted during the event
        eventAbortController.signal.throwIfAborted();

        switch (api) {
            case 'kobold':
            case 'koboldhorde':
                if (kai_settings.preset_settings === 'gui') {
                    generateData = { prompt: prompt, gui_settings: true, max_length: amount_gen, max_context_length: max_context, api_server: kai_settings.api_server };
                } else {
                    const isHorde = api === 'koboldhorde';
                    const koboldSettings = koboldai_settings[koboldai_setting_names[kai_settings.preset_settings]];
                    generateData = getKoboldGenerationData(prompt.toString(), koboldSettings, amount_gen, max_context, isHorde, 'quiet');
                }
                TempResponseLength.restore(api);
                break;
            case 'novel': {
                const novelSettings = novelai_settings[novelai_setting_names[nai_settings.preset_settings_novel]];
                generateData = getNovelGenerationData(prompt, novelSettings, amount_gen, false, false, null, 'quiet');
                TempResponseLength.restore(api);
                break;
            }
            case 'textgenerationwebui':
                generateData = await getTextGenGenerationData(prompt, amount_gen, false, false, null, 'quiet');
                TempResponseLength.restore(api);
                break;
            case 'openai': {
                generateData = prompt;  // generateData is just the chat message object
                eventHook = TempResponseLength.setupEventHook(api);
            } break;
        }

        let data = {};

        if (api === 'koboldhorde') {
            data = await generateHorde(prompt.toString(), generateData, abortController.signal, false);
        } else if (api === 'openai') {
            // A JSON schema result is extracted from a complete response, so it cannot be streamed.
            data = await sendOpenAIRequest('quiet', generateData, abortController.signal, { jsonSchema, forceStreaming: stream && !jsonSchema });
        } else {
            const generateUrl = getGenerateUrl(api);
            const response = await fetch(generateUrl, {
                method: 'POST',
                headers: getRequestHeaders(),
                cache: 'no-cache',
                body: JSON.stringify(generateData),
                signal: abortController.signal,
            });

            if (!response.ok) {
                throw await response.json();
            }

            data = await response.json();
        }

        // should only happen for text completions
        // other frontend paths do not return data if calling the backend fails,
        // they throw things instead
        if (data.error) {
            throw new Error(data.response);
        }

        if (jsonSchema) {
            return extractJsonFromData(data, { mainApi: api, returnInvalidJson: jsonSchema.returnInvalid });
        }

        if (typeof data === 'function') {
            const streamFactory = data;
            cleanupDeferred = true;
            return async function* rawStreamData() {
                try {
                    yield* streamFactory();
                } finally {
                    cleanup();
                }
            };
        }

        return data;
    } finally {
        if (!cleanupDeferred) cleanup();
    }
}

/**
 * Generates a message using the provided prompt.
 * If the prompt is an array of chat-style messages and not using chat completion, it will be converted to a text prompt.
 * @param {GenerateRawParams} params Parameters for generating a message
 * @returns {Promise<string>} Generated output: a cleaned-up message string when `jsonSchema` is not provided, or an extracted JSON string conforming to `jsonSchema` when it is.
 */
export async function generateRaw({ prompt = '', api = null, instructOverride = false, quietToLoud = false, systemPrompt = '', responseLength = null, trimNames = true, prefill = '', jsonSchema = null } = {}) {
    if (arguments.length > 0 && typeof arguments[0] !== 'object') {
        console.trace('generateRaw called with positional arguments. Please use an object instead.');
        [prompt, api, instructOverride, quietToLoud, systemPrompt, responseLength, trimNames, prefill, jsonSchema] = arguments;
    }

    const data = await generateRawData({ prompt, api, instructOverride, quietToLoud, systemPrompt, responseLength, prefill, jsonSchema });

    // JSON string (matching the provided schema) will already be extracted.
    if (jsonSchema) {
        return data;
    }

    // format result, exclude user prompt bias
    const message = cleanUpMessage({
        getMessage: extractMessageFromData(data, api),
        isImpersonate: false,
        isContinue: false,
        displayIncompleteSentences: true,
        includeUserPromptBias: false,
        trimNames: trimNames,
        trimWrongNames: trimNames,
    });

    if (!message) {
        throw new Error('No message generated');
    }

    return message;
}

export class TempResponseLength {
    static #originalResponseLength = -1;
    static #lastApi = null;

    static isCustomized() {
        return this.#originalResponseLength > -1;
    }

    /**
     * Save the current response length for the specified API.
     * @param {string} api API identifier
     * @param {number} responseLength New response length
     */
    static save(api, responseLength) {
        if (api === 'openai') {
            this.#originalResponseLength = oai_settings.openai_max_tokens;
            oai_settings.openai_max_tokens = responseLength;
        } else {
            this.#originalResponseLength = amount_gen;
            amount_gen = responseLength;
        }

        this.#lastApi = api;
        console.log('[TempResponseLength] Saved original response length:', TempResponseLength.#originalResponseLength);
    }

    /**
     * Restore the original response length for the specified API.
     * @param {string|null} api API identifier
     * @returns {void}
     */
    static restore(api) {
        if (this.#originalResponseLength === -1) {
            return;
        }
        if (!api && this.#lastApi) {
            api = this.#lastApi;
        }
        if (api === 'openai') {
            oai_settings.openai_max_tokens = this.#originalResponseLength;
        } else {
            amount_gen = this.#originalResponseLength;
        }

        console.log('[TempResponseLength] Restored original response length:', this.#originalResponseLength);
        this.#originalResponseLength = -1;
        this.#lastApi = null;
    }

    /**
     * Sets up an event hook to restore the original response length when the event is emitted.
     * @param {string} api API identifier
     * @returns {function(): void} Event hook function
     */
    static setupEventHook(api) {
        const eventHook = () => {
            if (this.isCustomized()) {
                this.restore(api);
            }
        };

        switch (api) {
            case 'openai':
                eventSource.once(event_types.CHAT_COMPLETION_SETTINGS_READY, eventHook);
                break;
            default:
                eventSource.once(event_types.GENERATE_AFTER_DATA, eventHook);
                break;
        }

        return eventHook;
    }

    /**
     * Removes the event hook for the specified API.
     * @param {string} api API identifier
     * @param {function(): void} eventHook Previously set up event hook
     */
    static removeEventHook(api, eventHook) {
        switch (api) {
            case 'openai':
                eventSource.removeListener(event_types.CHAT_COMPLETION_SETTINGS_READY, eventHook);
                break;
            default:
                eventSource.removeListener(event_types.GENERATE_AFTER_DATA, eventHook);
                break;
        }
    }
}

/**
 * Removes last message from the chat DOM.
 * @returns {Promise<void>} Resolves when the message is removed.
 */
function removeLastMessage() {
    return new Promise((resolve) => {
        const lastMes = chatElement.children('.mes').last();
        if (lastMes.length === 0) {
            return resolve();
        }
        lastMes.hide(animation_duration, function () {
            $(this).remove();
            resolve();
        });
    });
}

/**
 * @typedef {object} JsonSchema
 * @property {string} name Name of the schema.
 * @property {object} value JSON schema value.
 * @property {string} [description] Description of the schema.
 * @property {boolean} [strict] If true, the schema will be used in strict mode, meaning that only the fields defined in the schema will be allowed.
 * @property {boolean} [returnInvalid] If true, a string that can't be parsed as a JSON will be returned as is, instead of an empty object.
 *
 * @typedef {object} GenerateOptions
 * @property {boolean} [automatic_trigger] If the generation was triggered automatically (e.g. group auto mode).
 * @property {boolean} [force_name2] If a char name should be forced to add to the prompt's last line (Text Completion, non-Instruct only).
 * @property {string} [quiet_prompt] A system instruction to use for the quiet prompt.
 * @property {boolean} [quietToLoud] Whether the system instruction should be sent in background (quiet) or a foreground (loud) mode.
 * @property {boolean} [skipWIAN] Skip adding World Info and Author's Note to the prompt.
 * @property {number} [force_chid] Force character ID to use for the generation. Only works in groups.
 * @property {AbortSignal} [signal] Abort signal to cancel the generation. If not provided, will create a new AbortController.
 * @property {string} [quietImage] Image URL to use for the quiet prompt (defaults to empty string)
 * @property {string} [quietName] Name to use for the quiet prompt (defaults to "System:")
 * @property {number} [depth] Recursion depth for the generation. Used to prevent infinite loops in tool calls.
 * @property {JsonSchema} [jsonSchema] JSON schema to use for the structured generation. Usually requires a special instruction.
 * @property {boolean} [skipPersona] Exclude the active user persona from the generated prompt.
 * @property {boolean} [sendComposerText] Explicitly submit the current composer text as a user message for this generation.
 */

/**
 * MARK:Generate()
 * Runs a generation using the current chat context.
 * @param {string} type Generation type
 * @param {GenerateOptions} options Generation options
 * @param {boolean} dryRun Whether to actually generate a message or just assemble the prompt
 * @returns {Promise<any>} Returns a promise that resolves when the text is done generating.
 */
export async function Generate(type, { automatic_trigger, force_name2, quiet_prompt, quietToLoud, skipWIAN, skipPersona = false, force_chid, signal, quietImage, quietName, jsonSchema = null, depth = 0, nativeToolAutoContinue = null, sendComposerText = false } = {}, dryRun = false) {
    console.log('Generate entered');
    setGenerationProgress(0);
    generation_started = new Date();

    // Prevent generation from shallow characters
    await unshallowCharacter(this_chid);

    // Occurs every time, even if the generation is aborted due to slash commands execution
    await eventSource.emit(event_types.GENERATION_STARTED, type, { automatic_trigger, force_name2, quiet_prompt, quietToLoud, skipWIAN, force_chid, signal, quietImage }, dryRun);

    // Don't recreate abort controller if signal is passed
    if (!(abortController && signal)) {
        abortController = new AbortController();
    }

    // OpenAI doesn't need instruct mode. Use OAI main prompt instead.
    const isInstruct = power_user.instruct.enabled && main_api !== 'openai';
    const isImpersonate = type == 'impersonate';
    const shouldSubmitComposerText = !automatic_trigger
        && !dryRun
        && !isImpersonate
        && (sendComposerText || !depth);
    const shouldConsumeComposerText = !dryRun
        && !isImpersonate
        && type !== 'regenerate'
        && type !== 'swipe'
        && type !== 'quiet'
        && (!depth || sendComposerText);

    if (!(dryRun || depth || type == 'regenerate' || type == 'swipe' || type == 'quiet')
        || (sendComposerText && !automatic_trigger && !dryRun && !isImpersonate && type !== 'regenerate' && type !== 'swipe' && type !== 'quiet')) {
        const interruptedByCommand = await processCommands(String($('#send_textarea').val()));

        if (interruptedByCommand) {
            //$("#send_textarea").val('')[0].dispatchEvent(new Event('input', { bubbles:true }));
            unblockGeneration(type);
            return Promise.resolve();
        }
    }

    // Occurs only if the generation is not aborted due to slash commands execution
    await eventSource.emit(event_types.GENERATION_AFTER_COMMANDS, type, { automatic_trigger, force_name2, quiet_prompt, quietToLoud, skipWIAN, force_chid, signal, quietImage }, dryRun);

    applyWorkspaceLastChatPrompt();

    if (main_api == 'kobold' && kai_settings.streaming_kobold && !kai_flags.can_use_streaming) {
        toastr.error(t`Streaming is enabled, but the version of Kobold used does not support token streaming.`, undefined, { timeOut: 10000, preventDuplicates: true });
        unblockGeneration(type);
        return Promise.resolve();
    }

    if (isHordeGenerationNotAllowed()) {
        unblockGeneration(type);
        return Promise.resolve();
    }

    if (!dryRun) {
        // Ping server to make sure it is still alive
        const pingResult = await pingServer();

        if (!pingResult) {
            unblockGeneration(type);
            toastr.error(t`Verify that the server is running and accessible.`, t`ST Server cannot be reached`);
            throw new Error('Server unreachable');
        }

        // Hide swipes if not in a dry run.
        hideSwipeButtons();
        // If generated any message, set the flag to indicate it can't be recreated again.
        chat_metadata.tainted = true;
    }

    if (selected_group && !is_group_generating) {
        if (!dryRun) {
            // Returns the promise that generateGroupWrapper returns; resolves when generation is done
            return generateGroupWrapper(false, type, { quiet_prompt, force_chid, signal: abortController.signal, quietImage, jsonSchema });
        }

        const characterIndexMap = new Map(characters.map((char, index) => [char.avatar, index]));
        const group = groups.find((x) => x.id === selected_group);

        const enabledMembers = group.members.reduce((acc, member) => {
            if (!group.disabled_members.includes(member) && !acc.includes(member)) {
                acc.push(member);
            }
            return acc;
        }, []);

        const memberIds = enabledMembers
            .map((member) => characterIndexMap.get(member))
            .filter((index) => index !== undefined && index !== null);

        if (memberIds.length > 0) {
            if (menu_type != 'character_edit') setCharacterId(memberIds[0]);
            setCharacterName('');
        } else {
            console.log('No enabled members found');
            unblockGeneration(type);
            return Promise.resolve();
        }
    }

    //#########QUIET PROMPT STUFF##############
    //this function just gives special care to novel quiet instruction prompts
    if (quiet_prompt) {
        quiet_prompt = substituteParams(quiet_prompt);
        quiet_prompt = main_api == 'novel' && !quietToLoud ? adjustNovelInstructionPrompt(quiet_prompt) : quiet_prompt;
    }

    const hasBackendConnection = online_status !== 'no_connection';

    // We can't do anything because we're not in a chat right now. (Unless it's a dry run, in which case we need to
    // assemble the prompt so we can count its tokens regardless of whether a chat is active.)
    if (!dryRun && !hasBackendConnection) {
        is_send_press = false;
        return Promise.resolve();
    }

    const lastMessage = chat[chat.length - 1];
    // Regenerate deletes the message below, so its seed has to be read first.
    const regenerateSeed = type === 'regenerate' ? (lastMessage?.extra?.narrative_seed ?? null) : null;

    let textareaText;
    if (shouldConsumeComposerText) {
        is_send_press = true;
        textareaText = String($('#send_textarea').val());
        $('#send_textarea').val('')[0].dispatchEvent(new Event('input', { bubbles: true }));
    } else {
        textareaText = '';
        if (chat.length && lastMessage.is_user) {
            //do nothing? why does this check exist?
        } else if (type !== 'quiet' && type !== 'swipe' && !isImpersonate && !dryRun && !depth && chat.length) {
            deleteItemizedPromptForMessage(chat.length - 1);
            chat.length = chat.length - 1;
            await removeLastMessage();
            await eventSource.emit(event_types.MESSAGE_DELETED, chat.length);
        }
    }

    const isContinue = type == 'continue';

    // Rewrite the generation timer to account for the time passed for all the continuations.
    if (isContinue && chat.length) {
        const prevFinished = lastMessage.gen_finished;
        const prevStarted = lastMessage.gen_started;

        if (prevFinished && prevStarted) {
            const timePassed = Number(prevFinished) - Number(prevStarted);
            generation_started = new Date(Date.now() - timePassed);
            lastMessage.gen_started = generation_started;
        }
    }

    if (!dryRun) {
        deactivateSendButtons();
    }

    let { messageBias, promptBias, isUserPromptBias } = getBiasStrings(textareaText, type);

    //*********************************
    //PRE FORMATING STRING
    //*********************************

    // These generation types should not attach pending files to the chat
    const noAttachTypes = [
        'regenerate',
        'swipe',
        'impersonate',
        'quiet',
        'continue',
    ];
    //for normal messages sent from user..
    if ((textareaText != '' || (hasPendingFileAttachment() && !noAttachTypes.includes(type))) && shouldSubmitComposerText && type !== 'quiet') {
        // If user message contains no text other than bias - send as a system message
        if (messageBias && !removeMacros(textareaText)) {
            sendSystemMessage(system_message_types.GENERIC, ' ', { bias: messageBias });
        } else {
            await sendMessageAsUser(textareaText, messageBias);
        }
    } else if (textareaText == '' && !sendComposerText && !automatic_trigger && !dryRun && [undefined, 'normal'].includes(type) && main_api == 'openai' && oai_settings.send_if_empty.trim().length > 0 && !depth) {
        // Use send_if_empty if set and the user message is empty. Only when sending messages normally
        await sendMessageAsUser(oai_settings.send_if_empty.trim(), messageBias);
    }

    let {
        description,
        personality,
        persona,
        scenario,
        mesExamples,
        system,
        jailbreak,
        charDepthPrompt,
        creatorNotes,
    } = getCharacterCardFields();

    if (skipPersona) {
        persona = '';
    }

    // Depth prompt (character-specific A/N)
    removeDepthPrompts();
    const groupDepthPrompts = getGroupDepthPrompts(selected_group, Number(this_chid));

    if (selected_group && Array.isArray(groupDepthPrompts) && groupDepthPrompts.length > 0) {
        groupDepthPrompts.forEach((value, index) => {
            const role = getExtensionPromptRoleByName(value.role);
            setExtensionPrompt(inject_ids.DEPTH_PROMPT_INDEX(index), value.text, extension_prompt_types.IN_CHAT, value.depth, extension_settings.note.allowWIScan, role);
        });
    } else {
        const depthPromptText = charDepthPrompt || '';
        const depthPromptDepth = characters[this_chid]?.data?.extensions?.depth_prompt?.depth ?? depth_prompt_depth_default;
        const depthPromptRole = getExtensionPromptRoleByName(characters[this_chid]?.data?.extensions?.depth_prompt?.role ?? depth_prompt_role_default);
        setExtensionPrompt(inject_ids.DEPTH_PROMPT, depthPromptText, extension_prompt_types.IN_CHAT, depthPromptDepth, extension_settings.note.allowWIScan, depthPromptRole);
    }

    // First message in fresh 1-on-1 chat reacts to user/character settings changes
    if (chat.length) {
        chat[0].mes = substituteParams(chat[0].mes);
    }

    // Collect messages with usable content
    const canUseTools = ToolManager.isToolCallingSupported();
    const canPerformToolCalls = !dryRun && ToolManager.canPerformToolCalls(type) && depth < ToolManager.RECURSE_LIMIT;
    const xmlToolVisibilityGroup = selected_group ? groups.find(group => group.id === selected_group) : null;
    const activeCharacterAvatar = this_chid !== undefined ? characters[this_chid]?.avatar : null;
    const hideXmlToolExchanges = shouldHideXmlToolExchanges(xmlToolVisibilityGroup, activeCharacterAvatar, { isUserPersona: isImpersonate });
    let coreChat = chat.filter(x => !x.is_system || (canUseTools && Array.isArray(x.extra?.tool_invocations)) || x.extra?.is_tool_result);
    if (type === 'swipe') {
        coreChat.pop();
    }
    coreChat = filterXmlToolExchanges(coreChat, xmlToolVisibilityGroup, activeCharacterAvatar, { isUserPersona: isImpersonate });

    coreChat = await Promise.all(coreChat.map(async (/** @type {ChatMessage} */ chatItem, index) => {
        if (chatItem?.extra?.browser_observation && chatItem !== chat.at(-1)) {
            const notice = getStaleBrowserObservationNotice(chatItem);
            return {
                ...chatItem,
                mes: formatNativeToolResultText(notice),
                extra: {
                    ...chatItem.extra,
                    tool_result_content: notice,
                    media: [],
                },
                index,
            };
        }

        let message = chatItem.mes;
        let regexType = chatItem.is_user ? regex_placement.USER_INPUT : regex_placement.AI_OUTPUT;
        let options = { isPrompt: true, depth: (coreChat.length - index - (isContinue ? 2 : 1)) };

        let regexedMessage = getRegexedString(message, regexType, options);
        regexedMessage = await appendFileContent(chatItem, regexedMessage);

        const titles = [];
        if (chatItem?.extra?.append_title && chatItem?.extra?.title) {
            titles.push(chatItem.extra.title);
        }
        if (Array.isArray(chatItem?.extra?.media)) {
            for (const mediaItem of chatItem.extra.media) {
                if (mediaItem?.title && mediaItem?.append_title) {
                    titles.push(mediaItem.title);
                }
            }
        }
        if (titles.length > 0) {
            regexedMessage = `${regexedMessage}\n\n${titles.join('\n\n')}`;
        }

        return {
            ...chatItem,
            mes: regexedMessage,
            index,
        };
    }));

    const promptReasoning = new PromptReasoning();
    for (let i = coreChat.length - 1; i >= 0; i--) {
        const depth = coreChat.length - i - (isContinue ? 2 : 1);
        const isPrefix = isContinue && i === coreChat.length - 1;

        // In group chats, only include reasoning from the currently generating character
        const isOtherGroupMember = selected_group && coreChat[i].name !== name2;

        coreChat[i] = {
            ...coreChat[i],
            mes: isOtherGroupMember
                ? coreChat[i].mes
                : promptReasoning.addToMessage(
                    coreChat[i].mes,
                    getRegexedString(
                        String(coreChat[i].extra?.reasoning ?? ''),
                        regex_placement.REASONING,
                        { isPrompt: true, depth: depth },
                    ),
                    isPrefix,
                    coreChat[i].extra?.reasoning_duration,
                ),
        };
        if (promptReasoning.isLimitReached()) {
            break;
        }
    }

    // Determine token limit
    let this_max_context = getMaxPromptTokens();

    if (!dryRun) {
        const seedStopped = await prepareNarrativeSeed({
            type,
            depth,
            coreChat,
            signal: abortController.signal,
            regenerateSeed,
            onDrawStart: showStopButton,
        });

        if (seedStopped) {
            console.debug('Generation stopped while drawing the seed');
            unblockGeneration(type);
            return Promise.resolve();
        }

        console.debug('Running extension interceptors');
        const aborted = await runGenerationInterceptors(coreChat, this_max_context, type);

        if (aborted) {
            console.debug('Generation aborted by extension interceptors');
            unblockGeneration(type);
            return Promise.resolve();
        }
    } else {
        console.debug('Skipping extension interceptors for dry run');
    }

    // Adjust token limit for Horde
    let adjustedParams;
    if (main_api == 'koboldhorde' && (horde_settings.auto_adjust_context_length || horde_settings.auto_adjust_response_length)) {
        try {
            adjustedParams = await adjustHordeGenerationParams(max_context, amount_gen);
        } catch {
            unblockGeneration(type);
            return Promise.resolve();
        }
        if (horde_settings.auto_adjust_context_length) {
            this_max_context = (adjustedParams.maxContextLength - adjustedParams.maxLength);
        }
    }

    // Fetches the combined prompt for both negative and positive prompts
    const cfgGuidanceScale = getGuidanceScale();
    const useCfgPrompt = cfgGuidanceScale && cfgGuidanceScale.value !== 1;

    // Adjust max context based on CFG prompt to prevent overfitting
    if (useCfgPrompt) {
        const negativePrompt = getCfgPrompt(cfgGuidanceScale, true, true)?.value || '';
        const positivePrompt = getCfgPrompt(cfgGuidanceScale, false, true)?.value || '';
        if (negativePrompt || positivePrompt) {
            const previousMaxContext = this_max_context;
            const [negativePromptTokenCount, positivePromptTokenCount] = await Promise.all([getTokenCountAsync(negativePrompt), getTokenCountAsync(positivePrompt)]);
            const decrement = Math.max(negativePromptTokenCount, positivePromptTokenCount);
            this_max_context -= decrement;
            console.log(`Max context reduced by ${decrement} tokens of CFG prompt (${previousMaxContext} -> ${this_max_context})`);
        }
    }

    console.log(`Core/all messages: ${coreChat.length}/${chat.length}`);

    if ((promptBias && !isUserPromptBias) || power_user.always_force_name2 || main_api == 'novel') {
        force_name2 = true;
    }

    if (isImpersonate) {
        force_name2 = false;
    }

    let mesExamplesArray = parseMesExamples(mesExamples, isInstruct);

    // Set non-WI AN
    setFloatingPrompt();

    // Add WI to prompt (and also inject WI to AN value via hijack)
    // Make quiet prompt available for WIAN
    setExtensionPrompt(inject_ids.QUIET_PROMPT, quiet_prompt || '', extension_prompt_types.IN_PROMPT, 0, true);
    const chatForWI = coreChat.map(x => world_info_include_names ? `${x.name}: ${x.mes}` : x.mes).reverse();
    /** @type {import('./scripts/world-info.js').WIGlobalScanData} */
    const globalScanData = {
        personaDescription: persona,
        characterDescription: description,
        characterPersonality: personality,
        characterDepthPrompt: charDepthPrompt,
        scenario: scenario,
        creatorNotes: creatorNotes,
        trigger: GENERATION_TYPE_TRIGGERS.includes(type) ? type : 'normal',
    };
    const { worldInfoString, worldInfoBefore, worldInfoAfter, worldInfoExamples, worldInfoDepth, outletEntries } = await getWorldInfoPrompt(chatForWI, this_max_context, dryRun, globalScanData);
    setExtensionPrompt(inject_ids.QUIET_PROMPT, '', extension_prompt_types.IN_PROMPT, 0, true);

    // Add message example WI
    for (const example of worldInfoExamples) {
        const exampleMessage = example.content;

        if (exampleMessage.length === 0) {
            continue;
        }

        const formattedExample = baseChatReplace(exampleMessage);
        const cleanedExample = parseMesExamples(formattedExample, isInstruct);

        // Insert depending on before or after position
        if (example.position === wi_anchor_position.before) {
            mesExamplesArray.unshift(...cleanedExample);
        } else {
            mesExamplesArray.push(...cleanedExample);
        }
    }

    // At this point, the raw message examples can be created
    const mesExamplesRawArray = [...mesExamplesArray];

    if (mesExamplesArray && isInstruct) {
        mesExamplesArray = formatInstructModeExamples(mesExamplesArray, name1, name2);
    }

    if (skipWIAN !== true) {
        console.log('skipWIAN not active, adding WIAN');
        // Add all depth WI entries to prompt
        flushWIInjections();
        if (Array.isArray(worldInfoDepth)) {
            worldInfoDepth.forEach((e) => {
                const joinedEntries = e.entries.join('\n');
                setExtensionPrompt(inject_ids.CUSTOM_WI_DEPTH_ROLE(e.depth, e.role), joinedEntries, extension_prompt_types.IN_CHAT, e.depth, false, e.role);
            });
        }
        if (outletEntries && typeof outletEntries === 'object' && Object.keys(outletEntries).length > 0) {
            Object.entries(outletEntries).forEach(([key, value]) => {
                setExtensionPrompt(inject_ids.CUSTOM_WI_OUTLET(key), value.join('\n'), extension_prompt_types.NONE, 0);
            });
        }
    } else {
        console.log('skipping WIAN');
    }

    // Add persona description to prompt
    addPersonaDescriptionExtensionPrompt(!skipPersona);

    const nativeToolPrompt = main_api !== 'openai' && oai_settings.native_tool_calling && !hideXmlToolExchanges
        ? await ToolManager.getNativeToolPrompt()
        : null;

    // Prepare the system prompt for Text Completion APIs
    if (main_api !== 'openai') {
        if (power_user.sysprompt.enabled) {
            system = power_user.prefer_character_prompt && system
                ? substituteParams(system, { original: power_user.sysprompt.content ?? '' })
                : baseChatReplace(power_user.sysprompt.content);
            system = isInstruct ? substituteParams(system, { original: power_user.sysprompt.content ?? '' }) : system;
        } else {
            // Nullify if it's not enabled
            system = '';
        }

        if (nativeToolPrompt) {
            system = [system, nativeToolPrompt].filter(Boolean).join('\n\n');
        }
    }

    // Collect before / after story string injections
    const beforeScenarioAnchor = await getExtensionPrompt(extension_prompt_types.BEFORE_PROMPT);
    const afterScenarioAnchor = await getExtensionPrompt(extension_prompt_types.IN_PROMPT);

    const storyStringParams = {
        description: description,
        personality: personality,
        persona: power_user.persona_description_position == persona_description_positions.IN_PROMPT ? persona : '',
        scenario: scenario,
        system: system,
        char: name2,
        user: name1,
        wiBefore: worldInfoBefore,
        wiAfter: worldInfoAfter,
        loreBefore: worldInfoBefore,
        loreAfter: worldInfoAfter,
        anchorBefore: beforeScenarioAnchor.trim(),
        anchorAfter: afterScenarioAnchor.trim(),
        mesExamples: mesExamplesArray.join(''),
        mesExamplesRaw: mesExamplesRawArray.join(''),
    };

    // Render the story string and combine with injections
    const storyString = renderStoryString(storyStringParams);
    let combinedStoryString = isInstruct ? formatInstructModeStoryString(storyString) : storyString;

    if (nativeToolPrompt && !combinedStoryString.includes(nativeToolPrompt)) {
        const formattedNativeToolPrompt = isInstruct
            ? formatInstructModeSystemPrompt(nativeToolPrompt)
            : nativeToolPrompt;
        combinedStoryString = `${formattedNativeToolPrompt}\n\n${combinedStoryString}`;
    }

    // Inject the story string as in-chat prompt (if needed)
    const applyStoryStringInject = main_api !== 'openai' && power_user.context.story_string_position === extension_prompt_types.IN_CHAT;
    if (applyStoryStringInject) {
        const depth = power_user.context.story_string_depth ?? 1;
        const role = power_user.context.story_string_role ?? extension_prompt_roles.SYSTEM;
        setExtensionPrompt(inject_ids.STORY_STRING, combinedStoryString, extension_prompt_types.IN_CHAT, depth, false, role);
        // Remove to prevent duplication
        combinedStoryString = '';
    } else {
        setExtensionPrompt(inject_ids.STORY_STRING, '', extension_prompt_types.IN_CHAT, 0);
    }

    // Story string rendered, safe to remove
    if (power_user.strip_examples) {
        mesExamplesArray = [];
    }

    // Inject all Depth prompts. Chat Completion does it separately
    let injectedIndices = [];
    if (main_api !== 'openai') {
        injectedIndices = await doChatInject(coreChat, isContinue);
    }

    if (main_api !== 'openai' && power_user.sysprompt.enabled) {
        jailbreak = power_user.prefer_character_jailbreak && jailbreak
            ? substituteParams(jailbreak, { original: power_user.sysprompt.post_history ?? '' })
            : baseChatReplace(power_user.sysprompt.post_history);

        // Only inject the jb if there is one
        if (jailbreak) {
            // When continuing generation of previous output, last user message precedes the message to continue
            if (isContinue) {
                coreChat.splice(coreChat.length - 1, 0, { mes: jailbreak, is_user: true });
            } else {
                // This operation will result in the injectedIndices indexes being off by one
                coreChat.push({ mes: jailbreak, is_user: true });
                // Add +1 to the elements to correct for the new PHI/Jailbreak message.
                injectedIndices.forEach(shiftUpByOne);
            }
        }
    }

    let chat2 = [];
    let continue_mag = '';
    let userMessageIndices = [];
    const lastUserMessageIndex = coreChat.findLastIndex(x => x.is_user);

    for (let i = coreChat.length - 1, j = 0; i >= 0; i--, j++) {
        if (main_api == 'openai') {
            chat2[i] = coreChat[j].mes;
            if (i === 0 && isContinue) {
                chat2[i] = chat2[i].slice(0, chat2[i].lastIndexOf(coreChat[j].mes) + coreChat[j].mes.length);
                continue_mag = coreChat[j].mes;
            }
            continue;
        }

        chat2[i] = formatMessageHistoryItem(coreChat[j], isInstruct, false);

        if (j === 0 && isInstruct) {
            // Reformat with the first output sequence (if any)
            chat2[i] = formatMessageHistoryItem(coreChat[j], isInstruct, force_output_sequence.FIRST);
        }

        if (lastUserMessageIndex >= 0 && j === lastUserMessageIndex && isInstruct && !isImpersonate) {
            // Reformat with the last input sequence (if any)
            chat2[i] = formatMessageHistoryItem(coreChat[j], isInstruct, force_output_sequence.LAST);
        }

        // Do not suffix the message for continuation
        if (i === 0 && isContinue) {
            // Pick something that's very unlikely to be in a message
            const FORMAT_TOKEN = '\u0000\ufffc\u0000\ufffd';

            if (isInstruct) {
                const originalMessage = String(coreChat[j].mes ?? '');
                coreChat[j].mes = originalMessage.replaceAll(FORMAT_TOKEN, '') + FORMAT_TOKEN;
                // Reformat with the last output sequence (if any)
                chat2[i] = formatMessageHistoryItem(coreChat[j], isInstruct, force_output_sequence.LAST);
                coreChat[j].mes = originalMessage;
            }

            chat2[i] = chat2[i].includes(FORMAT_TOKEN)
                ? chat2[i].slice(0, chat2[i].lastIndexOf(FORMAT_TOKEN))
                : chat2[i].slice(0, chat2[i].lastIndexOf(coreChat[j].mes) + coreChat[j].mes.length);
            continue_mag = coreChat[j].mes;
        }

        if (coreChat[j].is_user) {
            userMessageIndices.push(i);
        }
    }

    let addUserAlignment = isInstruct && power_user.instruct.user_alignment_message;
    let userAlignmentMessage = '';

    if (addUserAlignment) {
        const alignmentMessage = {
            name: name1,
            mes: substituteParams(power_user.instruct.user_alignment_message),
            is_user: true,
        };
        userAlignmentMessage = formatMessageHistoryItem(alignmentMessage, isInstruct, force_output_sequence.FIRST);
    }

    let oaiMessages = [];
    let oaiMessageExamples = [];

    if (main_api === 'openai') {
        oaiMessages = setOpenAIMessages(coreChat);
        oaiMessageExamples = setOpenAIMessageExamples(mesExamplesArray);
    }

    // hack for regeneration of the first message
    if (chat2.length == 0) {
        chat2.push('');
    }

    let examplesString = '';
    let chatString = addChatsPreamble(addChatsSeparator(''));
    let cyclePrompt = '';

    async function getMessagesTokenCount() {
        const encodeString = [
            combinedStoryString,
            examplesString,
            userAlignmentMessage,
            chatString,
            modifyLastPromptLine(''),
            cyclePrompt,
        ].join('').replace(/\r/gm, '');
        return getTokenCountAsync(encodeString, power_user.token_padding);
    }

    // Force pinned examples into the context
    let pinExmString;
    if (power_user.pin_examples) {
        pinExmString = examplesString = mesExamplesArray.join('');
    }

    // Only add the chat in context if past the greeting message
    if (isContinue && (chat2.length > 1 || main_api === 'openai')) {
        cyclePrompt = chat2.shift();
        // Adjust indices to account for the shift
        injectedIndices = injectedIndices.map(shiftDownByOne).filter(x => x >= 0);
        userMessageIndices = userMessageIndices.map(shiftDownByOne).filter(x => x >= 0);
    }

    // Collect enough messages to fill the context
    let arrMes = new Array(chat2.length);
    let tokenCount = await getMessagesTokenCount();
    let lastAddedIndex = 0;

    // Pre-allocate all injections first.
    // If it doesn't fit - user shot himself in the foot
    for (const index of injectedIndices) {
        // not needed for OAI prompting
        if (main_api == 'openai') {
            break;
        }

        const item = chat2[index];

        if (typeof item !== 'string') {
            continue;
        }

        tokenCount += await getTokenCountAsync(item.replace(/\r/gm, ''));
        if (tokenCount < this_max_context) {
            chatString = chatString + item;
            arrMes[index] = item;
            lastAddedIndex = Math.max(lastAddedIndex, index);
        } else {
            break;
        }
    }

    for (let i = 0; i < chat2.length; i++) {
        // not needed for OAI prompting
        if (main_api == 'openai') {
            break;
        }

        // Skip already injected messages
        if (arrMes[i] !== undefined) {
            continue;
        }

        const item = chat2[i];

        if (typeof item !== 'string') {
            continue;
        }

        tokenCount += await getTokenCountAsync(item.replace(/\r/gm, ''));
        if (tokenCount < this_max_context) {
            chatString = chatString + item;
            arrMes[i] = item;
            lastAddedIndex = Math.max(lastAddedIndex, i);
        } else {
            break;
        }
    }

    // Add user alignment message if last message is not a user message
    const stoppedAtUser = userMessageIndices.includes(lastAddedIndex);
    if (addUserAlignment && !stoppedAtUser) {
        tokenCount += await getTokenCountAsync(userAlignmentMessage.replace(/\r/gm, ''));
        chatString = userAlignmentMessage + chatString;
        arrMes.push(userAlignmentMessage);
        injectedIndices.push(arrMes.length - 1);
    }

    // Unsparse the array. Adjust injected indices
    const newArrMes = [];
    const newInjectedIndices = [];
    for (let i = 0; i < arrMes.length; i++) {
        if (arrMes[i] !== undefined) {
            newArrMes.push(arrMes[i]);
            if (injectedIndices.includes(i)) {
                newInjectedIndices.push(newArrMes.length - 1);
            }
        }
    }

    arrMes = newArrMes;
    injectedIndices = newInjectedIndices;

    if (main_api !== 'openai') {
        setInContextMessages(arrMes.length - injectedIndices.length, type);
    }

    // Estimate how many unpinned example messages fit in the context
    tokenCount = await getMessagesTokenCount();
    let count_exm_add = 0;
    if (!power_user.pin_examples) {
        for (let example of mesExamplesArray) {
            tokenCount += await getTokenCountAsync(example.replace(/\r/gm, ''));
            examplesString += example;
            if (tokenCount < this_max_context) {
                count_exm_add++;
            } else {
                break;
            }
        }
    }

    let mesSend = [];
    console.debug('calling runGenerate');

    if (isContinue) {
        // Coping mechanism for OAI spacing
        if (main_api === 'openai' && !cyclePrompt.endsWith(' ')) {
            cyclePrompt += oai_settings.continue_postfix;
            continue_mag += oai_settings.continue_postfix;
        }
    }

    const originalType = type;

    if (!dryRun) {
        is_send_press = true;
    }

    let generatedPromptCache = cyclePrompt || '';
    if (generatedPromptCache.length == 0 || type === 'continue') {
        console.debug('generating prompt');
        chatString = '';
        arrMes = arrMes.reverse();
        arrMes.forEach(function (item, i, arr) {
            // OAI doesn't need all of this
            if (main_api === 'openai') {
                return;
            }

            // Cohee: This removes a newline from the end of the last message in the context
            // Last prompt line will add a newline if it's not a continuation
            // In instruct mode it only removes it if wrap is enabled and it's not a quiet generation
            if (i === arrMes.length - 1 && type !== 'continue') {
                if (!isInstruct || (power_user.instruct.wrap && type !== 'quiet')) {
                    item = item.replace(/\n?$/, '');
                }
            }

            mesSend[mesSend.length] = { message: item, extensionPrompts: [] };
        });
    }

    let mesExmString = '';

    function setPromptString() {
        if (main_api == 'openai') {
            return;
        }

        console.debug('--setting Prompt string');
        mesExmString = pinExmString ?? mesExamplesArray.slice(0, count_exm_add).join('');

        if (mesSend.length) {
            mesSend[mesSend.length - 1].message = modifyLastPromptLine(mesSend[mesSend.length - 1].message);
        }
    }

    function modifyLastPromptLine(lastMesString) {
        //#########QUIET PROMPT STUFF PT2##############

        // Add quiet generation prompt at depth 0
        if (quiet_prompt && quiet_prompt.length) {
            // here name1 is forced for all quiet prompts..why?
            const name = name1;
            //checks if we are in instruct, if so, formats the chat as such, otherwise just adds the quiet prompt
            const quietAppend = isInstruct ? formatInstructModeChat(name, quiet_prompt, false, true, '', name1, name2, false) : `\n${quiet_prompt}`;

            //This begins to fix quietPrompts (particularly /sysgen) for instruct
            //previously instruct input sequence was being appended to the last chat message w/o '\n'
            //and no output sequence was added after the input's content.
            //TODO: respect output_sequence vs last_output_sequence settings
            //TODO: decide how to prompt this to clarify who is talking 'Narrator', 'System', etc.
            if (isInstruct) {
                lastMesString += quietAppend; // + power_user.instruct.output_sequence + '\n';
            } else {
                lastMesString += quietAppend;
            }


            // Ross: bailing out early prevents quiet prompts from respecting other instruct prompt toggles
            // for sysgen, SD, and summary this is desireable as it prevents the AI from responding as char..
            // but for idle prompting, we want the flexibility of the other prompt toggles, and to respect them as per settings in the extension
            // need a detection for what the quiet prompt is being asked for...

            // Bail out early?
            if (!isInstruct && !quietToLoud) {
                return lastMesString;
            }
        }


        // Get instruct mode line
        if (isInstruct && !isContinue) {
            const name = (quiet_prompt && !quietToLoud && !isImpersonate) ? (quietName ?? 'System') : (isImpersonate ? name1 : name2);
            const isQuiet = quiet_prompt && type == 'quiet';
            lastMesString += formatInstructModePrompt(name, isImpersonate, promptBias, name1, name2, isQuiet, quietToLoud);
        }

        // Get non-instruct impersonation line
        if (!isInstruct && isImpersonate && !isContinue) {
            const name = name1;
            if (!lastMesString.endsWith('\n')) {
                lastMesString += '\n';
            }
            lastMesString += name + ':';
        }

        // Add character's name
        // Force name append on continue (if not continuing on user message or first message)
        const isContinuingOnFirstMessage = chat.length === 1 && isContinue;
        if (!isInstruct && force_name2 && !isContinuingOnFirstMessage) {
            if (!lastMesString.endsWith('\n')) {
                lastMesString += '\n';
            }
            if (!isContinue || !(chat[chat.length - 1]?.is_user)) {
                lastMesString += `${name2}:`;
            }
        }

        return lastMesString;
    }

    async function checkPromptSize() {
        console.debug('---checking Prompt size');
        setPromptString();
        const jointMessages = mesSend.map((e) => `${e.extensionPrompts.join('')}${e.message}`).join('');
        const prompt = [
            combinedStoryString,
            mesExmString,
            addChatsPreamble(addChatsSeparator(jointMessages)),
            '\n',
            modifyLastPromptLine(''),
            generatedPromptCache,
        ].join('').replace(/\r/gm, '');
        let thisPromptContextSize = await getTokenCountAsync(prompt, power_user.token_padding);

        if (thisPromptContextSize > this_max_context) {        //if the prepared prompt is larger than the max context size...
            if (count_exm_add > 0) {                            // ..and we have example messages..
                count_exm_add--;                            // remove the example messages...
                await checkPromptSize();                            // and try agin...
            } else if (mesSend.length > 0) {                    // if the chat history is longer than 0
                mesSend.shift();                            // remove the first (oldest) chat entry..
                await checkPromptSize();                            // and check size again..
            } else {
                //end
                console.debug(`---mesSend.length = ${mesSend.length}`);
            }
        }
    }

    if (generatedPromptCache.length > 0 && main_api !== 'openai') {
        console.debug('---Generated Prompt Cache length: ' + generatedPromptCache.length);
        await checkPromptSize();
    } else {
        console.debug('---calling setPromptString ' + generatedPromptCache.length);
        setPromptString();
    }

    // For prompt bit itemization
    let mesSendString = '';

    async function getCombinedPrompt(isNegative) {
        // Only return if the guidance scale doesn't exist or the value is 1
        // Also don't return if constructing the neutral prompt
        if (isNegative && !useCfgPrompt) {
            return;
        }

        // OAI has its own prompt manager. No need to do anything here
        if (main_api === 'openai') {
            return '';
        }

        // Deep clone
        let finalMesSend = structuredClone(mesSend);

        if (useCfgPrompt) {
            const cfgPrompt = getCfgPrompt(cfgGuidanceScale, isNegative);
            if (cfgPrompt.value) {
                if (cfgPrompt.depth === 0) {
                    finalMesSend[finalMesSend.length - 1].message +=
                        /\s/.test(finalMesSend[finalMesSend.length - 1].message.slice(-1))
                            ? cfgPrompt.value
                            : ` ${cfgPrompt.value}`;
                } else {
                    // TODO: Make all extension prompts use an array/splice method
                    const lengthDiff = mesSend.length - cfgPrompt.depth;
                    const cfgDepth = lengthDiff >= 0 ? lengthDiff : 0;
                    const cfgMessage = finalMesSend[cfgDepth];
                    if (cfgMessage) {
                        if (!Array.isArray(finalMesSend[cfgDepth].extensionPrompts)) {
                            finalMesSend[cfgDepth].extensionPrompts = [];
                        }
                        finalMesSend[cfgDepth].extensionPrompts.push(`${cfgPrompt.value}\n`);
                    }
                }
            }
        }

        // Add prompt bias after everything else
        // Always run with continue
        if (!isInstruct && !isImpersonate) {
            if (promptBias.trim().length !== 0) {
                finalMesSend[finalMesSend.length - 1].message +=
                    /\s/.test(finalMesSend[finalMesSend.length - 1].message.slice(-1))
                        ? promptBias.trimStart()
                        : ` ${promptBias.trimStart()}`;
            }
        }

        // Flattens the multiple prompt objects to a string.
        const combine = () => {
            // Right now, everything is suffixed with a newline
            mesSendString = finalMesSend.map((e) => `${e.extensionPrompts.join('')}${e.message}`).join('');

            // add a custom dingus (if defined)
            mesSendString = addChatsSeparator(mesSendString);

            // add chat preamble
            mesSendString = addChatsPreamble(mesSendString);

            let combinedPrompt = [
                combinedStoryString,
                mesExmString,
                mesSendString,
                generatedPromptCache,
            ].join('').replace(/\r/gm, '');

            if (power_user.collapse_newlines) {
                combinedPrompt = collapseNewlines(combinedPrompt);
            }

            return combinedPrompt;
        };

        finalMesSend.forEach((item, i) => {
            item.injected = injectedIndices.includes(finalMesSend.length - i - 1);
        });

        let data = {
            api: main_api,
            combinedPrompt: null,
            description,
            personality,
            persona,
            scenario,
            char: name2,
            user: name1,
            worldInfoBefore,
            worldInfoAfter,
            beforeScenarioAnchor,
            afterScenarioAnchor,
            storyString,
            mesExmString,
            mesSendString,
            finalMesSend,
            generatedPromptCache,
            main: system,
            jailbreak,
            naiPreamble: nai_settings.preamble,
        };

        // Before returning the combined prompt, give available context related information to all subscribers.
        await eventSource.emit(event_types.GENERATE_BEFORE_COMBINE_PROMPTS, data);

        // If one or multiple subscribers return a value, forfeit the responsibillity of flattening the context.
        return !data.combinedPrompt ? combine() : data.combinedPrompt;
    }

    let finalPrompt = await getCombinedPrompt(false);

    const eventData = { prompt: finalPrompt, dryRun: dryRun };
    await eventSource.emit(event_types.GENERATE_AFTER_COMBINE_PROMPTS, eventData);
    finalPrompt = eventData.prompt;

    let maxLength = Number(amount_gen); // how many tokens the AI will be requested to generate
    let thisPromptBits = [];

    let generate_data;
    switch (main_api) {
        case 'koboldhorde':
        case 'kobold':
            if (main_api == 'koboldhorde' && horde_settings.auto_adjust_response_length) {
                maxLength = Math.min(maxLength, adjustedParams.maxLength);
                maxLength = Math.max(maxLength, MIN_LENGTH); // prevent validation errors
            }

            generate_data = {
                prompt: finalPrompt,
                gui_settings: true,
                max_length: maxLength,
                max_context_length: max_context,
                api_server: kai_settings.api_server,
            };

            if (kai_settings.preset_settings != 'gui') {
                const isHorde = main_api == 'koboldhorde';
                const presetSettings = koboldai_settings[koboldai_setting_names[kai_settings.preset_settings]];
                const maxContext = (adjustedParams && horde_settings.auto_adjust_context_length) ? adjustedParams.maxContextLength : max_context;
                generate_data = getKoboldGenerationData(finalPrompt, presetSettings, maxLength, maxContext, isHorde, type);
            }
            break;
        case 'textgenerationwebui': {
            const cfgValues = useCfgPrompt ? { guidanceScale: cfgGuidanceScale, negativePrompt: await getCombinedPrompt(true) } : null;
            generate_data = await getTextGenGenerationData(finalPrompt, maxLength, isImpersonate, isContinue, cfgValues, type);
            break;
        }
        case 'novel': {
            const cfgValues = useCfgPrompt ? { guidanceScale: cfgGuidanceScale } : null;
            const presetSettings = novelai_settings[novelai_setting_names[nai_settings.preset_settings_novel]];
            generate_data = getNovelGenerationData(finalPrompt, presetSettings, maxLength, isImpersonate, isContinue, cfgValues, type);
            break;
        }
        case 'openai': {
            let [prompt, counts] = await prepareOpenAIMessages({
                name2: name2,
                charDescription: description,
                charPersonality: personality,
                scenario: scenario,
                worldInfoBefore: worldInfoBefore,
                worldInfoAfter: worldInfoAfter,
                extensionPrompts: extension_prompts,
                bias: promptBias,
                type: type,
                quietPrompt: quiet_prompt,
                quietImage: quietImage,
                cyclePrompt: cyclePrompt,
                systemPromptOverride: system,
                jailbreakPromptOverride: jailbreak,
                messages: oaiMessages,
                messageExamples: oaiMessageExamples,
                includeNativeToolPrompt: !hideXmlToolExchanges,
            }, dryRun);
            generate_data = { prompt: prompt };

            // TODO: move these side-effects somewhere else, so this switch-case solely sets generate_data
            // counts will return false if the user has not enabled the token breakdown feature
            if (counts) {
                parseTokenCounts(counts, thisPromptBits);
            }

            if (!dryRun) {
                setInContextMessages(openai_messages_count, type);
            }
            break;
        }
    }

    await eventSource.emit(event_types.GENERATE_AFTER_DATA, generate_data, dryRun);

    if (dryRun) {
        return Promise.resolve();
    }

    // The prompt is built; the seed must not reach any later generation.
    clearNarrativeSeedPrompt();

    /**
     * Saves itemized prompt bits and calls streaming or non-streaming generation API.
     * @returns {Promise<void|*|Awaited<*>|String|{fromStream}|string|undefined|Object>}
     * @throws {Error|object} Error with message text, or Error with response JSON (OAI/Horde), or the actual response JSON (novel|textgenerationwebui|kobold)
     */
    async function finishGenerating() {
        if (power_user.console_log_prompts) {
            console.log(generate_data.prompt);
        }

        console.debug('rungenerate calling API');

        showStopButton();

        //set array object for prompt token itemization of this message
        let currentArrayEntry = Number(thisPromptBits.length - 1);
        let additionalPromptStuff = {
            ...thisPromptBits[currentArrayEntry],
            rawPrompt: generate_data.prompt || generate_data.input,
            mesId: getNextMessageId(type),
            allAnchors: await getAllExtensionPrompts(),
            chatInjects: injectedIndices?.map(index => arrMes[arrMes.length - index - 1])?.join('') || '',
            summarizeString: (extension_prompts['1_memory']?.value || ''),
            authorsNoteString: (extension_prompts['2_floating_prompt']?.value || ''),
            smartContextString: (extension_prompts.chromadb?.value || ''),
            chatVectorsString: (extension_prompts['3_vectors']?.value || ''),
            dataBankVectorsString: (extension_prompts['4_vectors_data_bank']?.value || ''),
            worldInfoString: worldInfoString,
            storyString: storyString,
            beforeScenarioAnchor: beforeScenarioAnchor,
            afterScenarioAnchor: afterScenarioAnchor,
            examplesString: examplesString,
            mesSendString: mesSendString,
            generatedPromptCache: generatedPromptCache,
            promptBias: promptBias,
            finalPrompt: finalPrompt,
            charDescription: description,
            charPersonality: personality,
            scenarioText: scenario,
            this_max_context: this_max_context,
            padding: power_user.token_padding,
            main_api: main_api,
            instruction: main_api !== 'openai' && power_user.sysprompt.enabled ? substituteParams(power_user.prefer_character_prompt && system ? system : power_user.sysprompt.content) : '',
            userPersona: (power_user.persona_description_position == persona_description_positions.IN_PROMPT ? (persona || '') : ''),
            tokenizer: getFriendlyTokenizerName(main_api).tokenizerName || '',
            presetName: getPresetManager()?.getSelectedPresetName() || '',
            messagesCount: main_api !== 'openai' ? mesSend.length : oaiMessages.length,
            examplesCount: main_api !== 'openai' ? (pinExmString ? mesExamplesArray.length : count_exm_add) : oaiMessageExamples.length,
        };

        //console.log(additionalPromptStuff);
        const itemizedIndex = itemizedPrompts.findIndex((item) => item.mesId === additionalPromptStuff.mesId);

        if (itemizedIndex !== -1) {
            itemizedPrompts[itemizedIndex] = additionalPromptStuff;
        } else {
            itemizedPrompts.push(additionalPromptStuff);
        }

        if (type !== 'quiet' && !isImpersonate) {
            prepareJSpaceGenerationCapture({
                type,
                mesId: additionalPromptStuff.mesId,
                promptData: additionalPromptStuff,
                requestData: generate_data,
                api: getGeneratingApi(),
                model: getGeneratingModel(),
            });
        }

        console.debug(`pushed prompt bits to itemizedPrompts array. Length is now: ${itemizedPrompts.length}`);

        if (isStreamingEnabled() && type !== 'quiet') {
            continue_mag = promptReasoning.removePrefix(continue_mag);
            // Composer submission is a one-shot user action and must not be inherited by tool recursion.
            const generateOptions = { automatic_trigger, force_name2, quiet_prompt, quietToLoud, skipWIAN, force_chid, signal, quietImage, quietName, jsonSchema, depth, nativeToolAutoContinue };
            const completedStreamingProcessor = new StreamingProcessor(type, generateOptions, dryRun, generation_started, continue_mag, promptReasoning);
            streamingProcessor = completedStreamingProcessor;
            if (isContinue) {
                // Save reply does add cycle text to the prompt, so it's not needed here
                completedStreamingProcessor.firstMessageText = '';
            }

            // Create and register the placeholder before waiting for response headers / the first token.
            // This gives workspace navigation a processor to pause throughout provider TTFT.
            const prepareBeforeRequest = canDetachWorkspaceGenerationType(type);
            if (prepareBeforeRequest) await completedStreamingProcessor.prepareWorkspaceStreaming();
            try {
                completedStreamingProcessor.generator = await sendStreamingRequest(type, generate_data, {
                    jsonSchema,
                    signal: completedStreamingProcessor.abortController.signal,
                });
            } catch (error) {
                if (!prepareBeforeRequest) throw error;
                completedStreamingProcessor.generator = async function* failedStreamingRequest() {
                    throw error;
                };
            }

            const processorOwnsActiveWorkspace = !completedStreamingProcessor.workspaceDetachable
                || (completedStreamingProcessor.workspaceSessionId === getChatWorkspaceSessionId()
                    && !completedStreamingProcessor.workspaceOutputPaused);
            // The request can finish connecting after its chat was detached.
            // Do not let that late continuation hide controls in another tab.
            if (processorOwnsActiveWorkspace) hideSwipeButtons();
            let getMessage = await completedStreamingProcessor.generate();
            try {
                let messageChunk = cleanUpMessage({
                getMessage: getMessage,
                isImpersonate: isImpersonate,
                isContinue: isContinue,
                displayIncompleteSentences: false,
                });

            if (isContinue) {
                getMessage = continue_mag + getMessage;
            }

            if (completedStreamingProcessor.isStopped) {
                if (streamingProcessor === completedStreamingProcessor) streamingProcessor = null;
                completedStreamingProcessor.markUIGenStopped();
                saveChatDebounced();
                return Object.defineProperties(new String(getMessage), {
                    'messageChunk': { value: messageChunk },
                    'fromStream': { value: true },
                });
            }

            const isStreamFinished = !completedStreamingProcessor.isStopped && completedStreamingProcessor.isFinished;
            const isStreamWithToolCalls = Array.isArray(completedStreamingProcessor.toolCalls) && completedStreamingProcessor.toolCalls.length;
            if (canPerformToolCalls && isStreamFinished && isStreamWithToolCalls) {
                const lastMessage = chat[chat.length - 1];
                const hasToolCalls = ToolManager.hasToolCalls(completedStreamingProcessor.toolCalls);
                const shouldDeleteMessage = type !== 'swipe' && ['', '...'].includes(lastMessage?.mes) && !lastMessage?.extra?.reasoning && ['', '...'].includes(completedStreamingProcessor.result);
                hasToolCalls && shouldDeleteMessage && await deleteLastMessage();
                if (hasToolCalls && !shouldDeleteMessage) {
                    await completedStreamingProcessor.finalizeIntermediaryMessage(completedStreamingProcessor.messageId, getMessage, { unlockUI: false });
                }
                const invocationResult = await ToolManager.invokeFunctionTools(completedStreamingProcessor.toolCalls, {
                    reasoningText: completedStreamingProcessor.reasoningHandler.reasoning,
                });
                const shouldStopGeneration = (!invocationResult.invocations.length && shouldDeleteMessage) || invocationResult.stealthCalls.length;
                if (hasToolCalls) {
                    if (shouldStopGeneration) {
                        if (Array.isArray(invocationResult.errors) && invocationResult.errors.length) {
                            ToolManager.showToolCallError(invocationResult.errors);
                        }
                        unblockGeneration(type);
                        if (streamingProcessor === completedStreamingProcessor) streamingProcessor = null;
                        return;
                    }

                    if (streamingProcessor === completedStreamingProcessor) streamingProcessor = null;
                    depth = depth + 1;
                    await ToolManager.saveFunctionToolInvocations(invocationResult.invocations);
                    return Generate('normal', { automatic_trigger, force_name2, quiet_prompt, quietToLoud, skipWIAN, force_chid, signal, quietImage, quietName, depth }, dryRun);
                }
            }

            if (isStreamFinished) {
                const finishResult = await completedStreamingProcessor.onFinishStreaming(completedStreamingProcessor.messageId, getMessage);
                if (streamingProcessor === completedStreamingProcessor) {
                    streamingProcessor = null;
                }
                if (!finishResult?.suppressAutoContinue) {
                    triggerAutoContinue(messageChunk, isImpersonate);
                }
                return Object.defineProperties(new String(getMessage), {
                    'messageChunk': { value: messageChunk },
                    'fromStream': { value: true },
                });
            }
            } finally {
                releaseWorkspaceStreamingProcessor(completedStreamingProcessor);
            }
        } else {
            return await sendGenerationRequest(type, generate_data, { jsonSchema });
        }
    }

    return finishGenerating().then(onSuccess, onError);

    /**
     * Handles the successful response from the generation API.
     * @param data
     * @returns {Promise<String|{fromStream}|*|string|string|void|Awaited<*>|undefined>}
     * @throws {Error} Throws an error if the response data contains an error message
     */
    async function onSuccess(data) {
        if (!data) return;

        if (data?.fromStream) {
            return data;
        }

        let messageChunk = '';

        // if an error was returned in data (textgenwebui), show it and throw it
        if (data.error) {
            unblockGeneration(type);

            if (data?.response) {
                toastr.error(data.response, t`API Error`, { preventDuplicates: true });
            }
            throw new Error(data?.response);
        }

        if (jsonSchema) {
            unblockGeneration(type);
            return extractJsonFromData(data, { returnInvalidJson: jsonSchema.returnInvalid ?? false });
        }

        //const getData = await response.json();
        let getMessage = extractMessageFromData(data);
        let title = extractTitleFromData(data);
        let reasoning = extractReasoningFromData(data);
        let imageUrls = extractImagesFromData(data);
        const reasoningSignature = extractReasoningSignatureFromData(data);
        const providerReport = extractProviderReport(data);
        const messageCost = providerReport?.cost ?? null;
        kobold_horde_model = title;

        const swipes = extractMultiSwipes(data, type);

        messageChunk = cleanUpMessage({
            getMessage: getMessage,
            isImpersonate: isImpersonate,
            isContinue: isContinue,
            displayIncompleteSentences: false,
        });


        reasoning = getRegexedString(reasoning, regex_placement.REASONING);

        if (power_user.trim_spaces) {
            reasoning = reasoning.trim();
        }

        if (isContinue) {
            continue_mag = promptReasoning.removePrefix(continue_mag);
            getMessage = continue_mag + getMessage;
        }

        //Formating
        const displayIncomplete = type === 'quiet' && !quietToLoud;
        getMessage = cleanUpMessage({
            getMessage: getMessage,
            isImpersonate: isImpersonate,
            isContinue: isContinue,
            displayIncompleteSentences: displayIncomplete,
        });

        if (isImpersonate) {
            $('#send_textarea').val(getMessage)[0].dispatchEvent(new Event('input', { bubbles: true }));
            await eventSource.emit(event_types.IMPERSONATE_READY, getMessage);
        } else if (type == 'quiet') {
            unblockGeneration(type);
            return getMessage;
        } else {
            // Without streaming we'll be having a full message on continuation. Treat it as a last chunk.
            if (originalType !== 'continue') {
                setPendingJSpaceResponse(data?.jspace);
                ({ type, getMessage } = await saveReply({ type, getMessage, title, swipes, reasoning, imageUrls, reasoningSignature, messageCost, providerReport }));
            } else {
                setPendingJSpaceResponse(data?.jspace);
                ({ type, getMessage } = await saveReply({ type: 'appendFinal', getMessage, title, swipes, reasoning, imageUrls, reasoningSignature, messageCost, providerReport }));
            }

            // This relies on `saveReply` having been called to add the message to the chat, so it must be last.
            parseAndSaveLogprobs(data, continue_mag);
        }

        if (canPerformToolCalls) {
            const hasToolCalls = ToolManager.hasToolCalls(data);
            const shouldDeleteMessage = type !== 'swipe' && ['', '...'].includes(getMessage) && !reasoning;
            hasToolCalls && shouldDeleteMessage && await deleteLastMessage();
            const invocationResult = await ToolManager.invokeFunctionTools(data, { reasoningText: reasoning });
            const shouldStopGeneration = (!invocationResult.invocations.length && shouldDeleteMessage) || invocationResult.stealthCalls.length;
            if (hasToolCalls) {
                if (shouldStopGeneration) {
                    if (Array.isArray(invocationResult.errors) && invocationResult.errors.length) {
                        ToolManager.showToolCallError(invocationResult.errors);
                    }
                    unblockGeneration(type);
                    return;
                }

                depth = depth + 1;
                await ToolManager.saveFunctionToolInvocations(invocationResult.invocations);
                return Generate('normal', { automatic_trigger, force_name2, quiet_prompt, quietToLoud, skipWIAN, force_chid, signal, quietImage, quietName, depth }, dryRun);
            }
        }

        // Native tool calling: detect XML tool tags in the non-streamed response text
        if (oai_settings.native_tool_calling && depth < ToolManager.RECURSE_LIMIT) {
            const parsedTool = parseNativeToolCallsForMessage(getMessage, reasoning);
            const parseOutcome = applyNativeToolCallParseToMessage(chat[chat.length - 1], parsedTool, { formatForDisplay: true });
            if (parseOutcome.parsedTool?.hasToolCalls) {
                const parseErrors = getNativeToolParseErrors(parseOutcome.parsedTool);
                const hasExecutableToolCalls = hasExecutableNativeToolSegments(parseOutcome.parsedTool);

                updateMessageBlock(chat.length - 1, chat[chat.length - 1]);

                if (parseErrors.length > 0) {
                    if (parseErrors[0]) {
                        ToolManager.showNativeToolCallParseError(parseErrors[0]);
                    }
                }

                if (!hasExecutableToolCalls) {
                    saveChatDebounced();
                    unblockGeneration(type);
                    generatedPromptCache = '';
                    return;
                }

                if (nativeToolMessageRequiresManualExecution(chat[chat.length - 1])) {
                    saveChatDebounced();
                    unblockGeneration(type);
                    generatedPromptCache = '';
                    return;
                }

                const executionResult = await executeNativeToolSegmentsForMessage(chat.length - 1, { signal });
                saveChatDebounced();

                const allowNativeToolAutoContinue = nativeToolAutoContinue ?? power_user.tool_auto_continue;
                if (!allowNativeToolAutoContinue || executionResult.stopped || executionResult.failed || !executionResult.anyContinue) {
                    unblockGeneration(type);
                    return;
                }

                const newOptions = { automatic_trigger, force_name2, quiet_prompt, quietToLoud, skipWIAN, force_chid, signal, quietImage, quietName, jsonSchema, depth: depth + 1, nativeToolAutoContinue };
                return Generate('normal', newOptions, dryRun);
            } else {
                const lastMsg = chat[chat.length - 1];
                if (lastMsg?.extra?.is_tool_call) {
                    delete lastMsg.extra.is_tool_call;
                    delete lastMsg.extra.tool_call_info;
                    delete lastMsg.extra.prefix_text;
                    delete lastMsg.extra.tool_call_parse_error;
                    delete lastMsg.extra.native_tool_segments;
                    delete lastMsg.extra.native_tool_execution;
                    const msgEl = $('#chat .mes').last();
                    msgEl.removeClass('tool-call-message');
                }
            }
        }

        if (type !== 'quiet') {
            playMessageSound();
        }

        const isAborted = abortController && abortController.signal.aborted;
        if (!isAborted && power_user.auto_swipe && generatedTextFiltered(getMessage)) {
            is_send_press = false;
            return await swipe(null, SWIPE_DIRECTION.RIGHT, { source: SWIPE_SOURCE.AUTO_SWIPE, repeated: true, forceMesId: chat.length - 1 });
        }

        saveChatDebounced();
        unblockGeneration(type);
        streamingProcessor = null;

        if (type !== 'quiet') {
            triggerAutoContinue(messageChunk, isImpersonate);
        }

        // Don't break the API chain that expects a single string in return
        return Object.defineProperty(new String(getMessage), 'messageChunk', { value: messageChunk });
    }

    /**
     * Exception handler for finishGenerating
     * @param {Error|object} exception Error or response JSON
     * @throws {Error|object} Re-throws the exception
     */
    function onError(exception) {
        // if the response JSON was thrown (novel|textgenerationwebui|kobold), show the error message
        if (typeof exception?.error?.message === 'string') {
            toastr.error(exception.error.message, t`Text generation error`, { timeOut: 10000, extendedTimeOut: 20000 });
        }

        unblockGeneration(type);
        console.log(exception);
        streamingProcessor = null;
        throw exception;
    }
}
//MARK: Generate() ends

/**
 * Stops the generation and any streaming if it is currently running.
 */
export function stopGeneration() {
    let stopped = false;
    if (streamingProcessor) {
        streamingProcessor.onStopStreaming();
        stopped = true;
    }
    if (abortController) {
        abortController.abort('Clicked stop button');
        hideStopButton();
        stopped = true;
    }
    eventSource.emit(event_types.GENERATION_STOPPED);
    return stopped;
}

/**
 * Injects extension prompts into chat messages.
 * @param {object[]} messages Array of chat messages
 * @param {boolean} isContinue Whether the generation is a continuation. If true, the extension prompts of depth 0 are injected at position 1.
 * @returns {Promise<number[]>} Array of indices where the extension prompts were injected
 */
async function doChatInject(messages, isContinue) {
    const injectedMessages = [];
    let totalInsertedMessages = 0;
    messages.reverse();

    const maxDepth = getExtensionPromptMaxDepth();
    for (let i = 0; i <= maxDepth; i++) {
        // Order of priority (most important go lower)
        const roles = [extension_prompt_roles.SYSTEM, extension_prompt_roles.USER, extension_prompt_roles.ASSISTANT];
        const names = {
            [extension_prompt_roles.SYSTEM]: '',
            [extension_prompt_roles.USER]: name1,
            [extension_prompt_roles.ASSISTANT]: name2,
        };
        const roleMessages = [];
        const separator = '\n';
        const wrap = false;

        for (const role of roles) {
            const extensionPrompt = String(await getExtensionPrompt(extension_prompt_types.IN_CHAT, i, separator, role, wrap)).trimStart();
            const isNarrator = role === extension_prompt_roles.SYSTEM;
            const isUser = role === extension_prompt_roles.USER;
            const name = names[role];

            if (extensionPrompt) {
                roleMessages.push({
                    name: name,
                    is_user: isUser,
                    mes: extensionPrompt,
                    extra: {
                        type: isNarrator ? system_message_types.NARRATOR : null,
                    },
                });
            }
        }

        if (roleMessages.length) {
            const depth = isContinue && i === 0 ? 1 : i;
            const injectIdx = Math.min(depth + totalInsertedMessages, messages.length);
            messages.splice(injectIdx, 0, ...roleMessages);
            totalInsertedMessages += roleMessages.length;
            injectedMessages.push(...roleMessages);
        }
    }

    const injectedIndices = injectedMessages.map(msg => messages.indexOf(msg));
    messages.reverse();
    return injectedIndices;
}

function flushWIInjections() {
    const depthPrefix = inject_ids.CUSTOM_WI_DEPTH;
    const outletPrefix = inject_ids.CUSTOM_WI_OUTLET('');

    for (const key of Object.keys(extension_prompts)) {
        if (key.startsWith(depthPrefix) || key.startsWith(outletPrefix)) {
            delete extension_prompts[key];
        }
    }
}

/**
 * Unblocks the UI after a generation is complete.
 * @param {string} [type] Generation type (optional)
 */
function unblockGeneration(type) {
    // Don't unblock if a parallel stream is still running
    if (type === 'quiet' && streamingProcessor && !streamingProcessor.isFinished) {
        return;
    }

    is_send_press = false;
    activateSendButtons();
    setGenerationProgress(0);
    flushEphemeralStoppingStrings();
    flushWIInjections();
}

export function getNextMessageId(type) {
    return type == 'swipe' ? chat.length - 1 : chat.length;
}

/**
 * Determines if the message should be auto-continued.
 * @param {string} messageChunk Current message chunk
 * @param {boolean} isImpersonate Is the user impersonation
 * @returns {boolean} Whether the message should be auto-continued
 */
export function shouldAutoContinue(messageChunk, isImpersonate) {
    if (!power_user.auto_continue.enabled) {
        console.debug('Auto-continue is disabled by user.');
        return false;
    }

    if (typeof messageChunk !== 'string') {
        console.debug('Not triggering auto-continue because message chunk is not a string');
        return false;
    }

    if (isImpersonate) {
        console.log('Continue for impersonation is not implemented yet');
        return false;
    }

    if (is_send_press) {
        console.debug('Auto-continue is disabled because a message is currently being sent.');
        return false;
    }

    if (abortController && abortController.signal.aborted) {
        console.debug('Auto-continue is not triggered because the generation was stopped.');
        return false;
    }

    if (power_user.auto_continue.target_length <= 0) {
        console.log('Auto-continue target length is 0, not triggering auto-continue');
        return false;
    }

    if (main_api === 'openai' && !power_user.auto_continue.allow_chat_completions) {
        console.log('Auto-continue for OpenAI is disabled by user.');
        return false;
    }

    const textareaText = String($('#send_textarea').val());
    const USABLE_LENGTH = 5;

    if (textareaText.length > 0) {
        console.log('Not triggering auto-continue because user input is not empty');
        return false;
    }

    if (messageChunk.trim().length > USABLE_LENGTH && chat.length) {
        const lastMessage = chat[chat.length - 1];
        const messageLength = getTokenCount(lastMessage.mes);
        const shouldAutoContinue = messageLength < power_user.auto_continue.target_length;

        if (shouldAutoContinue) {
            console.log(`Triggering auto-continue. Message tokens: ${messageLength}. Target tokens: ${power_user.auto_continue.target_length}. Message chunk: ${messageChunk}`);
            return true;
        } else {
            console.log(`Not triggering auto-continue. Message tokens: ${messageLength}. Target tokens: ${power_user.auto_continue.target_length}`);
            return false;
        }
    } else {
        console.log('Last generated chunk was empty, not triggering auto-continue');
        return false;
    }
}

/**
 * Triggers auto-continue if the message meets the criteria.
 * @param {string} messageChunk Current message chunk
 * @param {boolean} isImpersonate Is the user impersonation
 */
export function triggerAutoContinue(messageChunk, isImpersonate) {
    if (selected_group) {
        console.debug('Auto-continue is disabled for group chat');
        return;
    }

    if (shouldAutoContinue(messageChunk, isImpersonate)) {
        $('#option_continue').trigger('click');
    }
}

export function getBiasStrings(textareaText, type) {
    if (type == 'impersonate' || type == 'continue') {
        return { messageBias: '', promptBias: '', isUserPromptBias: false };
    }

    let promptBias = '';
    let messageBias = extractMessageBias(textareaText);

    // If user input is not provided, retrieve the bias of the most recent relevant message
    if (!textareaText) {
        for (let i = chat.length - 1; i >= 0; i--) {
            const mes = chat[i];
            if (type === 'swipe' && chat.length - 1 === i) {
                continue;
            }
            if (mes && (mes.is_user || mes.is_system || mes.extra?.type === system_message_types.NARRATOR)) {
                if (mes.extra?.bias?.trim()?.length > 0) {
                    promptBias = mes.extra.bias;
                }
                break;
            }
        }
    }

    promptBias = messageBias || promptBias || power_user.user_prompt_bias || '';
    const isUserPromptBias = promptBias === power_user.user_prompt_bias;

    // Substitute params for everything
    messageBias = substituteParams(messageBias);
    promptBias = substituteParams(promptBias);

    return { messageBias, promptBias, isUserPromptBias };
}

/**
 * @param {Object} chatItem Message history item.
 * @param {boolean} isInstruct Whether instruct mode is enabled.
 * @param {boolean|number} forceOutputSequence Whether to force the first/last output sequence for instruct mode.
 */
function formatMessageHistoryItem(chatItem, isInstruct, forceOutputSequence) {
    const isNarratorType = chatItem?.extra?.type === system_message_types.NARRATOR;
    const characterName = chatItem?.name ? chatItem.name : name2;
    const itemName = chatItem.is_user ? chatItem.name : characterName;
    const shouldPrependName = !isNarratorType;

    // If this symbol flag is set, completely ignore the message.
    // This can be used to hide messages without affecting the number of messages in the chat.
    if (chatItem.extra?.[IGNORE_SYMBOL]) {
        return '';
    }

    // Don't include a name if it's empty
    let textResult = chatItem?.name && shouldPrependName ? `${itemName}: ${chatItem.mes}\n` : `${chatItem.mes}\n`;

    if (isInstruct) {
        textResult = formatInstructModeChat(itemName, chatItem.mes, chatItem.is_user, isNarratorType, chatItem.force_avatar, name1, name2, forceOutputSequence);
    }

    return textResult;
}

/**
 * Removes all {{macros}} from a string.
 * @param {string} str String to remove macros from.
 * @returns {string} String with macros removed.
 */
export function removeMacros(str) {
    return (str ?? '').replace(/\{\{[\s\S]*?\}\}/gm, '').trim();
}

/**
 * Inserts a user message into the chat history.
 * @param {string} messageText Message text.
 * @param {string} messageBias Message bias.
 * @param {number} [insertAt] Optional index to insert the message at.
 * @param {boolean} [compact] Send as a compact display message.
 * @param {string} [name] Name of the user sending the message. Defaults to name1.
 * @param {string} [avatar] Avatar of the user sending the message. Defaults to user_avatar.
 * @returns {Promise<any>} A promise that resolves to the message when it is inserted.
 */
export async function sendMessageAsUser(messageText, messageBias, insertAt = null, compact = false, name = name1, avatar = user_avatar) {
    messageText = getRegexedString(messageText, regex_placement.USER_INPUT);

    const message = {
        name: name,
        is_user: true,
        is_system: false,
        send_date: getMessageTimeStamp(),
        mes: substituteParams(messageText),
        extra: {
            isSmallSys: compact,
        },
    };

    if (power_user.message_token_count_enabled) {
        message.extra.token_count = await getTokenCountAsync(message.mes, 0);
    }

    // Lock user avatar to a persona.
    if (avatar in power_user.personas) {
        message.force_avatar = getThumbnailUrl('persona', avatar);
    }

    if (messageBias) {
        message.extra.bias = messageBias;
        message.mes = removeMacros(message.mes);
    }

    await populateFileAttachment(message);
    statMesProcess(message, 'user', characters, this_chid, '');

    chat_metadata.tainted = true;

    if (typeof insertAt === 'number' && insertAt >= 0 && insertAt <= chat.length) {
        chat.splice(insertAt, 0, message);
        // Message mutations are immediately visible in memory. Coalesce their
        // full-chat persistence so input and generation are never network-gated.
        saveChatDebounced();
        await eventSource.emit(event_types.MESSAGE_SENT, insertAt);
        await reloadCurrentChat();
        await eventSource.emit(event_types.USER_MESSAGE_RENDERED, insertAt);
    } else {
        chat.push(message);
        saveChatDebounced();
        const chat_id = (chat.length - 1);
        await eventSource.emit(event_types.MESSAGE_SENT, chat_id);
        addOneMessage(message);
        await eventSource.emit(event_types.USER_MESSAGE_RENDERED, chat_id);
    }

    return message;
}

/**
 * Gets the maximum context token limit (the full context window size before subtracting response length).
 * @returns {number} The maximum context token limit for the current API.
 */
export function getMaxContextTokens() {
    if (main_api == 'kobold' || main_api == 'koboldhorde' || main_api == 'textgenerationwebui') {
        return max_context;
    }
    if (main_api == 'novel') {
        let this_max_context = Number(max_context);
        if (nai_settings.model_novel.includes('clio')) {
            this_max_context = Math.min(max_context, 8192);
        }
        if (nai_settings.model_novel.includes('kayra')) {
            this_max_context = Math.min(max_context, 8192);

            const subscriptionLimit = getKayraMaxContextTokens();
            if (typeof subscriptionLimit === 'number' && this_max_context > subscriptionLimit) {
                this_max_context = subscriptionLimit;
                console.log(`NovelAI subscription limit reached. Max context size is now ${this_max_context}`);
            }
        }
        if (nai_settings.model_novel.includes('erato')) {
            // subscriber limits coming soon
            this_max_context = Math.min(max_context, 8192);

            // Added special tokens and whatnot
            this_max_context -= 10;
        }
        return this_max_context;
    }
    if (main_api == 'openai') {
        return oai_settings.openai_max_context;
    }
    return 1487;
}

/**
 * Gets the maximum response token limit (the max generation/reply length).
 * @returns {number} The maximum response token limit for the current API.
 */
export function getMaxResponseTokens() {
    if (main_api == 'kobold' || main_api == 'koboldhorde' || main_api == 'textgenerationwebui' || main_api == 'novel') {
        return amount_gen;
    }
    if (main_api == 'openai') {
        return oai_settings.openai_max_tokens;
    }
    return 0;
}

/**
 * Gets the maximum usable prompt size for the current API.
 * @param {number|null} overrideResponseLength Optional override for the response length.
 * @returns {number} Maximum usable prompt size.
 */
export function getMaxPromptTokens(overrideResponseLength = null) {
    if (typeof overrideResponseLength !== 'number' || overrideResponseLength <= 0 || isNaN(overrideResponseLength)) {
        overrideResponseLength = null;
    }

    return getMaxContextTokens() - (overrideResponseLength || getMaxResponseTokens());
}

function parseTokenCounts(counts, thisPromptBits) {
    /**
     * @param {any[]} numbers
     */
    function getSum(...numbers) {
        return numbers.map(x => Number(x)).filter(x => !Number.isNaN(x)).reduce((acc, val) => acc + val, 0);
    }
    const total = getSum(Object.values(counts));

    thisPromptBits.push({
        oaiStartTokens: (counts?.start + counts?.controlPrompts) || 0,
        oaiPromptTokens: getSum(counts?.prompt, counts?.charDescription, counts?.charPersonality, counts?.scenario) || 0,
        oaiBiasTokens: counts?.bias || 0,
        oaiNudgeTokens: counts?.nudge || 0,
        oaiJailbreakTokens: counts?.jailbreak || 0,
        oaiImpersonateTokens: counts?.impersonate || 0,
        oaiExamplesTokens: (counts?.dialogueExamples + counts?.examples) || 0,
        oaiConversationTokens: (counts?.conversation + counts?.chatHistory) || 0,
        oaiNsfwTokens: counts?.nsfw || 0,
        oaiMainTokens: counts?.main || 0,
        oaiTotalTokens: total,
    });
}

function addChatsPreamble(mesSendString) {
    return main_api === 'novel'
        ? substituteParams(nai_settings.preamble) + '\n' + mesSendString
        : mesSendString;
}

function addChatsSeparator(mesSendString) {
    if (power_user.context.chat_start) {
        return substituteParams(power_user.context.chat_start + '\n') + mesSendString;
    } else {
        return mesSendString;
    }
}

/**
 * Duplicates a character.
 * @param {object} [options={}] - Options
 * @param {string} [options.avatar] - Avatar key of the character to duplicate. Uses current character if not provided.
 * @param {boolean} [options.silent=false] - Whether to skip the confirmation popup
 * @returns {Promise<string>} The avatar key of the duplicated character, or empty string if cancelled/failed
 */
export async function duplicateCharacter({ avatar = null, silent = false } = {}) {
    // Determine the character to duplicate
    let targetAvatar;
    if (avatar) {
        const character = characters.find(c => c.avatar === avatar);
        if (!character) {
            toastr.warning(t`Character not found: ${avatar}`);
            return '';
        }
        targetAvatar = avatar;
    } else {
        if (this_chid === undefined || !characters[this_chid]) {
            toastr.warning(t`You must first select a character to duplicate!`);
            return '';
        }
        targetAvatar = characters[this_chid].avatar;
    }

    // Show confirmation unless silent
    if (!silent) {
        const confirmMessage = $(await renderTemplateAsync('duplicateConfirm'));
        const confirm = await callGenericPopup(confirmMessage, POPUP_TYPE.CONFIRM);

        if (!confirm) {
            console.log('User cancelled duplication');
            return '';
        }
    }

    const body = { avatar_url: targetAvatar };
    const response = await fetch('/api/characters/duplicate', {
        method: 'POST',
        headers: getRequestHeaders(),
        body: JSON.stringify(body),
    });

    if (!response.ok) {
        toastr.error(t`Failed to duplicate character`);
        return '';
    }

    toastr.success(t`Character Duplicated`);
    const data = await response.json();
    await eventSource.emit(event_types.CHARACTER_DUPLICATED, { oldAvatar: targetAvatar, newAvatar: data.path });
    await getCharacters();

    return data.path;
}

function setInContextMessages(msgInContextCount, type) {
    chatElement.find('.mes').removeClass('lastInContext');

    if (type === 'swipe' || type === 'regenerate' || type === 'continue') {
        msgInContextCount++;
    }

    const lastMessageBlock = chatElement.find('.mes:not([is_system="true"]), .mes.toolCall').eq(-msgInContextCount);
    lastMessageBlock.addClass('lastInContext');

    if (lastMessageBlock.length === 0) {
        const firstMessageId = getFirstDisplayedMessageId();
        chatElement.find(`.mes[mesid="${firstMessageId}"]`).addClass('lastInContext');
    }

    // Update last id to chat. No metadata save on purpose, gets hopefully saved via another call
    const lastMessageId = Math.max(0, chat.length - msgInContextCount);
    chat_metadata.lastInContextMessageId = lastMessageId;
}

/**
 * @typedef {object} AdditionalRequestOptions
 * @property {JsonSchema} [jsonSchema]
 * @property {AbortSignal} [signal]
 */

/**
 * Sends a non-streaming request to the API.
 * @param {string} type Generation type
 * @param {object} data Generation data
 * @param {AdditionalRequestOptions} [options] Additional options for the generation request
 * @returns {Promise<object>} Response data from the API
 * @throws {Error|object}
 */
export async function sendGenerationRequest(type, data, options = {}) {
    if (main_api === 'openai') {
        return await sendOpenAIRequest(type, data.prompt, abortController.signal, options);
    }

    if (main_api === 'koboldhorde') {
        return await generateHorde(data.prompt, data, abortController.signal, true);
    }

    const response = await fetch(getGenerateUrl(main_api), {
        method: 'POST',
        headers: getRequestHeaders(),
        cache: 'no-cache',
        body: JSON.stringify(data),
        signal: abortController.signal,
    });

    if (!response.ok) {
        throw await response.json();
    }

    return await response.json();
}

/**
 * Sends a streaming request to the API.
 * @param {string} type Generation type
 * @param {object} data Generation data
 * @param {AdditionalRequestOptions} [options] Additional options for the generation request
 * @returns {Promise<any>} Streaming generator
 */
export async function sendStreamingRequest(type, data, options = {}) {
    const signal = options.signal ?? streamingProcessor?.abortController?.signal ?? abortController?.signal;
    if (signal?.aborted) {
        throw new Error('Generation was aborted.');
    }

    switch (main_api) {
        case 'openai':
            return await sendOpenAIRequest(type, data.prompt, signal, options);
        case 'textgenerationwebui':
            return await generateTextGenWithStreaming(data, signal);
        case 'novel':
            return await generateNovelWithStreaming(data, signal);
        case 'kobold':
            return await generateKoboldWithStreaming(data, signal);
        default:
            throw new Error('Streaming is enabled, but the current API does not support streaming.');
    }
}

/**
 * Gets the generation endpoint URL for the specified API.
 * @param {string} api API name
 * @returns {string} Generation URL
 * @throws {Error} If the API is unknown
 */
export function getGenerateUrl(api) {
    switch (api) {
        case 'kobold':
            return '/api/backends/kobold/generate';
        case 'koboldhorde':
            return '/api/backends/koboldhorde/generate';
        case 'textgenerationwebui':
            return '/api/backends/text-completions/generate';
        case 'novel':
            return '/api/novelai/generate';
        default:
            throw new Error(`Unknown API: ${api}`);
    }
}

function extractTitleFromData(data) {
    if (main_api == 'koboldhorde') {
        return data.workerName;
    }

    return undefined;
}

/**
 * Extracts the image from the response data.
 * @param {object} data Response data
 * @param {object} [options] Extraction options
 * @param {string} [options.mainApi] Main API to use
 * @param {string} [options.chatCompletionSource] Chat completion source
 * @returns {string[]} Extracted images or empty array
 */
function extractImagesFromData(data, { mainApi = null, chatCompletionSource = null } = {}) {
    switch (mainApi ?? main_api) {
        case 'openai': {
            switch (chatCompletionSource ?? oai_settings.chat_completion_source) {
                case chat_completion_sources.VERTEXAI:
                case chat_completion_sources.MAKERSUITE: {
                    const inlineData = data?.responseContent?.parts?.filter(x => x.inlineData && !x.thought)?.map(x => x.inlineData);
                    if (Array.isArray(inlineData) && inlineData.length > 0) {
                        return inlineData.map(x => `data:${x.mimeType};base64,${x.data}`).filter(isDataURL);
                    }
                } break;
                case chat_completion_sources.OPENROUTER: {
                    const imageUrl = data?.choices[0]?.message?.images?.filter(x => x.type === 'image_url')?.map(x => x?.image_url?.url);
                    if (Array.isArray(imageUrl) && imageUrl.length > 0) {
                        return imageUrl.filter(isDataURL);
                    }
                    // TODO: Handle remote URLs
                }
            }
        } break;
    }

    return [];
}

/**
 * parseAndSaveLogprobs receives the full data response for a non-streaming
 * generation, parses logprobs for all tokens in the message, and saves them
 * to the currently active message.
 * @param {object} data - response data containing all tokens/logprobs
 * @param {string} continueFrom - for 'continue' generations, the prompt
 *  */
function parseAndSaveLogprobs(data, continueFrom) {
    /** @type {import('./scripts/logprobs.js').TokenLogprobs[] | null} */
    let logprobs = null;

    switch (main_api) {
        case 'novel':
            // parser only handles one token/logprob pair at a time
            logprobs = data.logprobs?.map(parseNovelAILogprobs) || null;
            break;
        case 'openai':
            // OAI and other chat completion APIs must handle this earlier in
            // `sendOpenAIRequest`. `data` for these APIs is just a string with
            // the text of the generated message, logprobs are not included.
            return;
        case 'textgenerationwebui':
            switch (textgen_settings.type) {
                case textgen_types.LLAMACPP: {
                    logprobs = data?.completion_probabilities?.map(x => parseTextgenLogprobs(x.content, [x])) || null;
                } break;
                case textgen_types.KOBOLDCPP:
                case textgen_types.VLLM:
                case textgen_types.INFERMATICAI:
                case textgen_types.APHRODITE:
                case textgen_types.MANCER:
                case textgen_types.TABBY: {
                    logprobs = parseTabbyLogprobs(data) || null;
                } break;
            } break;
        default:
            return;
    }

    saveLogprobsForActiveMessage(logprobs, continueFrom);
}

/**
 * Extracts the message from the response data.
 * @param {object} data Response data
 * @param {string} activeApi If it's set, ignores active API
 * @returns {string} Extracted message
 */
export function extractMessageFromData(data, activeApi = null) {
    function getResult() {
        if (typeof data === 'string') {
            return data;
        }

        switch (activeApi ?? main_api) {
            case 'kobold':
                return data.results[0].text;
            case 'koboldhorde':
                return data.text;
            case 'textgenerationwebui':
                return data.choices?.[0]?.text ?? data.choices?.[0]?.message?.content ?? data.content ?? data.response ?? data[0]?.content ?? '';
            case 'novel':
                return data.output;
            case 'openai':
                return data?.content?.filter(p => p.type === 'text')?.map(p => p.text)?.join('\n\n') ?? data?.choices?.[0]?.message?.content ?? data?.choices?.[0]?.text ?? data?.text ?? data?.message?.content?.[0]?.text ?? data?.message?.tool_plan ?? '';
            default:
                return '';
        }
    }

    const result = getResult();
    return Array.isArray(result) ? result.map(x => x.text).filter(x => x).join('') : result;
}

/**
 * Extracts provider reporting metadata from a response payload when available.
 * @param {object} data Response data
 * @returns {{ cost: number|string|null, energy: object|null } | null}
 */
function extractProviderReport(data) {
    if (!data || typeof data !== 'object') {
        return null;
    }

    const costCandidates = [
        data?.cost?.request_cost_usd,
        data?.cost?.total_cost_usd,
        data?.cost?.usd,
        data?.usage?.cost,
        data?.usage?.total_cost,
        typeof data?.cost !== 'object' ? data?.cost : null,
        data?.total_cost,
    ];

    let cost = null;
    for (const candidate of costCandidates) {
        if (typeof candidate === 'number' && Number.isFinite(candidate)) {
            cost = candidate;
            break;
        }
        if (typeof candidate === 'string' && candidate.trim()) {
            cost = candidate.trim();
            break;
        }
    }

    const energy = data?.energy && typeof data.energy === 'object' ? structuredClone(data.energy) : null;

    if (cost === null && energy === null) {
        return null;
    }

    return { cost, energy };
}

/**
 * Extracts JSON from the response data.
 * @param {object} data Response data
 * @param {object} [options] Extraction options
 * @param {string} [options.mainApi] Main API to use
 * @param {string} [options.chatCompletionSource] Chat completion source
 * @param {boolean} [options.returnInvalidJson=false] Whether to return the raw JSON string even if it fails to parse
 * @returns {string} Extracted JSON string from the response data
 */
export function extractJsonFromData(data, { mainApi = null, chatCompletionSource = null, returnInvalidJson = false } = {}) {
    mainApi = mainApi ?? main_api;
    chatCompletionSource = chatCompletionSource ?? oai_settings.chat_completion_source;

    const tryParse = (/** @type {string} */ value) => {
        try {
            return JSON.parse(value);
        } catch (e) {
            console.debug('Failed to parse content as JSON.', e);
        }
    };

    let result = {};

    switch (mainApi) {
        case 'openai': {
            const text = extractMessageFromData(data, mainApi);
            switch (chatCompletionSource) {
                case chat_completion_sources.CLAUDE:
                    result = data?.content?.find(x => x.type === 'tool_use')?.input;
                    break;
                case chat_completion_sources.PERPLEXITY:
                    result = tryParse(removeReasoningFromString(text));
                    if (!result && returnInvalidJson) {
                        return text;
                    }
                    break;
                case chat_completion_sources.VERTEXAI:
                case chat_completion_sources.MAKERSUITE:
                case chat_completion_sources.DEEPSEEK:
                case chat_completion_sources.AI21:
                case chat_completion_sources.GROQ:
                case chat_completion_sources.POLLINATIONS:
                case chat_completion_sources.AIMLAPI:
                case chat_completion_sources.OPENAI:
                case chat_completion_sources.OPENROUTER:
                case chat_completion_sources.MISTRALAI:
                case chat_completion_sources.CUSTOM:
                case chat_completion_sources.COHERE:
                case chat_completion_sources.XAI:
                case chat_completion_sources.ELECTRONHUB:
                case chat_completion_sources.CHUTES:
                case chat_completion_sources.AZURE_OPENAI:
                case chat_completion_sources.ZAI:
                case chat_completion_sources.ANTSEED:
                default:
                    result = tryParse(text);
                    if (!result && returnInvalidJson) {
                        return text;
                    }
                    break;
            }
        } break;
    }

    return JSON.stringify(result ?? {});
}

/**
 * Extracts multiswipe swipes from the response data.
 * @param {Object} data Response data
 * @param {string} type Type of generation
 * @returns {string[]} Array of extra swipes
 */
function extractMultiSwipes(data, type) {
    const swipes = [];

    if (!data) {
        return swipes;
    }

    if (type === 'continue' || type === 'impersonate' || type === 'quiet') {
        return swipes;
    }

    if (main_api === 'textgenerationwebui' && textgen_settings.type === textgen_types.LLAMACPP) {
        if (!Array.isArray(data)) {
            return swipes;
        }

        const multiSwipeCount = data.length - 1;
        if (multiSwipeCount <= 0) {
            return swipes;
        }

        for (let i = 1; i < data.length; i++) {
            const text = data?.[i]?.content ?? '';
            swipes.push(text);
        }
    }

    if (main_api === 'openai' || (main_api === 'textgenerationwebui' && [textgen_types.MANCER, textgen_types.VLLM, textgen_types.APHRODITE, textgen_types.TABBY, textgen_types.INFERMATICAI].includes(textgen_settings.type))) {
        if (!Array.isArray(data.choices)) {
            return swipes;
        }

        const multiSwipeCount = data.choices.length - 1;

        if (multiSwipeCount <= 0) {
            return swipes;
        }

        for (let i = 1; i < data.choices.length; i++) {
            const text = data?.choices[i]?.message?.content ?? data?.choices[i]?.text ?? '';
            swipes.push(text);
        }
    }

    const cleanedSwipes = swipes.map(text => cleanUpMessage({
        getMessage: text,
        isImpersonate: false,
        isContinue: false,
        displayIncompleteSentences: false,
    }));

    return cleanedSwipes;
}

/**
 * Formats a message according to user settings
 * @param {object} [options] - Additional options.
 * @param {string} [options.getMessage] The message to clean up
 * @param {boolean} [options.isImpersonate] Whether this is an impersonated message
 * @param {boolean} [options.isContinue] Whether this is a continued message
 * @param {boolean} [options.displayIncompleteSentences] Whether to keep incomplete sentences at the end.
 * @param {array} [options.stoppingStrings] Array of stopping strings.
 * @param {boolean} [options.includeUserPromptBias] Whether to permit prepending the user prompt bias at the beginning.
 * @param {boolean} [options.trimNames] Whether to allow trimming "{{char}}:" or "{{user}}:" from the beginning.
 * @param {boolean} [options.trimWrongNames] Whether to allow deleting responses prefixed by the incorrect name, depending on isImpersonate
 *
 * @returns {string} The formatted message
 */
export function cleanUpMessage({ getMessage, isImpersonate, isContinue, displayIncompleteSentences = false, stoppingStrings = null, includeUserPromptBias = true, trimNames = true, trimWrongNames = true } = {}) {
    if (arguments.length > 0 && typeof arguments[0] !== 'object') {
        console.trace('cleanUpMessage called with positional arguments. Please use an object instead.');
        [getMessage, isImpersonate, isContinue, displayIncompleteSentences, stoppingStrings, includeUserPromptBias, trimNames, trimWrongNames] = arguments;
    }

    if (!getMessage) {
        return '';
    }

    // Add the prompt bias before anything else
    if (
        includeUserPromptBias &&
        power_user.user_prompt_bias &&
        !isImpersonate &&
        !isContinue &&
        power_user.user_prompt_bias.length !== 0
    ) {
        getMessage = substituteParams(power_user.user_prompt_bias) + getMessage;
    }

    // Allow for caching of stopping strings. getStoppingStrings is an expensive function, especially with macros
    // enabled, so for streaming, we call it once and then pass it into each cleanUpMessage call.
    if (!stoppingStrings) {
        stoppingStrings = getStoppingStrings(isImpersonate, isContinue, main_api);
    }

    for (const stoppingString of stoppingStrings) {
        if (stoppingString.length) {
            for (let j = stoppingString.length; j > 0; j--) {
                if (getMessage.slice(-j) === stoppingString.slice(0, j)) {
                    getMessage = getMessage.slice(0, -j);
                    break;
                }
            }
        }
    }

    // Regex uses vars, so add before formatting
    getMessage = getRegexedString(getMessage, isImpersonate ? regex_placement.USER_INPUT : regex_placement.AI_OUTPUT);

    if (power_user.collapse_newlines) {
        getMessage = collapseNewlines(getMessage);
    }

    // trailing invisible whitespace before every newlines, on a multiline string
    // "trailing whitespace on newlines       \nevery line of the string    \n?sample text" ->
    // "trailing whitespace on newlines\nevery line of the string\nsample text"
    getMessage = getMessage.replace(/[^\S\r\n]+$/gm, '');

    if (trimWrongNames) {
        // If this is an impersonation, delete the entire response if it starts with "{{char}}:"
        // If this isn't an impersonation, delete the entire response if it starts with "{{user}}:"
        // Also delete any trailing text that starts with the wrong name.
        // This only occurs if the corresponding "power_user.allow_nameX_display" is false.

        let wrongName = isImpersonate
            ? (!power_user.allow_name2_display ? name2 : '')  // char
            : (!power_user.allow_name1_display ? name1 : '');  // user

        if (wrongName) {
            // If the message starts with the wrong name, delete the entire response
            let startIndex = getMessage.indexOf(`${wrongName}:`);
            if (startIndex === 0) {
                getMessage = '';
                console.debug(`Message started with the wrong name: "${wrongName}" - response was deleted.`);
            }

            // If there is trailing text starting with the wrong name, trim it off.
            startIndex = getMessage.indexOf(`\n${wrongName}:`);
            if (startIndex >= 0) {
                getMessage = getMessage.substring(0, startIndex);
            }
        }
    }

    if (getMessage.indexOf('<|endoftext|>') != -1) {
        getMessage = getMessage.substring(0, getMessage.indexOf('<|endoftext|>'));
    }
    const isInstruct = power_user.instruct.enabled && main_api !== 'openai';
    const isNotEmpty = (str) => str && str.trim() !== '';
    if (isInstruct && power_user.instruct.stop_sequence) {
        if (getMessage.indexOf(power_user.instruct.stop_sequence) != -1) {
            getMessage = getMessage.substring(0, getMessage.indexOf(power_user.instruct.stop_sequence));
        }
    }
    // Hana: Only use the first sequence (should be <|model|>)
    // of the prompt before <|user|> (as KoboldAI Lite does it).
    if (isInstruct && isNotEmpty(power_user.instruct.input_sequence)) {
        if (getMessage.indexOf(power_user.instruct.input_sequence) != -1) {
            getMessage = getMessage.substring(0, getMessage.indexOf(power_user.instruct.input_sequence));
        }
    }

    // Remove instruct sequences leaking to the output
    if (isInstruct && power_user.instruct.sequences_as_stop_strings) {
        const sequences = [
            { value: power_user.instruct.input_sequence, apply: isImpersonate && isNotEmpty(power_user.instruct.input_sequence) },
            { value: power_user.instruct.output_sequence, apply: !isImpersonate && isNotEmpty(power_user.instruct.output_sequence) },
            { value: power_user.instruct.last_output_sequence, apply: !isImpersonate && isNotEmpty(power_user.instruct.last_output_sequence) },
        ];
        for (const seq of sequences.filter(s => s.apply)) {
            seq.value.split('\n').filter(line => line.trim() !== '').forEach(line => { getMessage = getMessage.replaceAll(line, ''); });
        }
    }

    // clean-up group message from excessive generations
    if (selected_group) {
        getMessage = cleanGroupMessage(getMessage);
    }

    if (!power_user.allow_name2_display) {
        const name2Escaped = escapeRegex(name2);
        getMessage = getMessage.replace(new RegExp(`(^|\n)${name2Escaped}:\\s*`, 'g'), '$1');
    }

    if (isImpersonate) {
        getMessage = getMessage.trim();
    }

    if (power_user.auto_fix_generated_markdown) {
        getMessage = fixMarkdown(getMessage, false);
    }

    if (trimNames) {
        // If this is an impersonation, trim "{{user}}:" from the beginning
        // If this isn't an impersonation, trim "{{char}}:" from the beginning.
        // Only applied when the corresponding "power_user.allow_nameX_display" is false.
        const nameToTrim2 = isImpersonate
            ? (!power_user.allow_name1_display ? name1 : '')  // user
            : (!power_user.allow_name2_display ? name2 : '');  // char

        if (nameToTrim2 && getMessage.startsWith(nameToTrim2 + ':')) {
            getMessage = getMessage.replace(nameToTrim2 + ':', '');
            getMessage = getMessage.trimStart();
        }
    }

    if (isImpersonate) {
        getMessage = getMessage.trim();
    }

    if (!displayIncompleteSentences && power_user.trim_sentences) {
        getMessage = trimToEndSentence(getMessage);
    }

    if (power_user.trim_spaces && !PromptReasoning.getLatestPrefix()) {
        getMessage = getMessage.trim();
    }

    return getMessage;
}

/**
 * Adds an image to the message.
 * @param {object} message Message object
 * @param {object} sources Image sources
 * @param {string[]} [sources.imageUrls] Image URLs
 *
 * @returns {Promise<void>}
 */
async function processImageAttachment(message, { imageUrls }) {
    if (!Array.isArray(imageUrls) || imageUrls.length === 0) {
        return;
    }

    for (const [index, imageUrl] of imageUrls.filter(onlyUnique).entries()) {
        if (!imageUrl) {
            continue;
        }

        let url = imageUrl;
        if (isDataURL(url)) {
            const fileName = `inline_image_${Date.now().toString()}_${index}`;
            const [mime, base64] = /^data:(.*?);base64,(.*)$/.exec(imageUrl).slice(1);
            url = await saveBase64AsFile(base64, message.name, fileName, mime.split('/')[1]);
        }
        saveImageToMessage({ image: url, inline: true }, message);
    }
}

/**
 * Saves a resulting message to the chat.
 * @param {SaveReplyParams} params
 * @returns {Promise<SaveReplyResult>} Promise when the message is saved
 *
 * @typedef {object} SaveReplyParams
 * @property {string} type Type of generation
 * @property {string} getMessage Generated message
 * @property {boolean} [fromStreaming] If the message is from streaming
 * @property {string} [title] Message tooltip
 * @property {string[]} [swipes] Extra swipes
 * @property {string} [reasoning] Message reasoning
 * @property {string[]} [imageUrls] Links to images
 * @property {string?} [reasoningSignature] Encrypted signature of the reasoning text
 * @property {number|string|null} [messageCost] Message cost reported by the provider
 * @property {{ cost: number|string|null, energy: object|null } | null} [providerReport] Provider reporting metadata
 *
 * @typedef {object} SaveReplyResult
 * @property {string} type Type of generation
 * @property {string} getMessage Generated message
 */
export async function saveReply({ type, getMessage, fromStreaming = false, title = '', swipes = [], reasoning = '', imageUrls = [], reasoningSignature = null, messageCost = null, providerReport = null }) {
    // Backward compatibility
    if (arguments.length > 1 && typeof arguments[0] !== 'object') {
        console.trace('saveReply called with positional arguments. Please use an object instead.');
        [type, getMessage, fromStreaming, title, swipes, reasoning, imageUrls, reasoningSignature, messageCost, providerReport] = arguments;
    }

    const lastMessage = chat[chat.length - 1];

    if (type != 'append' && type != 'continue' && type != 'appendFinal' && chat.length && (lastMessage.swipe_id === undefined ||
        lastMessage.is_user)) {
        type = 'normal';
    }

    if (chat.length && (!lastMessage.extra || typeof lastMessage.extra !== 'object')) {
        lastMessage.extra = {};
    }

    // Coerce null/undefined to empty string
    if (chat.length && !lastMessage.extra.reasoning) {
        lastMessage.extra.reasoning = '';
    }

    if (!reasoning) {
        reasoning = '';
    }

    let oldMessage = '';
    const generationFinished = new Date();
    if (type === 'swipe') {
        oldMessage = lastMessage.mes;
        lastMessage.swipes.length++;
        if (lastMessage.swipe_id === lastMessage.swipes.length - 1) {
            lastMessage.title = title;
            lastMessage.mes = getMessage;
            lastMessage.gen_started = generation_started;
            lastMessage.gen_finished = generationFinished;
            lastMessage.send_date = getMessageTimeStamp();
            lastMessage.extra.api = getGeneratingApi();
            lastMessage.extra.model = getGeneratingModel();
            lastMessage.extra.reasoning = reasoning;
            applyNarrativeSeedToExtra(lastMessage.extra);
            lastMessage.extra.reasoning_duration = null;
            lastMessage.extra.reasoning_signature = reasoningSignature;
            lastMessage.extra.message_cost = messageCost;
            lastMessage.extra.provider_report = providerReport ? structuredClone(providerReport) : null;
            await processImageAttachment(lastMessage, { imageUrls });
            if (power_user.message_token_count_enabled) {
                const tokenCountText = (reasoning || '') + lastMessage.mes;
                lastMessage.extra.token_count = await getTokenCountAsync(tokenCountText, 0);
            }
            const chat_id = (chat.length - 1);
            !fromStreaming && await eventSource.emit(event_types.MESSAGE_RECEIVED, chat_id, type);
            addOneMessage(chat[chat_id], { type: 'swipe' });
            !fromStreaming && await eventSource.emit(event_types.CHARACTER_MESSAGE_RENDERED, chat_id, type);
        } else {
            lastMessage.mes = getMessage;
        }
    } else if (type === 'append' || type === 'continue') {
        console.debug('Trying to append.');
        oldMessage = lastMessage.mes;
        lastMessage.title = title;
        lastMessage.mes += getMessage;
        lastMessage.gen_started = generation_started;
        lastMessage.gen_finished = generationFinished;
        lastMessage.send_date = getMessageTimeStamp();
        lastMessage.extra.api = getGeneratingApi();
        lastMessage.extra.model = getGeneratingModel();
        lastMessage.extra.reasoning = reasoning;
        lastMessage.extra.reasoning_duration = null;
        lastMessage.extra.reasoning_signature = reasoningSignature;
        lastMessage.extra.message_cost = messageCost;
        lastMessage.extra.provider_report = providerReport ? structuredClone(providerReport) : null;
        await processImageAttachment(lastMessage, { imageUrls });
        if (power_user.message_token_count_enabled) {
            const tokenCountText = (reasoning || '') + lastMessage.mes;
            lastMessage.extra.token_count = await getTokenCountAsync(tokenCountText, 0);
        }
        const chat_id = (chat.length - 1);
        !fromStreaming && await eventSource.emit(event_types.MESSAGE_RECEIVED, chat_id, type);
        addOneMessage(chat[chat_id], { type: 'swipe' });
        !fromStreaming && await eventSource.emit(event_types.CHARACTER_MESSAGE_RENDERED, chat_id, type);
    } else if (type === 'appendFinal') {
        oldMessage = lastMessage.mes;
        console.debug('Trying to appendFinal.');
        lastMessage.title = title;
        lastMessage.mes = getMessage;
        lastMessage.gen_started = generation_started;
        lastMessage.gen_finished = generationFinished;
        lastMessage.send_date = getMessageTimeStamp();
        lastMessage.extra.api = getGeneratingApi();
        lastMessage.extra.model = getGeneratingModel();
        lastMessage.extra.reasoning += reasoning;
        lastMessage.extra.reasoning_signature = reasoningSignature;
        lastMessage.extra.message_cost = messageCost;
        lastMessage.extra.provider_report = providerReport ? structuredClone(providerReport) : null;
        await processImageAttachment(lastMessage, { imageUrls });
        // We don't know if the reasoning duration extended, so we don't update it here on purpose.
        if (power_user.message_token_count_enabled) {
            const tokenCountText = (reasoning || '') + lastMessage.mes;
            lastMessage.extra.token_count = await getTokenCountAsync(tokenCountText, 0);
        }
        const chat_id = (chat.length - 1);
        !fromStreaming && await eventSource.emit(event_types.MESSAGE_RECEIVED, chat_id, type);
        addOneMessage(chat[chat_id], { type: 'swipe' });
        !fromStreaming && await eventSource.emit(event_types.CHARACTER_MESSAGE_RENDERED, chat_id, type);
    } else {
        console.debug('entering chat update routine for non-swipe post');
        const newMessage = {};
        chat.push(newMessage);
        newMessage.extra = {};
        newMessage.name = name2;
        newMessage.is_user = false;
        newMessage.send_date = getMessageTimeStamp();
        newMessage.extra.api = getGeneratingApi();
        newMessage.extra.model = getGeneratingModel();
        newMessage.extra.reasoning = reasoning;
        applyNarrativeSeedToExtra(newMessage.extra);
        newMessage.extra.reasoning_duration = null;
        newMessage.extra.reasoning_signature = reasoningSignature;
        newMessage.extra.message_cost = messageCost;
        newMessage.extra.provider_report = providerReport ? structuredClone(providerReport) : null;
        if (power_user.trim_spaces) {
            getMessage = getMessage.trim();
        }
        newMessage.mes = getMessage;
        newMessage.title = title;
        newMessage.gen_started = generation_started;
        newMessage.gen_finished = generationFinished;

        if (power_user.message_token_count_enabled) {
            const tokenCountText = (reasoning || '') + newMessage.mes;
            newMessage.extra.token_count = await getTokenCountAsync(tokenCountText, 0);
        }

        if (selected_group) {
            console.debug('entering chat update for groups');
            let avatarImg = 'img/ai4.png';
            if (characters[this_chid].avatar != 'none') {
                avatarImg = getThumbnailUrl('avatar', characters[this_chid].avatar);
            }
            newMessage.force_avatar = avatarImg;
            newMessage.original_avatar = characters[this_chid].avatar;
            newMessage.extra.gen_id = group_generation_id;
        }

        await processImageAttachment(newMessage, { imageUrls });
        const chat_id = (chat.length - 1);

        !fromStreaming && await eventSource.emit(event_types.MESSAGE_RECEIVED, chat_id, type);
        addOneMessage(chat[chat_id]);
        !fromStreaming && await eventSource.emit(event_types.CHARACTER_MESSAGE_RENDERED, chat_id, type);
    }

    const item = chat[chat.length - 1];
    if (item.swipe_info === undefined) {
        item.swipe_info = [];
    }
    if (item.swipe_id !== undefined) {
        const swipeId = item.swipe_id;
        item.swipes[swipeId] = item.mes;
        item.swipe_info[swipeId] = {
            send_date: item.send_date,
            gen_started: item.gen_started,
            gen_finished: item.gen_finished,
            extra: structuredClone(item.extra),
        };
    } else {
        item.swipe_id = 0;
        item.swipes = [];
        item.swipes[0] = item.mes;
        item.swipe_info[0] = {
            send_date: item.send_date,
            gen_started: item.gen_started,
            gen_finished: item.gen_finished,
            extra: structuredClone(item.extra),
        };
    }

    if (Array.isArray(swipes) && swipes.length > 0) {
        const swipeInfoExtra = structuredClone(item.extra ?? {});
        delete swipeInfoExtra.token_count;
        delete swipeInfoExtra.reasoning;
        delete swipeInfoExtra.reasoning_duration;
        const swipeInfo = {
            send_date: item.send_date,
            gen_started: item.gen_started,
            gen_finished: item.gen_finished,
            extra: swipeInfoExtra,
        };
        const swipeInfoArray = Array(swipes.length).fill().map(() => structuredClone(swipeInfo));
        parseReasoningInSwipes(swipes, swipeInfoArray, item.extra?.reasoning_duration);
        item.swipes.push(...swipes);
        item.swipe_info.push(...swipeInfoArray);
    }

    await captureJSpaceFromSavedMessage({ type, messageId: chat.length - 1, swipes, preservePending: fromStreaming });

    statMesProcess(item, type, characters, this_chid, oldMessage);
    return { type, getMessage };
}

/**
 * Creates a message's `swipes`, `swipe_id` and `swipe_info` if necessary.
 * @param {ChatMessage} message
 * @returns {boolean} true if the message was updated.
 */
export function ensureSwipes(message) {
    let updated = false;

    if (!message || typeof message !== 'object') {
        console.trace(`[ensureSwipes] failed. '${message}' is not an object.`);
        return updated;
    }

    //Small system messages and user messages should not have swipes.
    if (message?.is_user || message?.extra?.isSmallSys) {
        return updated;
    }

    if (!Array.isArray(message.swipes)) {
        message.swipes = [message.mes ?? ''];
        updated = true;
    }

    if (typeof message.swipe_id !== 'number') {
        message.swipe_id = 0;
        updated = true;
    }

    /** @type {() => SwipeInfo} */
    const createSwipeInfo = () => ({
        send_date: message.send_date,
        gen_started: message.gen_started,
        gen_finished: message.gen_finished,
        extra: {},
    });

    if (!Array.isArray(message.swipe_info)) {
        message.swipe_info = message.swipes.map(_ => createSwipeInfo());
        updated = true;
    }

    for (let i = 0; i < message.swipes.length; i++) {
        if (typeof message.swipes[i] !== 'string') {
            updated = true;
            console.warn('The message had a swipe that is not a string. It has has been set to \'\'.', message);
            message.swipes[i] = '';
        }
        if (!message.swipe_info[i] || typeof message.swipe_info[i] !== 'object') {
            updated = true;
            console.warn('The message had missing or invalid swipe_info for a swipe. It has been backfilled.', message);
            message.swipe_info[i] = createSwipeInfo();
        }
    }

    return updated;
}

/**
 * Syncs the current message and all its data into the swipe data at the given message ID (or the last message if no ID is given).
 *
 * If the swipe data is invalid in some way, this function will exit out without doing anything.
 * @param {number?} [messageId=null] - The ID of the message to sync with the swipe data. If no ID is given, the last message is used.
 * @returns {boolean} Whether the message was successfully synced
 */
export function syncMesToSwipe(messageId = null) {
    if (!chat.length) {
        return false;
    }

    const targetMessageId = messageId ?? chat.length - 1;
    if (targetMessageId >= chat.length || targetMessageId < 0) {
        console.warn(`[syncMesToSwipe] Invalid message ID: ${messageId}`);
        return false;
    }

    const targetMessage = chat[targetMessageId];
    if (!targetMessage) {
        return false;
    }

    // No swipe data there yet, exit out
    if (typeof targetMessage.swipe_id !== 'number') {
        return false;
    }
    // If swipes structure is invalid, exit out (for now?)
    if (!Array.isArray(targetMessage.swipe_info) || !Array.isArray(targetMessage.swipes)) {
        return false;
    }
    // If the swipe is not present yet, exit out (will likely be copied later)
    // "" is falsy. An empty string is a valid message.
    if (typeof targetMessage.swipes[targetMessage.swipe_id] !== 'string' || !targetMessage.swipe_info[targetMessage.swipe_id]) {
        return false;
    }

    const targetSwipeInfo = targetMessage.swipe_info[targetMessage.swipe_id];
    if (typeof targetSwipeInfo !== 'object') {
        return false;
    }

    // Only sync swipes if the chat is not pristine, so that macros in the greeting can resolve again on swipe
    if (chat_metadata.tainted || chat.length > 1) {
        targetMessage.swipes[targetMessage.swipe_id] = targetMessage.mes;
    }

    targetSwipeInfo.send_date = targetMessage.send_date;
    targetSwipeInfo.gen_started = targetMessage.gen_started;
    targetSwipeInfo.gen_finished = targetMessage.gen_finished;
    targetSwipeInfo.extra = structuredClone(targetMessage.extra);

    return true;
}

/**
 * Syncs swipe data back to the message data at the given message ID (or the last message if no ID is given).
 * If the swipe ID is not provided, the current swipe ID in the message object is used.
 *
 * If the swipe data is invalid in some way, this function will exit out without doing anything.
 * @param {number?} [messageId=null] - The ID of the message to sync with the swipe data. If no ID is given, the last message is used.
 * @param {number?} [swipeId=null] - The ID of the swipe to sync. If no ID is given, the current swipe ID in the message object is used.
 * @param {ChatMessage?} [targetMessage=null] - The message object to sync instead of resolving one from `chat`.
 * @returns {boolean} Whether the swipe data was successfully synced to the message
 */
export function syncSwipeToMes(messageId = null, swipeId = null, targetMessage = null) {
    if (!targetMessage && !chat.length) {
        return false;
    }

    if (!targetMessage) {
        const targetMessageId = messageId ?? chat.length - 1;
        if (targetMessageId >= chat.length || targetMessageId < 0) {
            console.warn(`[syncSwipeToMes] Invalid message ID: ${messageId}`);
            return false;
        }

        targetMessage = chat[targetMessageId];
    }

    if (!targetMessage) {
        return false;
    }

    if (swipeId !== null) {
        if (isNaN(swipeId) || swipeId < 0) {
            console.warn(`[syncSwipeToMes] Invalid swipe ID: ${swipeId}`);
            return false;
        }
        targetMessage.swipe_id = swipeId;
    }

    // No swipe data there yet, exit out
    if (typeof targetMessage.swipe_id !== 'number') {
        return false;
    }
    // If swipes structure is invalid, exit out
    if (!Array.isArray(targetMessage.swipes)) {
        return false;
    }

    // Backfill swipe_info if missing.
    if (!Array.isArray(targetMessage.swipe_info)) {
        targetMessage.swipe_info = targetMessage.swipes.map(_ => ({
            send_date: targetMessage.send_date,
            gen_started: void 0,
            gen_finished: void 0,
            extra: {},
        }));
    }

    const targetSwipeId = targetMessage.swipe_id;
    if (typeof targetMessage.swipes[targetSwipeId] !== 'string') {
        console.warn(`[syncSwipeToMes] Invalid swipe ID: ${targetSwipeId}`);
        return false;
    }

    const targetSwipeInfo = targetMessage?.swipe_info?.[targetSwipeId];
    if (typeof targetSwipeInfo !== 'object') {
        console.warn(`[syncSwipeToMes] Invalid swipe info: ${targetSwipeId}`);
    }

    targetMessage.mes = targetMessage.swipes[targetSwipeId];
    targetMessage.send_date = targetSwipeInfo?.send_date;
    targetMessage.gen_started = targetSwipeInfo?.gen_started;
    targetMessage.gen_finished = targetSwipeInfo?.gen_finished;
    targetMessage.extra = structuredClone(targetSwipeInfo?.extra) ?? {};

    return true;
}

/**
 * Saves the image to the message object.
 * @param {ParsedImage} img Image object
 * @param {ChatMessage} mes Chat message object
 * @typedef {{ image?: string, title?: string, inline?: boolean }} ParsedImage
 */
function saveImageToMessage(img, mes) {
    if (mes && img.image) {
        if (!mes.extra || typeof mes.extra !== 'object') {
            mes.extra = {};
        }
        if (!Array.isArray(mes.extra.media)) {
            mes.extra.media = [];
        }
        mes.extra.media.push({ url: img.image, type: MEDIA_TYPE.IMAGE, title: img.title, source: MEDIA_SOURCE.API });
        mes.extra.inline_image = img.inline;
    }
}

export function getGeneratingApi() {
    switch (main_api) {
        case 'openai':
            return oai_settings.chat_completion_source || 'openai';
        case 'textgenerationwebui':
            return textgen_settings.type === textgen_types.OOBA ? 'textgenerationwebui' : textgen_settings.type;
        default:
            return main_api;
    }
}

export function getGeneratingModel(mes) {
    let model = '';
    switch (main_api) {
        case 'kobold':
            model = online_status;
            break;
        case 'novel':
            model = nai_settings.model_novel;
            break;
        case 'openai':
            model = getChatCompletionModel();
            break;
        case 'textgenerationwebui':
            model = online_status;
            break;
        case 'koboldhorde':
            model = kobold_horde_model;
            break;
    }
    return model;
}

/**
 * A function mainly used to switch 'generating' state - setting it to false and activating the buttons again
 */
export function activateSendButtons() {
    is_send_press = false;
    hideStopButton();
    showSwipeButtons();
    delete document.body.dataset.generating;
}

/**
 * A function mainly used to switch 'generating' state - setting it to true and deactivating the buttons
 */
export function deactivateSendButtons() {
    showStopButton();
    hideSwipeButtons();
    document.body.dataset.generating = 'true';
}

export function resetChatState() {
    // replaces deleted charcter name with system user since it will be displayed next.
    name2 = (this_chid === undefined && neutralCharacterName) ? neutralCharacterName : systemUserName;
    //unsets expected chid before reloading (related to getCharacters/printCharacters from using old arrays)
    setCharacterId(undefined);
    // sets up system user to tell user about having deleted a character
    chat.splice(0, chat.length, ...SAFETY_CHAT);
    // resets chat metadata
    chat_metadata = {};
    // resets the characters array, forcing getcharacters to reset
    characters.length = 0;
}

/**
 *
 * @param {'characters' | 'character_edit' | 'create' | 'group_edit' | 'group_create'} value
 */
export function setMenuType(value) {
    menu_type = value;
    // Allow custom CSS to see which menu type is active
    document.getElementById('right-nav-panel').dataset.menuType = menu_type;
    applyLayoutPlusPlusPanelWidths();
    commitLeftTabLayoutTransition();
}

export function setExternalAbortController(controller) {
    abortController = controller;
}

/**
 * Sets a character array index.
 * @param {number|string|undefined} value
 */
export function setCharacterId(value) {
    switch (typeof value) {
        case 'bigint':
        case 'number':
            this_chid = String(value);
            break;
        case 'string':
            this_chid = !isNaN(parseInt(value)) ? value : undefined;
            break;
        case 'object':
            this_chid = characters.indexOf(value) !== -1 ? String(characters.indexOf(value)) : undefined;
            break;
        case 'undefined':
            this_chid = undefined;
            break;
        default:
            console.error('Invalid character ID type:', value);
            break;
    }
}

export function setCharacterName(value) {
    name2 = value;
}

/**
 * Sets the API connection status of the application
 * @param {string|'no_connection'} value Connection status value
 */
export function setOnlineStatus(value) {
    const previousStatus = online_status;
    online_status = value;
    displayOnlineStatus();
    if (previousStatus !== online_status) {
        eventSource.emitAndWait(event_types.ONLINE_STATUS_CHANGED, online_status);
    }
}

export function setEditedMessageId(value) {
    this_edit_mes_id = value;
}

export function setSendButtonState(value) {
    is_send_press = value;
}

/**
 * Renames the currently selected character, updating relevant references and optionally renaming past chats.
 *
 * If no name is provided, a popup prompts for a new name. If the new name matches the current name,
 * the renaming process is aborted. The function sends a request to the server to rename the character
 * and handles updates to other related fields such as tags, lore, and author notes.
 *
 * If the renaming is successful, the character list is reloaded and the renamed character is selected.
 * Optionally, past chats can be renamed to reflect the new character name.
 *
 * @param {string?} [name=null] - The new name for the character. If not provided, a popup will prompt for it.
 * @param {object} [options] - Additional options.
 * @param {boolean} [options.silent=false] - If true, suppresses popups and warnings.
 * @param {boolean?} [options.renameChats=null] - If true, renames past chats to reflect the new character name.
 * @returns {Promise<boolean>} - Returns true if the character was successfully renamed, false otherwise.
 */

export async function renameCharacter(name = null, { silent = false, renameChats = null } = {}) {
    if (!name && silent) {
        toastr.warning(t`No character name provided.`, t`Rename Character`);
        return false;
    }
    if (this_chid === undefined) {
        toastr.warning(t`No character selected.`, t`Rename Character`);
        return false;
    }

    const oldAvatar = characters[this_chid].avatar;
    const newValue = name || await callGenericPopup('<h3>' + t`New name:` + '</h3>', POPUP_TYPE.INPUT, characters[this_chid].name);

    if (!newValue) {
        toastr.warning(t`No character name provided.`, t`Rename Character`);
        return false;
    }
    if (newValue === characters[this_chid].name) {
        toastr.info(t`Same character name provided, so name did not change.`, t`Rename Character`);
        return false;
    }

    const body = JSON.stringify({ avatar_url: oldAvatar, new_name: newValue });
    const response = await fetch('/api/characters/rename', {
        method: 'POST',
        headers: getRequestHeaders(),
        body,
    });

    try {
        if (response.ok) {
            const data = await response.json();
            const newAvatar = data.avatar;

            const oldName = getCharaFilename(null, { manualAvatarKey: oldAvatar });
            const newName = getCharaFilename(null, { manualAvatarKey: newAvatar });

            // Replace other auxiliary fields where was referenced by avatar key
            // Tag List
            renameTagKey(oldAvatar, newAvatar);

            // Additional lore books
            const charLore = world_info.charLore?.find(x => x.name == oldName);
            if (charLore) {
                charLore.name = newName;
                saveSettingsDebounced();
            }

            // Char-bound Author's Notes
            const charNote = extension_settings.note.chara?.find(x => x.name == oldName);
            if (charNote) {
                charNote.name = newName;
                saveSettingsDebounced();
            }

            // Update active character, if the current one was the currently active one
            if (active_character === oldAvatar) {
                active_character = newAvatar;
                saveSettingsDebounced();
            }

            await eventSource.emit(event_types.CHARACTER_RENAMED, oldAvatar, newAvatar);

            // Unload current character
            setCharacterId(undefined);
            // Reload characters list
            await getCharacters();

            // Find newly renamed character
            const newChId = characters.findIndex(c => c.avatar == data.avatar);

            if (newChId !== -1) {
                // Select the character after the renaming
                await selectCharacterById(newChId, { openInWorkspace: false });

                // Async delay to update UI
                await delay(1);

                if (this_chid === undefined) {
                    throw new Error('New character not selected');
                }

                // Also rename as a group member
                await renameGroupMember(oldAvatar, newAvatar, newValue.toString());
                const renamePastChatsConfirm = renameChats !== null
                    ? renameChats
                    : silent
                        ? false
                        : await Popup.show.confirm(
                            t`Character renamed!`,
                            `<p>${t`Past chats will still contain the old character name. Would you like to update the character name in previous chats as well?`}</p>
                            <i><b>${t`Sprites folder (if any) should be renamed manually.`}</b></i>`,
                        ) == POPUP_RESULT.AFFIRMATIVE;

                if (renamePastChatsConfirm) {
                    await renamePastChats(oldAvatar, newAvatar, newValue);
                    await reloadCurrentChat();
                    toastr.success(t`Character renamed and past chats updated!`, t`Rename Character`);
                } else {
                    toastr.success(t`Character renamed!`, t`Rename Character`);
                }
            } else {
                throw new Error('Newly renamed character was lost?');
            }
        } else {
            throw new Error('Could not rename the character');
        }
    } catch (error) {
        // Reloading to prevent data corruption
        if (!silent) await Popup.show.text(t`Rename Character`, t`Something went wrong. The page will be reloaded.`);
        else toastr.error(t`Something went wrong. The page will be reloaded.`, t`Rename Character`);

        console.log('Renaming character error:', error);
        location.reload();
        return false;
    }

    return true;
}

async function renamePastChats(oldAvatar, newAvatar, newName) {
    const pastChats = await getPastCharacterChats();

    for (const { file_name } of pastChats) {
        try {
            const fileNameWithoutExtension = file_name.replace('.jsonl', '');
            const getChatResponse = await fetch('/api/chats/get', {
                method: 'POST',
                headers: getRequestHeaders(),
                body: JSON.stringify({
                    ch_name: newName,
                    file_name: fileNameWithoutExtension,
                    avatar_url: newAvatar,
                }),
                cache: 'no-cache',
            });

            if (getChatResponse.ok) {
                const currentChat = await getChatResponse.json();

                for (const message of currentChat) {
                    if (message.is_user || message.is_system || message.extra?.type == system_message_types.NARRATOR) {
                        continue;
                    }

                    if (message.name !== undefined) {
                        message.name = newName;
                    }
                }

                await eventSource.emit(event_types.CHARACTER_RENAMED_IN_PAST_CHAT, currentChat, oldAvatar, newAvatar);

                const saveChatRequest = await compressRequest({
                    method: 'POST',
                    headers: getRequestHeaders(),
                    body: JSON.stringify({
                        ch_name: newName,
                        file_name: fileNameWithoutExtension,
                        chat: currentChat,
                        avatar_url: newAvatar,
                    }),
                    cache: 'no-cache',
                });
                const saveChatResponse = await fetch('/api/chats/save', saveChatRequest);

                if (!saveChatResponse.ok) {
                    throw new Error('Could not save chat');
                }
            }
        } catch (error) {
            toastr.error(t`Past chat could not be updated: ${file_name}`);
            console.error(error);
        }
    }
}

export function saveChatDebounced() {
    const chid = this_chid;
    const selectedGroup = selected_group;

    chatSaveDirty = true;
    cancelDebouncedChatSave();

    chatSaveTimeout = setTimeout(async () => {
        if (selectedGroup !== selected_group) {
            console.warn('Chat save timeout triggered, but group changed. Aborting.');
            chatSaveTimeout = null;
            notifyWorkspaceState(getWorkspaceChatState());
            return;
        }

        if (chid !== this_chid) {
            console.warn('Chat save timeout triggered, but chid changed. Aborting.');
            chatSaveTimeout = null;
            notifyWorkspaceState(getWorkspaceChatState());
            return;
        }

        console.debug('Chat save timeout triggered');
        await saveChatConditional();
        console.debug('Chat saved');
    }, DEFAULT_SAVE_EDIT_TIMEOUT);
    notifyWorkspaceState(getWorkspaceChatState());
}

/** Flushes a queued chat mutation before replacing the active in-memory chat. */
export async function flushPendingChatSave() {
    if (!chatSaveTimeout) return;
    await saveChatConditional();
}

/**
 * Saves the chat to the server.
 * @param {object} [options] - Additional options.
 * @param {string} [options.chatName] The name of the chat file to save to
 * @param {object} [options.withMetadata] Additional metadata to save with the chat
 * @param {number} [options.mesId] The message ID to save the chat up to
 * @param {boolean} [options.force] Force the saving despite the integrity check result
 * @param {ChatMessage[]} [options.chatData] Chat snapshot to save instead of the current in-memory chat
 *
 * @returns {Promise<void>}
 */
export async function saveChat({ chatName, withMetadata, mesId, force = false, chatData = undefined } = {}) {
    if (selected_group) {
        toastr.error(t`Operation was aborted to prevent data corruption.`, t`saveChat called for a group chat`);
        throw new Error('saveChat called for a group chat');
    }

    if (arguments.length > 0 && typeof arguments[0] !== 'object') {
        console.trace('saveChat called with positional arguments. Please use an object instead.');
        [chatName, withMetadata, mesId, force] = arguments;
    }

    const metadata = { ...chat_metadata, ...(withMetadata || {}) };
    const fileName = chatName ?? characters[this_chid]?.chat;

    if (!fileName && name2 === neutralCharacterName) {
        // TODO: Do something for a temporary chat with no character.
        return;
    }

    if (!fileName) {
        console.warn('saveChat called without chat_name and no chat file found');
        return;
    }

    characters[this_chid].date_last_chat = Date.now();

    const trimmedChat = Array.isArray(chatData)
        ? chatData
        : (mesId !== undefined && mesId >= 0 && mesId < chat.length)
            ? chat.slice(0, Number(mesId) + 1)
            : chat.slice();

    /** @type {ChatHeader} */
    const chatHeader = {
        chat_metadata: metadata,
        user_name: 'unused',
        character_name: 'unused',
    };

    const syncWorkspaceContext = chatData === undefined
        && mesId === undefined
        && (chatName === undefined || chatName === fileName);

    try {
        const saveChatRequest = await compressRequest({
            method: 'POST',
            cache: 'no-cache',
            headers: getRequestHeaders(),
            body: JSON.stringify({
                ch_name: characters[this_chid].name,
                file_name: fileName,
                chat: [chatHeader, ...trimmedChat],
                avatar_url: characters[this_chid].avatar,
                force: force,
                sync_workspace_context: syncWorkspaceContext,
                workspace: metadata.sandbox_workspace ?? getCurrentSandboxWorkspace(),
            }),
        });
        const result = await fetch('/api/chats/save', saveChatRequest);

        if (result.ok) {
            const resultData = await result.json().catch(() => ({}));
            if (resultData.workspace_context_error) {
                toastr.warning(resultData.workspace_context_error, t`Workspace last-chat mirror`);
            }
            // Adopt the rotated slug so this device's next save is not mistaken for a stale one.
            if (resultData.integrity && (chatName === undefined || chatName === fileName)) {
                chat_metadata.integrity = resultData.integrity;
                setWorkspaceChatSnapshotIntegrity(getWorkspaceChatIdentity(), resultData.integrity);
            }
            return;
        }

        const errorData = await result.json();
        const isIntegrityError = errorData?.error === 'integrity' && !force;
        if (!isIntegrityError) {
            throw new Error(result.statusText);
        }

        console.warn('Chat integrity check failed: the chat was changed elsewhere. Nothing was saved.');
        toastr.error(
            t`This chat was changed elsewhere. Your latest changes were not saved. Click here to reload the up-to-date chat.`,
            t`Chat out of date`,
            {
                timeOut: 0,
                extendedTimeOut: 0,
                tapToDismiss: false,
                closeButton: false,
                preventDuplicates: true,
                onclick: () => reloadOutdatedChat(),
            },
        );
    } catch (error) {
        console.error(error);
        toastr.error(t`Check the server connection and reload the page to prevent data loss.`, t`Chat could not be saved`);
    }
}

/**
 * Processes the avatar image from the input element, allowing the user to crop it if necessary.
 * @param {HTMLInputElement} input - The input element containing the avatar file.
 * @returns {Promise<void>}
 */
async function read_avatar_load(input) {
    if (input.files && input.files[0]) {
        if (selected_button == 'create') {
            create_save.avatar = input.files;
        }

        crop_data = undefined;
        const file = input.files[0];
        const fileData = await getBase64Async(file);

        if (!power_user.never_resize_avatars) {
            const dlg = new Popup('Set the crop position of the avatar image', POPUP_TYPE.CROP, '', { cropImage: fileData });
            const croppedImage = await dlg.show();

            if (!croppedImage) {
                return;
            }

            crop_data = dlg.cropData;
            $('#avatar_load_preview').attr('src', String(croppedImage));
        } else {
            $('#avatar_load_preview').attr('src', fileData);
        }

        if (menu_type == 'create') {
            return;
        }

        await createOrEditCharacter();

        const formData = new FormData(/** @type {HTMLFormElement} */($('#form_create').get(0)));
        const avatarKey = formData.get('avatar_url').toString();

        // Bust cache for the avatar thumbnail and character image
        const thumbnailUrl = getThumbnailUrl('avatar', avatarKey);
        await fetch(thumbnailUrl, { method: 'GET', cache: 'reload' });
        await fetch(`/characters/${avatarKey}`, { method: 'GET', cache: 'reload' });
        characterCardPool.delete(avatarKey);

        // Refresh all visible avatar images that use this thumbnail URL
        // This handles messages, character list, and any other place using the thumbnail
        const avatarImages = document.querySelectorAll(`img[src^="${thumbnailUrl}"]`);
        for (const img of avatarImages) {
            if (img instanceof HTMLImageElement) {
                const originalSrc = img.src;
                img.src = '';
                img.src = originalSrc;
            }
        }
        console.debug(`Refreshed ${avatarImages.length} avatar images for ${avatarKey}`);

        console.log('Avatar refreshed');
    }
}

/**
 * Gets the URL for a thumbnail of a specific type and file.
 * @param {import('../src/endpoints/thumbnails.js').ThumbnailType} type The type of the thumbnail to get
 * @param {string} file The file name or path for which to get the thumbnail URL
 * @param {boolean} [t=false] Whether to add a cache-busting timestamp to the URL
 * @returns {string} The URL for the thumbnail
 */
export function getThumbnailUrl(type, file, t = false) {
    return `/thumbnail?type=${type}&file=${encodeURIComponent(file)}${t ? `&t=${Date.now()}` : ''}`;
}

export function buildAvatarList(block, entities, { templateId = 'inline_avatar_template', empty = true, interactable = false, highlightFavs = true } = {}) {
    const $block = $(block);
    const baseTemplate = document.querySelector(`#${templateId} .avatar`);
    if (!baseTemplate || !entities.length) {
        if (empty) {
            $block.empty();
        }
        return;
    }

    const fragment = document.createDocumentFragment();

    for (const entity of entities) {
        const id = entity.id;

        // Populate the template
        const avatarEl = /** @type {HTMLElement} */ (baseTemplate.cloneNode(true));
        const imgEl = avatarEl.querySelector('img');

        avatarEl.setAttribute('data-type', entity.type);
        if (highlightFavs) {
            avatarEl.classList.toggle('is_fav', Boolean(entity.item.fav || entity.item.fav == 'true'));
            const favInput = /** @type {HTMLInputElement|null} */ (avatarEl.querySelector('.ch_fav'));
            if (favInput) {
                favInput.value = String(entity.item.fav ?? '');
            }
        }

        // If this is a group, we need to hack slightly. We still want to keep most of the css classes and layout, but use a group avatar instead.
        if (entity.type === 'group') {
            const grpTemplate = getGroupAvatar(entity.item);
            const grpClass = grpTemplate.attr('class');
            if (grpClass) {
                const classNames = grpClass.trim().split(/\s+/).filter(Boolean);
                if (classNames.length) {
                    avatarEl.classList.add(...classNames);
                }
            }
            avatarEl.replaceChildren(...grpTemplate.children().get());
            avatarEl.setAttribute('data-grid', String(id));
            avatarEl.removeAttribute('data-chid');
            avatarEl.setAttribute('title', `[Group] ${entity.item.name}`);
        } else if (entity.type === 'persona') {
            avatarEl.setAttribute('data-pid', String(id));
            avatarEl.removeAttribute('data-chid');
            if (imgEl) {
                imgEl.setAttribute('src', getThumbnailUrl('persona', entity.item.avatar));
                imgEl.setAttribute('alt', entity.item.name ?? '');
            }
            avatarEl.setAttribute('title', `[Persona] ${entity.item.name}\nFile: ${entity.item.avatar}`);
        } else {
            let this_avatar = default_avatar;
            if (entity.item.avatar !== undefined && entity.item.avatar != 'none') {
                this_avatar = getThumbnailUrl('avatar', entity.item.avatar);
            }
            avatarEl.setAttribute('data-chid', String(id));
            if (imgEl) {
                imgEl.setAttribute('src', this_avatar);
                imgEl.setAttribute('alt', entity.item.name ?? '');
            }
            avatarEl.setAttribute('title', `[Character] ${entity.item.name}\nFile: ${entity.item.avatar}`);
        }

        if (interactable) {
            avatarEl.classList.add(INTERACTABLE_CONTROL_CLASS);
            avatarEl.classList.toggle('character_select', entity.type === 'character');
            avatarEl.classList.toggle('group_select', entity.type === 'group');
        }

        fragment.appendChild(avatarEl);
    }

    if ($block.length === 1) {
        if (empty) {
            $block[0].replaceChildren(fragment);
        } else {
            $block[0].appendChild(fragment);
        }
    } else {
        if (empty) {
            $block.empty();
        }
        $block.append(fragment);
    }
}

/**
 * Loads all the data of a shallow character.
 * @param {string|undefined} characterId Array index
 * @returns {Promise<void>} Promise that resolves when the character is unshallowed
 */
export async function unshallowCharacter(characterId) {
    if (characterId === undefined) {
        console.debug('Undefined character cannot be unshallowed');
        return;
    }

    /** @type {Character} */
    const character = characters[characterId];
    if (!character) {
        console.debug('Character not found:', characterId);
        return;
    }

    // Character is not shallow
    if (!character.shallow) {
        return;
    }

    const avatar = character.avatar;
    if (!avatar) {
        console.debug('Character has no avatar field:', characterId);
        return;
    }

    await getOneCharacter(avatar);
}

export async function getChat(initialMetadata, { measureStage = null, refreshOwnerUi = true, backgroundChatEvents = false } = {}) {
    const preparedItemizedPrompts = prepareItemizedPrompts(getCurrentChatId());
    const identity = getWorkspaceChatIdentity();
    try {
        await runMeasuredStage(measureStage, 'chatPrewarm', () => workspacePrewarmInFlight.get(getWorkspaceIdentityCacheKey(identity)));
        const cachedSnapshot = await runMeasuredStage(measureStage, 'chatCache', () => getWorkspaceChatSnapshot(identity));
        const characterLoad = runMeasuredStage(measureStage, 'characterLoad', () => unshallowCharacter(this_chid));
        let loadedMetadata = cachedSnapshot?.metadata;
        let loadedMessages = cachedSnapshot?.messages;

        if (!cachedSnapshot) {
            const chatFetch = runMeasuredStage(measureStage, 'chatFetch', () => fetch('/api/chats/get', {
                method: 'POST',
                headers: getRequestHeaders(),
                cache: 'no-cache',
                body: JSON.stringify({
                    ch_name: characters[this_chid].name,
                    file_name: identity.chatId,
                    avatar_url: characters[this_chid].avatar,
                }),
            }));
            const [, response] = await Promise.all([characterLoad, chatFetch]);

            if (!response.ok) {
                throw new Error('Chat could not be loaded');
            }

            const data = await runMeasuredStage(measureStage, 'chatParse', () => response.json());
            if (Array.isArray(data) && data.length > 0) {
                /** @type {ChatHeader} */
                const chatHeader = data.shift();
                loadedMetadata = chatHeader?.chat_metadata;
                loadedMessages = data;
            } else {
                loadedMetadata = {};
                loadedMessages = [];
            }
        } else {
            await characterLoad;
        }

        await runMeasuredStage(measureStage, 'chatApply', () => {
            if (Array.isArray(loadedMessages) && loadedMessages.length > 0) {
                chat_metadata = initialMetadata ?? loadedMetadata ?? {};
                chat.splice(0, chat.length, ...loadedMessages);
                chat.forEach(ensureMessageMediaIsArray);
            } else {
                // An empty/corrupted chat file
                chat.splice(0, chat.length);
                chat_metadata = initialMetadata ?? loadedMetadata ?? {};
            }
            if (!chat_metadata.integrity) {
                chat_metadata.integrity = uuidv4();
            }
        });
        setWorkspaceChatSnapshot(identity, chat_metadata, chat);
        await getChatResult(measureStage, { preparedItemizedPrompts, refreshOwnerUi, backgroundChatEvents });
        await runMeasuredStage(measureStage, 'chatLoadedDispatch', () => {
            const event = { detail: { id: this_chid, character: characters[this_chid] } };
            if (backgroundChatEvents) {
                pendingWorkspaceChatLoadedEvent = { identity: { ...identity }, event };
            } else {
                void eventSource.emit(event_types.CHAT_LOADED, event);
            }
        });

        // Workspace-controlled loads must not open the software keyboard after a tab tap.
        if (!isChatWorkspaceChild()) {
            delay(debounce_timeout.short).then(() => {
                if ($(document.activeElement).is('input:visible, textarea:visible')) {
                    return;
                }
                $('#send_textarea').trigger('click').trigger('focus');
            });
        }
    } catch (error) {
        await getChatResult(measureStage, { preparedItemizedPrompts, refreshOwnerUi, backgroundChatEvents });
        console.log(error);
    }
}

async function getChatResult(measureStage = null, { preparedItemizedPrompts = null, refreshOwnerUi = true, backgroundChatEvents = false } = {}) {
    name2 = characters[this_chid].name;
    let freshChat = false;
    if (chat.length === 0) {
        const message = getFirstMessage();
        if (message.mes) {
            chat.push(message);
            freshChat = true;
        }
        // Make sure the chat appears on the server
        await saveChatConditional();
    }
    await runMeasuredStage(measureStage, 'itemizedPrompts', () => loadItemizedPrompts(getCurrentChatId(), preparedItemizedPrompts));
    await runMeasuredStage(measureStage, 'messageRender', () => printMessages());
    await runMeasuredStage(measureStage, 'ownerUi', () => {
        if (refreshOwnerUi) {
            select_selected_character(this_chid);
        } else {
            $('#selected_chat_pole').val(characters[this_chid].chat);
        }
    });

    await runMeasuredStage(measureStage, 'chatEvents', () => emitChatChanged(getCurrentChatId(), { background: backgroundChatEvents }));
    if (!freshChat) {
        try {
            if (!isChatWorkspaceChild()) await syncWorkspaceLastChat();
        } catch (error) {
            console.warn('Could not rebuild the workspace last-chat mirror after opening the chat:', error);
            toastr.warning(t`Workspace last-chat mirror could not be rebuilt.`, t`Workspace last-chat mirror`);
        }
    }
    if (freshChat) await eventSource.emit(event_types.CHAT_CREATED);

    if (chat.length === 1) {
        const chat_id = (chat.length - 1);
        await eventSource.emit(event_types.MESSAGE_RECEIVED, chat_id, 'first_message');
        await eventSource.emit(event_types.CHARACTER_MESSAGE_RENDERED, chat_id, 'first_message');
    }
}

function getFirstMessage() {
    const firstMes = characters[this_chid]?.first_mes || '';
    const alternateGreetings = characters[this_chid]?.data?.alternate_greetings;

    const message = {
        name: name2,
        is_user: false,
        is_system: false,
        send_date: getMessageTimeStamp(),
        mes: getRegexedString(firstMes, regex_placement.AI_OUTPUT),
        extra: {},
    };

    if (Array.isArray(alternateGreetings) && alternateGreetings.length > 0) {
        const swipes = [message.mes, ...(alternateGreetings.map(greeting => getRegexedString(greeting, regex_placement.AI_OUTPUT)))];

        if (!message.mes) {
            swipes.shift();
            message.mes = swipes[0];
        }

        message.swipe_id = 0;
        message.swipes = swipes;
        message.swipe_info = swipes.map(_ => ({
            send_date: message.send_date,
            gen_started: void 0,
            gen_finished: void 0,
            extra: {},
        }));
    }

    return message;
}

/**
 * Opens a character chat.
 * @param {string} file_name Chat file name
 * @param {object} [options] Open options
 * @param {boolean} [options.openInWorkspace=true] Whether user navigation may open the chat in another workspace tab
 * @param {boolean} [options.skipClear=false] Whether the caller has already cleared the current chat
 * @param {boolean} [options.waitForSave=true] Whether to wait for a pending chat save before opening
 * @param {boolean} [options.persistSelection=true] Whether to persist the character's selected chat before returning
 * @param {boolean} [options.refreshOwnerUi=true] Whether to repopulate the character editor after loading
 * @param {boolean} [options.backgroundChatEvents=false] Whether asynchronous chat observers may finish after the workspace commit
 * @param {Function|null} [options.measureStage=null] Optional workspace stage measurement callback
 * @returns {Promise<void>}
 */
export async function openCharacterChat(file_name, { openInWorkspace = true, skipClear = false, waitForSave = true, persistSelection = true, refreshOwnerUi = true, backgroundChatEvents = false, measureStage = null } = {}) {
    const character = characters[this_chid];
    const targetIdentity = character
        ? { kind: 'character', ownerId: String(character.avatar), chatId: String(file_name) }
        : null;
    const targetPresentation = character
        ? {
            title: character.name,
            avatar: character.avatar !== 'none' ? getThumbnailUrl('avatar', character.avatar) : '',
        }
        : null;
    if (openInWorkspace && targetIdentity && !workspaceIdentityEquals(targetIdentity, getWorkspaceChatIdentity()) && requestWorkspaceOpen(targetIdentity, targetPresentation)) {
        return;
    }

    if (waitForSave) {
        await flushPendingChatSave();
        await waitUntilCondition(() => !isChatSaving, debounce_timeout.extended, 10);
    }
    if (!skipClear) {
        await runMeasuredStage(measureStage, 'chatClear', () => clearChat({ clearData: true }));
    }
    characters[this_chid].chat = file_name;
    chat_metadata = {};
    await getChat(undefined, { measureStage, refreshOwnerUi, backgroundChatEvents });
    $('#selected_chat_pole').val(file_name);
    if (persistSelection) await createOrEditCharacter(new CustomEvent('newChat'));
}

////////// OPTIMZED MAIN API CHANGE FUNCTION ////////////

export function changeMainAPI(api = null) {
    const selectedVal = api ?? $('#main_api').val();
    //console.log(selectedVal);
    const apiElements = {
        'koboldhorde': {
            apiStreaming: $('#NULL_SELECTOR'),
            apiSettings: $('#kobold_api-settings'),
            apiConnector: $('#kobold_horde'),
            apiPresets: $('#kobold_api-presets'),
            apiRanges: $('#range_block'),
            maxContextElem: $('#max_context_block'),
            amountGenElem: $('#amount_gen_block'),
        },
        'kobold': {
            apiStreaming: $('#streaming_kobold_block'),
            apiSettings: $('#kobold_api-settings'),
            apiConnector: $('#kobold_api'),
            apiPresets: $('#kobold_api-presets'),
            apiRanges: $('#range_block'),
            maxContextElem: $('#max_context_block'),
            amountGenElem: $('#amount_gen_block'),
        },
        'textgenerationwebui': {
            apiStreaming: $('#streaming_textgenerationwebui_block'),
            apiSettings: $('#textgenerationwebui_api-settings'),
            apiConnector: $('#textgenerationwebui_api'),
            apiPresets: $('#textgenerationwebui_api-presets'),
            apiRanges: $('#range_block_textgenerationwebui'),
            maxContextElem: $('#max_context_block'),
            amountGenElem: $('#amount_gen_block'),
        },
        'novel': {
            apiStreaming: $('#streaming_novel_block'),
            apiSettings: $('#novel_api-settings'),
            apiConnector: $('#novel_api'),
            apiPresets: $('#novel_api-presets'),
            apiRanges: $('#range_block_novel'),
            maxContextElem: $('#max_context_block'),
            amountGenElem: $('#amount_gen_block'),
        },
        'openai': {
            apiStreaming: $('#NULL_SELECTOR'),
            apiSettings: $('#openai_settings'),
            apiConnector: $('#openai_api'),
            apiPresets: $('#openai_api-presets'),
            apiRanges: $('#range_block_openai'),
            maxContextElem: $('#max_context_block'),
            amountGenElem: $('#amount_gen_block'),
        },
    };
    //console.log('--- apiElements--- ');
    //console.log(apiElements);

    //first, disable everything so the old elements stop showing
    for (const apiName in apiElements) {
        const apiObj = apiElements[apiName];
        //do not hide items to then proceed to immediately show them.
        if (selectedVal === apiName) {
            continue;
        }
        apiObj.apiSettings.css('display', 'none');
        apiObj.apiConnector.css('display', 'none');
        apiObj.apiRanges.css('display', 'none');
        apiObj.apiPresets.css('display', 'none');
        apiObj.apiStreaming.css('display', 'none');
    }

    //then, find and enable the active item.
    //This is split out of the loop so that different apis can share settings divs
    let activeItem = apiElements[selectedVal];

    activeItem.apiStreaming.css('display', 'block');
    activeItem.apiSettings.css('display', 'block');
    activeItem.apiConnector.css('display', 'block');
    activeItem.apiRanges.css('display', 'block');
    activeItem.apiPresets.css('display', 'block');

    if (selectedVal === 'openai') {
        activeItem.apiPresets.css('display', 'flex');
    }

    if (selectedVal === 'textgenerationwebui' || selectedVal === 'novel') {
        console.debug('enabling amount_gen for ooba/novel');
        activeItem.amountGenElem.find('input').prop('disabled', false);
        activeItem.amountGenElem.css('opacity', 1.0);
    }

    //custom because streaming has been moved up under response tokens, which exists inside common settings block
    if (selectedVal === 'novel') {
        $('#ai_module_block_novel').css('display', 'block');
    } else {
        $('#ai_module_block_novel').css('display', 'none');
    }

    $('#prompt_cost_block').toggle(selectedVal === 'textgenerationwebui' && textgen_settings.type === textgen_types.OPENROUTER);

    // Hide common settings for OpenAI
    console.debug('value?', selectedVal);
    if (selectedVal == 'openai') {
        console.debug('hiding settings?');
        $('#common-gen-settings-block').css('display', 'none');
    } else {
        $('#common-gen-settings-block').css('display', 'block');
    }

    main_api = selectedVal;
    setOnlineStatus('no_connection');

    if (main_api == 'koboldhorde') {
        getStatusHorde();
        getHordeModels(true);
    }
    validateDisabledSamplers();
    setupChatCompletionPromptManager(oai_settings);
    forceCharacterEditorTokenize();
}

export function setUserName(value, { toastPersonaNameChange = true, persistSettings = true } = {}) {
    name1 = value;
    if (name1 === undefined || name1 == '')
        name1 = default_user_name;
    console.log(`User name changed to ${name1}`);
    $('#your_name').text(name1);
    if (toastPersonaNameChange && power_user.persona_show_notifications && !isPersonaPanelOpen()) {
        toastr.success(t`Your messages will now be sent as ${name1}`, t`Persona Changed`);
    }
    if (persistSettings) saveSettingsDebounced();
}

async function doOnboarding(avatarId) {
    const template = $('#onboarding_template .onboarding');
    let userName = await callGenericPopup(template, POPUP_TYPE.INPUT, currentUser?.name || name1, { wider: true, cancelButton: false });

    if (userName) {
        userName = String(userName).replace('\n', ' ');
        setUserName(userName);
        console.log(`Binding persona ${avatarId} to name ${userName}`);
        power_user.personas[avatarId] = userName;
        power_user.persona_descriptions[avatarId] = {
            description: '',
            position: persona_description_positions.IN_PROMPT,
        };
    }
}

function reloadLoop() {
    const MAX_RELOADS = 5;
    let reloads = Number(sessionStorage.getItem('reloads') || 0);
    if (reloads < MAX_RELOADS) {
        reloads++;
        sessionStorage.setItem('reloads', String(reloads));
        window.location.reload();
    }
}

//MARK: getSettings()
///////////////////////////////////////////
async function applySettingsResponse(data, { initial = false, initLoaderHandle = null } = {}) {
    if (data.result == 'file not find' || !data.settings) return;

    settings = JSON.parse(data.settings);
    if (settings.username !== undefined && settings.username !== '') {
        name1 = settings.username;
        $('#your_name').text(name1);
    }

    accountStorage.init(settings?.accountStorage);
    if (initial) await setUserControls(data.enable_accounts);
    setRequestCompressionConfig(data.request_compression);
    if (initial) await eventSource.emit(event_types.SETTINGS_LOADED_BEFORE, settings);

    amount_gen = settings.amount_gen;
    if (settings.max_context !== undefined) max_context = parseInt(settings.max_context);
    swipes = settings.swipes !== undefined ? !!settings.swipes : true;
    $('#swipes-checkbox').prop('checked', swipes);
    refreshSwipeButtons();

    loadKoboldSettings(data, settings.kai_settings ?? settings, settings);
    loadNovelSettings(data, settings.nai_settings ?? settings);
    await loadTextGenSettings(data, settings);
    loadOpenAISettings(data, settings.oai_settings ?? settings);
    loadHordeSettings(settings);
    await loadPowerUserSettings(settings, data);
    applyPowerUserSettings();
    loadTagsSettings(settings);
    loadBackgroundSettings(settings);
    loadProxyPresets(settings);

    if (initial) await eventSource.emit(event_types.SETTINGS_LOADED_AFTER, settings);

    $('#max_context').val(max_context);
    $('#max_context_counter').val(max_context);
    $('#amount_gen').val(amount_gen);
    $('#amount_gen_counter').val(amount_gen);

    settings.main_api ??= 'kobold';
    if (settings.main_api === 'poe') settings.main_api = 'openai';
    main_api = settings.main_api;
    $('#main_api').val(main_api);
    $(`#main_api option[value=${main_api}]`).attr('selected', 'true');
    changeMainAPI();

    if (initial) {
        initUserAvatar(settings.user_avatar);
        active_character = settings.active_character;
        active_group = settings.active_group;
        selected_button = settings.selected_button;
    } else {
        await syncUserAvatar(settings.user_avatar);
    }
    setPersonaDescription();
    setWorldInfoSettings(settings.world_info_settings ?? settings, data);

    if (initial) {
        initMacros();
        if (data.enable_extensions) {
            const enableAutoUpdate = Boolean(data.enable_extensions_auto_update);
            const isVersionChanged = settings.currentVersion !== currentVersion;
            await loadExtensionSettings(settings, isVersionChanged, enableAutoUpdate);
            await eventSource.emit(event_types.EXTENSION_SETTINGS_LOADED);
        } else {
            Object.assign(extension_settings, (settings.extension_settings ?? {}));
            $('#third_party_extension_button').addClass('disabled');
            $('#extensions_details').addClass('disabled');
            $('#extensions_connect').addClass('disabled');
            $('#extensions_notify_updates').attr('disabled', 'disabled');
            $('#extensions_autoconnect').attr('disabled', 'disabled');
            $('#extensions_url').attr('disabled', 'disabled');
            $('#extensions_api_key').attr('disabled', 'disabled');
        }

        firstRun = !!settings.firstRun;
        if (firstRun) {
            await initLoaderHandle?.hide();
            await doOnboarding(user_avatar);
            firstRun = false;
        }
    } else {
        Object.assign(extension_settings, (settings.extension_settings ?? {}));
        await eventSource.emit(event_types.SETTINGS_UPDATED);
    }
}

function fetchSettingsResponse() {
    return getWorkspaceCachedValue(WORKSPACE_CACHE_KEYS.SETTINGS, async () => {
        const response = await fetch('/api/settings/get', {
            method: 'POST',
            headers: getRequestHeaders(),
            body: JSON.stringify({}),
            cache: 'no-cache',
        });

        if (!response.ok) {
            // A workspace child must report initialization failure to the shell. Reloading
            // the child here can loop forever while the shell is still handing off tabs.
            if (!isChatWorkspaceChild()) reloadLoop();
            toastr.error(t`Settings could not be loaded after multiple attempts. Please try again later.`);
            throw new Error('Error getting settings');
        }

        return await response.json();
    });
}

export async function getSettings(initLoaderHandle = null, settingsResponse = null) {
    const data = await (settingsResponse ?? fetchSettingsResponse());
    workspaceSettingsResponse = data;
    await applySettingsResponse(data, { initial: true, initLoaderHandle });
    await validateDisabledSamplers();
    settingsReady = true;
    await eventSource.emit(event_types.SETTINGS_LOADED);
}

//MARK: saveSettings()
function getWorkspaceSettingsPayload() {
    return {
        firstRun: firstRun,
        accountStorage: accountStorage.getState(),
        currentVersion: currentVersion,
        username: name1,
        active_character: active_character,
        active_group: active_group,
        user_avatar: user_avatar,
        amount_gen: amount_gen,
        max_context: max_context,
        main_api: main_api,
        world_info_settings: getWorldInfoSettings(),
        textgenerationwebui_settings: textgen_settings,
        swipes: swipes,
        horde_settings: horde_settings,
        power_user: power_user,
        extension_settings: extension_settings,
        tags: tags,
        tag_map: tag_map,
        nai_settings: nai_settings,
        kai_settings: kai_settings,
        oai_settings: oai_settings,
        background: background_settings,
        proxies: proxies,
        selected_proxy: selected_proxy,
    };
}

export async function saveSettings(loopCounter = 0) {
    if (!canPersistWorkspaceGlobals()) {
        return;
    }

    if (!settingsReady) {
        console.warn('Settings not ready, scheduling another save');
        saveSettingsDebounced();
        return;
    }

    const MAX_RETRIES = 3;
    if (TempResponseLength.isCustomized()) {
        if (loopCounter < MAX_RETRIES) {
            console.warn('Response length is currently being overridden, scheduling another save');
            saveSettingsDebounced(++loopCounter);
            return;
        }
        console.error('Response length is currently being overridden, but the save loop has reached the maximum number of retries');
        TempResponseLength.restore(null);
    }

    const payload = getWorkspaceSettingsPayload();

    try {
        const settingsJson = JSON.stringify(payload);
        const saveSettingsRequest = await compressRequest({
            method: 'POST',
            headers: getRequestHeaders(),
            body: settingsJson,
            cache: 'no-cache',
        });
        const result = await fetch('/api/settings/save', saveSettingsRequest);

        if (!result.ok) {
            throw new Error(`Failed to save settings: ${result.statusText}`);
        }

        settings = payload;
        if (workspaceSettingsResponse) {
            workspaceSettingsResponse = {
                ...workspaceSettingsResponse,
                settings: settingsJson,
            };
            setWorkspaceCachedValue(WORKSPACE_CACHE_KEYS.SETTINGS, workspaceSettingsResponse);
        }
        await eventSource.emit(event_types.SETTINGS_UPDATED);
        return true;
    } catch (error) {
        console.error('Error saving settings:', error);
        toastr.error(t`Check the server connection and reload the page to prevent data loss.`, t`Settings could not be saved`);
        return false;
    }
}

/**
 * Sets the generation parameters from a preset object.
 * @param {{ genamt?: number, max_length?: number }} preset Preset object
 */
export function setGenerationParamsFromPreset(preset) {
    const needsUnlock = (preset.max_length ?? max_context) > MAX_CONTEXT_DEFAULT || (preset.genamt ?? amount_gen) > MAX_RESPONSE_DEFAULT;
    $('#max_context_unlocked').prop('checked', needsUnlock).trigger('change');

    if (preset.genamt !== undefined) {
        amount_gen = preset.genamt;
        $('#amount_gen').val(amount_gen);
        $('#amount_gen_counter').val(amount_gen);
    }

    if (preset.max_length !== undefined) {
        max_context = preset.max_length;
        $('#max_context').val(max_context);
        $('#max_context_counter').val(max_context);
    }
}

// Common code for message editor done and auto-save
function updateMessage(div, { preserveToolCallOnParseError = false } = {}) {
    const mesBlock = div.closest('.mes_block');
    let text = mesBlock.find('.edit_textarea').val()
        ?? mesBlock.find('.mes_text').text();
    const mesElement = div.closest('.mes');
    const mes = chat[mesElement.attr('mesid')];

    // editing old messages
    mes.extra ??= {};

    let regexPlacement;
    if (mes?.is_user) {
        regexPlacement = regex_placement.USER_INPUT;
    } else if (mes.extra?.type === 'narrator') {
        regexPlacement = regex_placement.SLASH_COMMAND;
    } else {
        regexPlacement = regex_placement.AI_OUTPUT;
    }

    // Ignore character override if sent as system
    text = getRegexedString(
        text,
        regexPlacement,
        {
            characterOverride: mes.extra?.type === 'narrator' ? undefined : mes.name,
            isEdit: true,
        },
    );


    if (power_user.trim_spaces) {
        text = text.trim();
    }

    const bias = substituteParams(extractMessageBias(text));
    text = substituteParams(text);
    if (bias) {
        text = removeMacros(text);
    }
    mes.mes = text;
    const parsedTool = parseNativeToolCallsForMessage(text, mes.extra?.reasoning ?? '');
    const shouldTryParseToolCall = mes.extra?.is_tool_call || parsedTool.hasToolCalls;
    if (shouldTryParseToolCall) {
        if (parsedTool?.hasToolCalls) {
            applyNativeToolCallParseToMessage(mes, parsedTool);
        } else if (!preserveToolCallOnParseError) {
            delete mes.extra.is_tool_call;
            delete mes.extra.tool_call_info;
            delete mes.extra.prefix_text;
            delete mes.extra.tool_call_parse_error;
            delete mes.extra.native_tool_segments;
            delete mes.extra.native_tool_execution;
        }
    }
    // Keep tool_result_content in sync with mes text for tool result messages
    if (mes.extra?.is_tool_result && mes.extra.tool_result_content !== undefined) {
        mes.extra.tool_result_content = text;
        mes.mes = formatNativeToolResultText(text);
    }
    if (mes.swipe_id !== undefined) {
        ensureSwipes(mes);
        mes.swipes[mes.swipe_id] = text;
    }

    if (mes?.is_system || mes?.is_user || mes.extra?.type === system_message_types.NARRATOR) {
        mes.extra.bias = bias ?? null;
    } else {
        mes.extra.bias = null;
    }

    chat_metadata.tainted = true;

    return { mesBlock, text, mes, bias };
}

function openMessageDelete(fromSlashCommand, deleteToolCalls = true) {
    closeMessageEditor();
    hideSwipeButtons();
    if (fromSlashCommand || (!is_send_press) || (selected_group && !is_group_generating)) {
        $('#dialogue_del_mes').css('display', 'block');
        $('#send_form').css('display', 'none');
        $('.del_checkbox').each(function () {
            $(this).css('display', 'grid');
            $(this).parent().children('.for_checkbox').css('display', 'none');
        });
    } else {
        console.debug(`
            ERR -- could not enter del mode
            this_chid: ${this_chid}
            is_send_press: ${is_send_press}
            selected_group: ${selected_group}
            is_group_generating: ${is_group_generating}`);
    }
    this_del_mes = -1;
    deleteToolCallsInDeleteMode = deleteToolCalls;
    is_delete_mode = true;
}

function messageEditAuto(div) {
    const { mesBlock, text, mes, bias } = updateMessage(div, { preserveToolCallOnParseError: true });

    mesBlock.find('.mes_text').val('');
    mesBlock.find('.mes_text').val(messageFormatting(
        text,
        this_edit_mes_chname,
        mes.is_system,
        mes.is_user,
        this_edit_mes_id,
        {},
        false,
    ));
    mesBlock.find('.mes_bias').empty();
    mesBlock.find('.mes_bias').append(messageFormatting(bias, '', false, false, -1, {}, false));
    saveChatDebounced();
}

/**
 * Create the message edit UI.
 * @param {number} editMessageId The ID of the message to edit
 */
export async function messageEdit(editMessageId) {
    const editMessage = chat[editMessageId];
    if (!editMessage) {
        console.warn(`Message with id ${editMessageId} not found in chat array.`);
        return;
    }

    const messageElement = chatElement.find(`.mes[mesid="${editMessageId}"]`);
    if (messageElement.length === 0) {
        console.warn(`Message element with id ${editMessageId} not found in DOM.`);
        return;
    }

    this_edit_mes_id = editMessageId;
    this_edit_mes_chname = editMessage.name || (editMessage.is_user ? name1 : name2);

    refreshSwipeButtons();

    const chatScrollPosition = chatElement.scrollTop();
    const messageBlock = messageElement.find('.mes_block');
    const messageText = messageBlock.find('.mes_text');

    messageText.empty();
    messageBlock.find('.mes_buttons').css('display', 'none');
    messageBlock.find('.mes_edit_buttons').css('display', 'inline-flex');

    // Also edit reasoning, if it exists
    const reasoningEdit = messageBlock.find('.mes_reasoning_edit:visible');
    if (reasoningEdit.length > 0 && !editMessage?.extra?.is_tool_call) {
        reasoningEdit.trigger('click');
    }

    const editTextArea = document.createElement('textarea');
    editTextArea.id = 'curEditTextarea';
    editTextArea.className = 'edit_textarea mdHotkeys';
    editTextArea.dataset.macros = '';
    messageText.append(editTextArea);

    const text = trimSpaces(getMessageEditText(editMessage));
    const $editTextArea = $(editTextArea);
    $editTextArea.val(text);

    const cssAutofit = CSS.supports('field-sizing', 'content');
    if (!cssAutofit) {
        $editTextArea.height(0);
        $editTextArea.height(editTextArea.scrollHeight);
    }

    $editTextArea.trigger('focus');

    // Sets the cursor at the end of the text
    editTextArea.setSelectionRange(text.length, text.length);

    if (Number(this_edit_mes_id) === chat.length - 1) {
        chatElement.scrollTop(chatScrollPosition);
    }

    updateEditArrowClasses();
}

/**
 * Close the open message editor.
 * This deletes the user's unsaved changes.
 * @param {number} [messageId=this_edit_mes_id]
 */
async function messageEditCancel(messageId = this_edit_mes_id) {
    let thisMesDiv;
    // If this is the button then select it's parent. Otherwise, select by messageId.
    if (this?.classList?.contains('mes_edit_cancel')) {
        thisMesDiv = $(this).closest('.mes');
    } else {
        thisMesDiv = chatElement.children('.mes').filter(`[mesid="${messageId}"]`);
    }

    const thisMesBlock = thisMesDiv.find('.mes_block');
    thisMesBlock.find('.mes_text').empty();
    thisMesDiv.find('.mes_edit_buttons').css('display', 'none');
    thisMesBlock.find('.mes_buttons').css('display', '');

    const reasoningEditDone = thisMesBlock.find('.mes_reasoning_edit_cancel:visible');
    if (reasoningEditDone.length > 0) {
        reasoningEditDone.trigger('click');
    }

    updateMessageBlock(messageId, chat[messageId]);

    await eventSource.emit(event_types.MESSAGE_UPDATED, messageId);
    if (messageId == this_edit_mes_id) {
        this_edit_mes_id = undefined;
    } else {
        console.warn(`The message editor was closed on message #${messageId} while #${this_edit_mes_id} is being edited.`);
    }

    showSwipeButtons();
}

/**
 * Swaps chat[sourceId] with chat[targetId]. They must be adjacent.
 * @param {number} sourceId Index of the message to move
 * @param {number} targetId Index of the target message
 * @returns {Promise<boolean>} True if the messages were moved, false otherwise
 */
async function messageEditMove(sourceId, targetId) {
    if (is_send_press) {
        console.warn(`The message #${sourceId} was not moved to #${targetId} because a generation is in progress.`);
        return false;
    }

    if (Math.abs(sourceId - targetId) !== 1) {
        console.error(`Message #${sourceId} and #${targetId} are not adjacent.`);
        return false;
    }

    const targetMessageDiv = chatElement.find(`.mes[mesid="${targetId}"]`);
    const sourceMessageDiv = chatElement.find(`.mes[mesid="${sourceId}"]`);

    if (sourceMessageDiv.length === 0 || targetMessageDiv.length === 0) {
        console.error(`Message #${sourceId} or #${targetId} were not found.`);
        return false;
    }

    if (sourceId <= targetId) {
        sourceMessageDiv.insertAfter(targetMessageDiv);
    } else {
        sourceMessageDiv.insertBefore(targetMessageDiv);
    }

    //Swap Ids.
    targetMessageDiv.attr('mesid', sourceId);
    sourceMessageDiv.attr('mesid', targetId);

    // Swap chat array entries.
    [chat[sourceId], chat[targetId]] = [chat[targetId], chat[sourceId]];

    // Update edited message id
    if (this_edit_mes_id === sourceId) {
        this_edit_mes_id = targetId;
    }

    swapItemizedPrompts(sourceId, targetId);
    updateViewMessageIds();
    refreshSwipeButtons();
    saveChatDebounced();
    return true;
}

async function messageEditDone(div) {
    if (!(this_edit_mes_id >= 0)) {
        console.trace('this_edit_mes_id cannot be blank when calling messageEditDone.');
        return;
    }

    let { mesBlock, text, mes, bias } = updateMessage(div);

    await eventSource.emit(event_types.MESSAGE_EDITED, this_edit_mes_id);
    text = chat[this_edit_mes_id]?.mes ?? text;
    mesBlock.find('.mes_text').empty();
    mesBlock.find('.mes_edit_buttons').css('display', 'none');
    mesBlock.find('.mes_buttons').css('display', '');
    const mesElement = div.closest('.mes');
    mesElement.toggleClass('tool-call-message', !!mes.extra?.is_tool_call);
    mesElement.toggleClass('tool-result-message', !!mes.extra?.is_tool_result);
    mesElement.toggleClass('xml-tool-exchange-message', isXmlToolExchangeMessage(mes));

    // Re-render tool call/result messages with their special formatting
    if (mes.extra?.is_tool_result) {
        hydrateToolResultMedia(mes);
        ensureMessageMediaIsArray(mes);
        renderToolResultText(mesBlock.find('.mes_text'), mes, this_edit_mes_id, text);
    } else if (mes.extra?.is_tool_call) {
        mesBlock.find('.mes_text').html(getToolCallMessageHtml(mes, this_edit_mes_id));
    } else {
        mesBlock.find('.mes_text').append(
            messageFormatting(
                text,
                this_edit_mes_chname,
                mes.is_system,
                mes.is_user,
                this_edit_mes_id,
                {},
                false,
            ),
        );
    }

    mesBlock.find('.mes_bias').empty();
    mesBlock.find('.mes_bias').append(messageFormatting(bias, '', false, false, -1, {}, false));
    appendMediaToMessage(mes, mesElement);
    addCopyToCodeBlocks(mesElement);

    const reasoningEditDone = mesBlock.find('.mes_reasoning_edit_done:visible');
    if (reasoningEditDone.length > 0) {
        reasoningEditDone.trigger('click');
    }

    await eventSource.emit(event_types.MESSAGE_UPDATED, this_edit_mes_id);
    this_edit_mes_id = undefined;
    saveChatDebounced();
    showSwipeButtons();
}

/**
 * Fetches the chat content for each chat file from the server and compiles them into a dictionary.
 * The function iterates over a provided list of chat metadata and requests the actual chat content
 * for each chat, either as an individual chat or a group chat based on the context.
 *
 * @param {Array} data - An array containing metadata about each chat such as file_name.
 * @param {boolean} isGroupChat - A flag indicating if the chat is a group chat.
 * @returns {Promise<Object>} chat_dict - A dictionary where each key is a file_name and the value is the
 * corresponding chat content fetched from the server.
 */
export async function getChatsFromFiles(data, isGroupChat) {
    const context = getContext();
    let chat_dict = {};
    let chat_list = Object.values(data).sort((a, b) => a.file_name.localeCompare(b.file_name)).reverse();

    let chat_promise = chat_list.map(({ file_name }) => {
        return new Promise(async (res, rej) => {
            try {
                const endpoint = isGroupChat ? '/api/chats/group/get' : '/api/chats/get';
                const requestBody = isGroupChat
                    ? JSON.stringify({ id: file_name })
                    : JSON.stringify({
                        ch_name: characters[context.characterId].name,
                        file_name: file_name.replace('.jsonl', ''),
                        avatar_url: characters[context.characterId].avatar,
                    });

                const chatResponse = await fetch(endpoint, {
                    method: 'POST',
                    headers: getRequestHeaders(),
                    body: requestBody,
                    cache: 'no-cache',
                });

                if (!chatResponse.ok) {
                    return res();
                    // continue;
                }

                const currentChat = await chatResponse.json();
                if (!isGroupChat) {
                    // remove the first message, which is metadata, only for individual chats
                    currentChat.shift();
                }
                chat_dict[file_name] = currentChat;
            } catch (error) {
                console.error(error);
            }

            return res();
        });
    });

    await Promise.all(chat_promise);

    return chat_dict;
}

/**
 * Fetches the metadata of all past chats related to a specific character based on its avatar URL.
 * The function sends a POST request to the server to retrieve all chats for the character. It then
 * processes the received data, sorts it by the file name, and returns the sorted data.
 *
 * @param {null|number} [characterId=null] - When set, the function will use this character id instead of this_chid.
 *
 * @returns {Promise<Array>} - An array containing metadata of all past chats of the character, sorted
 * in descending order by file name. Returns an empty array if the fetch request is unsuccessful or the
 * response is an object with an `error` property set to `true`.
 */
export async function getPastCharacterChats(characterId = null) {
    characterId = characterId ?? parseInt(this_chid);
    if (!characters[characterId]) return [];

    const response = await fetch('/api/characters/chats', {
        method: 'POST',
        body: JSON.stringify({ avatar_url: characters[characterId].avatar }),
        headers: getRequestHeaders(),
    });

    if (!response.ok) {
        return [];
    }

    const data = await response.json();
    if (typeof data === 'object' && data.error === true) {
        return [];
    }

    const chats = Object.values(data);
    return chats.sort((a, b) => a.file_name.localeCompare(b.file_name)).reverse();
}

/**
 * Helper for `displayPastChats`, to make the same info consistently available for other functions
 */
export function getCurrentChatDetails() {
    if (!characters[this_chid] && !selected_group) {
        return { sessionName: '', group: null, characterName: '', avatarImgURL: '' };
    }

    const group = selected_group ? groups.find(x => x.id === selected_group) : null;
    const currentChat = selected_group ? group?.chat_id : characters[this_chid].chat;
    const displayName = selected_group ? group?.name : characters[this_chid].name;
    const avatarImg = selected_group ? group?.avatar_url : getThumbnailUrl('avatar', characters[this_chid].avatar);
    return { sessionName: currentChat, group: group, characterName: displayName, avatarImgURL: avatarImg };
}

/**
 * Displays the past chats for a character or a group based on the selected context.
 * The function first fetches the chats, processes them, and then displays them in
 * the HTML. It also has a built-in search functionality that allows filtering the
 * displayed chats based on a search query.
 * @param {string[]} hightlightNames - An array of chat names to highlight
 */
export async function displayPastChats(hightlightNames = []) {
    $('#select_chat_div').empty();
    $('#select_chat_search').val('').off('input');

    const chatDetails = getCurrentChatDetails();
    const currentChat = chatDetails.sessionName;
    const displayName = chatDetails.characterName;
    const avatarImg = chatDetails.avatarImgURL;

    await displayChats('', currentChat, displayName, avatarImg, selected_group, hightlightNames);

    const debouncedDisplay = debounce((searchQuery) => {
        displayChats(searchQuery, currentChat, displayName, avatarImg, selected_group, []);
    });

    // Define the search input listener
    $('#select_chat_search').off('input').on('input', function () {
        const searchQuery = $(this).val();
        debouncedDisplay(searchQuery);
    });

    // UX convenience: Focus the search field when the Manage Chat Files view opens.
    setTimeout(function () {
        const textSearchElement = $('#select_chat_search');
        textSearchElement.trigger('click').trigger('focus').trigger('select');
    }, 200);

    addChatBackupsBrowser();
}

async function displayChats(searchQuery, currentChat, displayName, avatarImg, selected_group, highlightNames) {
    try {
        const response = await fetch('/api/chats/search', {
            method: 'POST',
            headers: getRequestHeaders(),
            body: JSON.stringify({
                query: searchQuery,
                avatar_url: selected_group ? null : characters[this_chid].avatar,
                group_id: selected_group || null,
            }),
        });

        if (!response.ok) {
            throw new Error('Search failed');
        }

        const filteredData = await response.json();
        $('#select_chat_div').empty();

        filteredData.sort((a, b) => sortMoments(timestampToMoment(a.last_mes), timestampToMoment(b.last_mes)));

        for (const chat of filteredData) {
            const isSelected = currentChat === chat.file_name;
            const template = $('#past_chat_template .select_chat_block_wrapper').clone();
            template.find('.select_chat_block').attr('file_name', chat.file_name);
            template.find('.avatar img').attr('src', avatarImg);
            template.find('.select_chat_block_filename').text(chat.file_name);
            template.find('.chat_file_size').text(`(${chat.file_size},`);
            template.find('.chat_messages_num').text(`${chat.message_count} 💬)`);
            template.find('.select_chat_block_mes').text(chat.preview_message);
            template.find('.PastChat_cross').attr('file_name', chat.file_name);
            template.find('.chat_messages_date').text(timestampToMoment(chat.last_mes).format('lll'));

            if (isSelected) {
                template.find('.select_chat_block').attr('highlight', String(true));
            }

            $('#select_chat_div').append(template);

            if (Array.isArray(highlightNames) && highlightNames.includes(chat.file_name)) {
                const templateOffset = template.offset().top - template.parent().offset().top;
                $('#select_chat_div').scrollTop(templateOffset);
                flashHighlight(template, debounce_timeout.extended);
            }
        }
    } catch (error) {
        console.error('Error loading chats:', error);
        toastr.error('Could not load chat data. Try reloading the page.');
    }
}

export function selectRightMenuWithAnimation(selectedMenuId, {
    animate = true,
    duration = animation_duration,
    easing = animation_easing,
} = {}) {
    const displayModes = {
        'rm_group_chats_block': 'flex',
        'rm_api_block': 'grid',
        'rm_characters_block': 'flex',
    };
    $('#result_info').toggle(selectedMenuId === 'rm_ch_create_block');
    document.querySelectorAll('#right-nav-panel .right_menu').forEach((menu) => {
        $(menu).css('display', 'none');

        if (selectedMenuId && selectedMenuId.replace('#', '') === menu.id) {
            const mode = displayModes[menu.id] ?? 'block';
            $(menu).css('display', mode);
            if (animate) {
                $(menu).css('opacity', 0.0);
                $(menu).transition({
                    opacity: 1.0,
                    duration,
                    easing,
                    complete: function () { },
                });
            } else {
                $(menu).stop(true, true).css('opacity', 1.0);
            }
        }
    });
}

export function select_rm_info(type, charId, previousCharId = null) {
    if (!type) {
        toastr.error(t`Invalid process (no 'type')`);
        return;
    }
    if (type !== 'group_create') {
        var displayName = String(charId).replace('.png', '');
    }

    if (type === 'char_delete') {
        toastr.warning(t`Character Deleted: ${displayName}`);
    }
    if (type === 'char_create') {
        toastr.success(t`Character Created: ${displayName}`);
    }
    if (type === 'group_create') {
        toastr.success(t`Group Created`);
    }
    if (type === 'group_delete') {
        toastr.warning(t`Group Deleted`);
    }

    if (type === 'char_import') {
        toastr.success(t`Character Imported: ${displayName}`);
    }

    selectRightMenuWithAnimation('rm_characters_block');

    // Set a timeout so multiple flashes don't overlap
    clearTimeout(importFlashTimeout);
    importFlashTimeout = setTimeout(function () {
        if (type === 'char_import' || type === 'char_create' || type === 'char_import_no_toast') {
            // Find the page at which the character is located
            const avatarFileName = charId;
            const charData = getEntitiesList({ doFilter: true });
            const charIndex = charData.findIndex((x) => x?.item?.avatar?.startsWith(avatarFileName));

            if (charIndex === -1) {
                console.log(`Could not find character ${charId} in the list`);
                return;
            }

            try {
                const perPage = Number(accountStorage.getItem('Characters_PerPage')) || per_page_default;
                const page = Math.floor(charIndex / perPage) + 1;
                const selector = `#rm_print_characters_block [title*="${avatarFileName}"]`;
                characterPaginationState.entities = charData;
                characterPaginationState.perPage = perPage;
                renderCharacterPage(page);

                waitUntilCondition(() => document.querySelector(selector) !== null).then(() => {
                    const element = $(selector).parent();

                    if (element.length === 0) {
                        console.log(`Could not find element for character ${charId}`);
                        return;
                    }

                    const scrollOffset = element.offset().top - element.parent().offset().top;
                    element.parent().scrollTop(scrollOffset);
                    flashHighlight(element, 5000);
                });
            } catch (e) {
                console.error(e);
            }
        }

        if (type === 'group_create') {
            // Find the page at which the character is located
            const charData = getEntitiesList({ doFilter: true });
            const charIndex = charData.findIndex((x) => String(x?.item?.id) === String(charId));

            if (charIndex === -1) {
                console.log(`Could not find group ${charId} in the list`);
                return;
            }

            const perPage = Number(accountStorage.getItem('Characters_PerPage')) || per_page_default;
            const page = Math.floor(charIndex / perPage) + 1;
            characterPaginationState.entities = charData;
            characterPaginationState.perPage = perPage;
            renderCharacterPage(page);
            const selector = `#rm_print_characters_block [grid="${charId}"]`;
            try {
                waitUntilCondition(() => document.querySelector(selector) !== null).then(() => {
                    const element = $(selector);
                    const scrollOffset = element.offset().top - element.parent().offset().top;
                    element.parent().scrollTop(scrollOffset);
                    flashHighlight(element, 5000);
                });
            } catch (e) {
                console.error(e);
            }
        }
    }, 250);

    if (previousCharId) {
        const newId = characters.findIndex((x) => x.avatar == previousCharId);
        if (newId >= 0) {
            setCharacterId(newId);
        }
    }
}

/**
 * Opens the shared character create/edit right menu shell and resets shared controls.
 * @param {'create'|'character_edit'} targetMenuType Target menu type
 * @param {object} [options] Options for the switch
 * @param {boolean} [options.switchMenu=true] Whether to switch the menu
 */
function openCharacterEditorMenu(targetMenuType, { switchMenu = true } = {}) {
    if (switchMenu) {
        setMenuType(targetMenuType);
        selectRightMenuWithAnimation('rm_ch_create_block');
    }
    $('#delete_button_div').css('display', 'none');
    $('#character_import_button').css('display', '');
    $('#avatar_div').css('display', 'flex');
}

/**
 * Selects the right menu for displaying the character editor.
 * @param {string} chid Character array index
 * @param {object} [param1] Options for the switch
 * @param {boolean} [param1.switchMenu=true] Whether to switch the menu
 */
export function select_selected_character(chid, { switchMenu = true } = {}) {
    //character select
    const character = characters[chid];
    openCharacterEditorMenu('character_edit', { switchMenu });
    $('#delete_button').css('display', 'flex');
    $('#export_button').css('display', 'flex');

    //create text poles
    $('#rm_button_back').css('display', 'none');
    $('#create_button').attr('value', 'Save');              // what is the use case for this?
    $('#dupe_button').show();
    $('#create_button_label').css('display', 'none');
    $('#char_connections_button').show();

    // Hide the chat scenario button if we're peeking the group member defs
    $('#set_chat_character_settings').toggle(!selected_group);

    // Don't update the navbar name if we're peeking the group member defs
    if (!selected_group) {
        $('#rm_button_selected_ch').children('h2').text(character.name);
    }

    $('#add_avatar_button').val('');

    $('#character_popup-button-h3').text(character.name);
    $('#character_name_pole').val(character.name);
    $('#description_textarea').val(character.description);
    $('#character_world').val(character.data?.extensions?.world || '');
    const creatorNotes = character.data?.creator_notes || character.creatorcomment;
    $('#creator_notes_textarea').val(creatorNotes);
    $('#creator_notes_spoiler').html(formatCreatorNotes(creatorNotes, character.avatar));
    $('#character_version_textarea').val(character.data?.character_version || '');
    $('#system_prompt_textarea').val(character.data?.system_prompt || '');
    $('#post_history_instructions_textarea').val(character.data?.post_history_instructions || '');
    $('#tags_textarea').val(Array.isArray(character.data?.tags) ? character.data.tags.join(', ') : '');
    $('#creator_textarea').val(character.data?.creator);
    $('#personality_textarea').val(character.personality);
    $('#firstmessage_textarea').val(character.first_mes);
    animateCharacterEditorTextIn();
    $('#scenario_pole').val(character.scenario);
    $('#depth_prompt_prompt').val(character.data?.extensions?.depth_prompt?.prompt ?? '');
    $('#depth_prompt_depth').val(character.data?.extensions?.depth_prompt?.depth ?? depth_prompt_depth_default);
    $('#depth_prompt_role').val(character.data?.extensions?.depth_prompt?.role ?? depth_prompt_role_default);
    $('#talkativeness_slider').val(character.talkativeness || talkativeness_default);
    $('#mes_example_textarea').val(character.mes_example);
    $('#selected_chat_pole').val(character.chat);
    $('#create_date_pole').val(timestampToMoment(character.create_date).toISOString());
    $('#avatar_url_pole').val(character.avatar);
    $('#chat_import_avatar_url').val(character.avatar);
    $('#chat_import_character_name').val(character.name);
    $('#character_json_data').val(character.json_data);

    updateFavButtonState(character.fav || character.fav == 'true');

    const avatarUrl = character.avatar != 'none' ? getThumbnailUrl('avatar', character.avatar) : default_avatar;
    bindAvatarImageFailureHandling(document.getElementById('avatar_load_preview'));
    $('#avatar_load_preview').attr('src', avatarUrl);
    $('.open_alternate_greetings').data('chid', chid);
    $('#set_character_world').data('chid', chid);
    setWorldInfoButtonClass(chid);
    checkEmbeddedWorld(chid);

    $('#name_div').removeClass('displayBlock').addClass('displayNone');
    $('#renameCharButton').css('display', '');

    $('#form_create').attr('actiontype', 'editcharacter');
    $('.form_create_bottom_buttons_block .chat_lorebook_button').show();

    const externalMediaState = isExternalMediaAllowed();
    $('#character_open_media_overrides').toggle(!selected_group);
    $('#character_media_allowed_icon').toggle(externalMediaState);
    $('#character_media_forbidden_icon').toggle(!externalMediaState);

    // Update some stuff about the char management dropdown
    $('#character_source').attr('disabled', !getCharacterSource(chid) ? '' : null);

    eventSource.emit(event_types.CHARACTER_EDITOR_OPENED, chid);

    saveSettingsDebounced();
}

/**
 * Selects the right menu for creating a new character.
 * @param {object} [options] Options for the switch
 * @param {boolean} [options.switchMenu=true] Whether to switch the menu
 */
function select_rm_create({ switchMenu = true } = {}) {
    resetCharacterEditorTextFade();
    openCharacterEditorMenu('create', { switchMenu });

    //console.log('select_rm_Create() -- selected button: '+selected_button);
    if (selected_button == 'create' && create_save.avatar) {
        const addAvatarInput = /** @type {HTMLInputElement} */ ($('#add_avatar_button').get(0));
        addAvatarInput.files = create_save.avatar;
        read_avatar_load(addAvatarInput);
    }

    $('#set_chat_character_settings').hide();
    $('#delete_button').css('display', 'none');
    $('#export_button').css('display', 'none');
    $('#create_button_label').css('display', '');
    $('#create_button').attr('value', 'Create');
    $('#dupe_button').hide();
    $('#char_connections_button').hide();

    //create text poles
    $('#rm_button_back').css('display', '');
    $('#character_popup-button-h3').text('Create character');
    $('#character_name_pole').val(create_save.name);
    $('#description_textarea').val(create_save.description);
    $('#character_world').val(create_save.world);
    $('#creator_notes_textarea').val(create_save.creator_notes);
    $('#creator_notes_spoiler').html(formatCreatorNotes(create_save.creator_notes, ''));
    $('#post_history_instructions_textarea').val(create_save.post_history_instructions);
    $('#system_prompt_textarea').val(create_save.system_prompt);
    $('#tags_textarea').val(create_save.tags);
    $('#creator_textarea').val(create_save.creator);
    $('#character_version_textarea').val(create_save.character_version);
    $('#personality_textarea').val(create_save.personality);
    $('#firstmessage_textarea').val(create_save.first_message);
    $('#talkativeness_slider').val(create_save.talkativeness);
    $('#scenario_pole').val(create_save.scenario);
    $('#depth_prompt_prompt').val(create_save.depth_prompt_prompt);
    $('#depth_prompt_depth').val(create_save.depth_prompt_depth);
    $('#depth_prompt_role').val(create_save.depth_prompt_role);
    $('#mes_example_textarea').val(create_save.mes_example);
    $('#character_json_data').val('');
    $('#avatar_load_preview').attr('src', default_avatar);
    $('#renameCharButton').css('display', 'none');
    $('#name_div').removeClass('displayNone').addClass('displayBlock');
    $('.open_alternate_greetings').data('chid', -1);
    $('#set_character_world').data('chid', -1);
    setWorldInfoButtonClass(undefined, !!create_save.world);
    updateFavButtonState(false);
    checkEmbeddedWorld();

    $('#form_create').attr('actiontype', 'createcharacter');
    $('.form_create_bottom_buttons_block .chat_lorebook_button').hide();
    $('#character_open_media_overrides').hide();
}

function select_rm_characters({
    deferPrint = false,
    animationDuration = animation_duration,
    animationEasing = animation_easing,
} = {}) {
    const doFullRefresh = menu_type === 'characters';
    setMenuType('characters');
    selectRightMenuWithAnimation('rm_characters_block', {
        duration: animationDuration,
        easing: animationEasing,
    });
    const refresh = () => {
        void printCharacters(doFullRefresh);
    };
    if (deferPrint) {
        // Give the already-rendered list a chance to paint before the refresh
        // performs its synchronous filtering and DOM construction work.
        setTimeout(refresh, getAnimationDuration());
    } else {
        refresh();
    }
}

/**
 * Sets a prompt injection to insert custom text into any outgoing prompt. For use in UI extensions.
 * @param {string} key Prompt injection id.
 * @param {string} value Prompt injection value.
 * @param {number} position Insertion position. 0 is after story string, 1 is in-chat with custom depth.
 * @param {number} depth Insertion depth. 0 represets the last message in context. Expected values up to MAX_INJECTION_DEPTH.
 * @param {number} role Extension prompt role. Defaults to SYSTEM.
 * @param {boolean} scan Should the prompt be included in the world info scan.
 * @param {(function(): Promise<boolean>|boolean)} filter Filter function to determine if the prompt should be injected.
 */
export function setExtensionPrompt(key, value, position, depth, scan = false, role = extension_prompt_roles.SYSTEM, filter = null) {
    extension_prompts[key] = {
        value: String(value),
        position: Number(position),
        depth: Number(depth),
        scan: !!scan,
        role: Number(role ?? extension_prompt_roles.SYSTEM),
        filter: filter,
    };
}

/**
 * Gets a enum value of the extension prompt role by its name.
 * @param {string} roleName The name of the extension prompt role.
 * @returns {number} The role id of the extension prompt.
 */
export function getExtensionPromptRoleByName(roleName) {
    // If the role is already a valid number, return it
    if (typeof roleName === 'number' && Object.values(extension_prompt_roles).includes(roleName)) {
        return roleName;
    }

    switch (roleName) {
        case 'system':
            return extension_prompt_roles.SYSTEM;
        case 'user':
            return extension_prompt_roles.USER;
        case 'assistant':
            return extension_prompt_roles.ASSISTANT;
    }

    // Skill issue?
    return extension_prompt_roles.SYSTEM;
}

/**
 * Removes all char A/N prompt injections from the chat.
 * To clean up when switching from groups to solo and vice versa.
 */
export function removeDepthPrompts() {
    for (const key of Object.keys(extension_prompts)) {
        if (key.startsWith(inject_ids.DEPTH_PROMPT)) {
            delete extension_prompts[key];
        }
    }
}

/**
 * Adds or updates the metadata for the currently active chat.
 * @param {Object} newValues An object with collection of new values to be added into the metadata.
 * @param {boolean} reset Should a metadata be reset by this call.
 */
export function updateChatMetadata(newValues, reset) {
    chat_metadata = reset ? { ...newValues } : { ...chat_metadata, ...newValues };
}


/**
 * Updates the state of the favorite button based on the provided state.
 * @param {boolean} state Whether the favorite button should be on or off.
 */
function updateFavButtonState(state) {
    // Update global state of the flag
    // TODO: This is bad and needs to be refactored.
    fav_ch_checked = state;
    $('#fav_checkbox').prop('checked', state);
    $('#favorite_button').toggleClass('fav_on', state);
    $('#favorite_button').toggleClass('fav_off', !state);
}

export async function setCharacterSettingsOverrides() {
    if (!selected_group && (this_chid === undefined || !characters[this_chid])) {
        console.warn('setCharacterSettingsOverrides() -- no selected group or character');
        return;
    }

    const scenarioOverrideValue = chat_metadata.scenario || '';
    const exampleMessagesValue = chat_metadata.mes_example || '';
    const systemPromptValue = chat_metadata.system_prompt || '';
    const isGroup = !!selected_group;

    const $template = $(await renderTemplateAsync('scenarioOverride'));
    $template.find('[data-group="true"]').toggle(isGroup);
    $template.find('[data-character="true"]').toggle(!isGroup);
    const pendingChanges = {
        scenario: scenarioOverrideValue,
        examples: exampleMessagesValue,
        system_prompt: systemPromptValue,
    };

    // Keep edits local until the popup is closed/confirmed
    const $scenario = $template.find('.chat_scenario');
    $scenario.val(scenarioOverrideValue).on('input', function () {
        pendingChanges.scenario = String($(this).val());
    });
    const $examples = $template.find('.chat_examples');
    $examples.val(exampleMessagesValue).on('input', function () {
        pendingChanges.examples = String($(this).val());
    });
    const $systemPrompt = $template.find('.chat_system_prompt');
    $systemPrompt.val(systemPromptValue).on('input', function () {
        pendingChanges.system_prompt = String($(this).val());
    });

    $template.find('.remove_scenario_override').on('click', async function () {
        const confirm = await Popup.show.confirm(t`Are you sure you want to remove all overrides?`, t`This action cannot be undone.`);
        if (!confirm) {
            return;
        }

        $scenario.val('');
        pendingChanges.scenario = '';
        $examples.val('');
        pendingChanges.examples = '';
        $systemPrompt.val('');
        pendingChanges.system_prompt = '';
    });

    // Wait for popup close/confirm.
    await callGenericPopup($template, POPUP_TYPE.TEXT, '', {
        wide: true,
        large: true,
        allowVerticalScrolling: true,
    });

    chat_metadata.scenario = pendingChanges.scenario;
    chat_metadata.mes_example = pendingChanges.examples;
    chat_metadata.system_prompt = pendingChanges.system_prompt;
    await saveMetadata();
}

/**
 * Displays a blocking popup with a given text and type.
 * @param {JQuery<HTMLElement>|string|Element} text - Text to display in the popup.
 * @param {string} type
 * @param {string} inputValue - Value to set the input to.
 * @param {PopupOptions} options - Options for the popup.
 * @typedef {{okButton?: string, rows?: number, wide?: boolean, wider?: boolean, large?: boolean, allowHorizontalScrolling?: boolean, allowVerticalScrolling?: boolean, cropAspect?: number }} PopupOptions - Options for the popup.
 * @returns {Promise<any>} A promise that resolves when the popup is closed.
 * @deprecated Use `callGenericPopup` instead.
 */
export function callPopup(text, type, inputValue = '', { okButton, rows, wide, wider, large, allowHorizontalScrolling, allowVerticalScrolling, cropAspect } = {}) {
    function getOkButtonText() {
        if (['text', 'char_not_selected'].includes(popup_type)) {
            $dialoguePopupCancel.css('display', 'none');
            return okButton ?? t`Ok`;
        } else if (['delete_extension'].includes(popup_type)) {
            return okButton ?? t`Ok`;
        } else if (['new_chat', 'confirm'].includes(popup_type)) {
            return okButton ?? t`Yes`;
        } else if (['input'].includes(popup_type)) {
            return okButton ?? t`Save`;
        }
        return okButton ?? t`Delete`;
    }

    dialogueCloseStop = true;
    if (type) {
        popup_type = type;
    }

    const $dialoguePopup = $('#dialogue_popup');
    const $dialoguePopupCancel = $('#dialogue_popup_cancel');
    const $dialoguePopupOk = $('#dialogue_popup_ok');
    const $dialoguePopupInput = $('#dialogue_popup_input');
    const $dialoguePopupText = $('#dialogue_popup_text');
    const $shadowPopup = $('#shadow_popup');

    $dialoguePopup.toggleClass('wide_dialogue_popup', !!wide)
        .toggleClass('wider_dialogue_popup', !!wider)
        .toggleClass('large_dialogue_popup', !!large)
        .toggleClass('horizontal_scrolling_dialogue_popup', !!allowHorizontalScrolling)
        .toggleClass('vertical_scrolling_dialogue_popup', !!allowVerticalScrolling);

    $dialoguePopupCancel.css('display', 'inline-block');
    $dialoguePopupOk.text(getOkButtonText());
    $dialoguePopupInput.toggle(popup_type === 'input').val(inputValue).attr('rows', rows ?? 1);
    $dialoguePopupText.empty().append(text);
    $shadowPopup.css('display', 'block');

    if (popup_type == 'input') {
        $dialoguePopupInput.trigger('focus');
    }

    $shadowPopup.transition({
        opacity: 1,
        duration: animation_duration,
        easing: animation_easing,
    });

    return new Promise((resolve) => {
        dialogueResolve = resolve;
    });
}

/**
 * Update the swipe counter for mesId.
 * By default, the swipe counter's opacity will appear greyed out. The opacity is changed with CSS.
 * @param {Number} mesId
 * @param {object} [options] Options
 * @param {ChatMessage} [options.message=undefined] Swipe numbers from this message will be used instead of mesId.
 * @param {JQuery<HTMLElement>} [options.messageElement=undefined] Target Element. Passing in the message's element will save a DOM query.
 */
export async function updateSwipeCounter(mesId, { message = undefined, messageElement = undefined } = {}) {
    message ??= chat[mesId];
    messageElement ??= chatElement.children('.mes').filter(`[mesid="${mesId}"]`);

    //If the message does not have swipes, create them.
    if (ensureSwipes(message)) {
        syncMesToSwipe(mesId);
    }

    const swipeCounterText = formatSwipeCounter((message?.swipe_id + 1), message?.swipes?.length);
    const swipeCounter = messageElement.find('.swipes-counter');
    const swipePickerButton = messageElement.find('.mes_swipe_picker');
    const canOpenSwipePicker = canOpenSwipePickerForMessage(mesId);
    const canJumpToSwipe = canJumpToSwipeForMessage(mesId);

    swipeCounter
        .text(swipeCounterText)
        .prop('hidden', false)
        .toggleClass('swipe-picker-enabled', canOpenSwipePicker)
        .toggleClass(INTERACTABLE_CONTROL_CLASS, canOpenSwipePicker)
        .attr('role', canOpenSwipePicker ? 'button' : null)
        .attr('title', canJumpToSwipe ? t`Click to jump to a swipe` : canOpenSwipePicker ? t`Click to view swipe history` : null);
    swipePickerButton.toggle(canOpenSwipePicker);

    if (!canOpenSwipePicker) {
        swipeCounter.removeAttr('tabindex');
    }
}

/**
 * Returns true if messages are generally swipeable.
 * @returns {boolean}
 */
export function isSwipingAllowed() {
    return (
        //Swipe cannot be called on an empty chat.
        chat.length !== 0 &&
        //The swipes setting must be enabled, and swipes can't be hidden.
        swipes && !swipesHidden &&
        //Cannot swipe while generating.
        !isActiveChatGenerating() &&
        //If mid-swipe, the message cannot be swiped.
        swipeState === SWIPE_STATE.NONE
    );
}

/**
 * Returns true if the message is swipeable.
 * This does not check if messages are generally swipeable. See isSwipingAllowed().
 * This does not check if the swipes exist or are valid.
 * @param {number} messageId The message Id to check.
 * @param {ChatMessage} [message=undefined] If undefined, then the message checks will be skipped.
 * @returns {boolean}
 */
export function isMessageSwipeable(messageId, message = undefined) {
    message ??= chat[messageId];

    //If the message does not have swipes, create them.
    if (ensureSwipes(message)) {
        syncMesToSwipe(messageId);
    }

    if (
        //Only messages below the currently edited message can be swiped, if it's not mid-swipe edit.
        ((messageId > (this_edit_mes_id ?? -1)) && (swipeState != SWIPE_STATE.EDITING)) &&

        //If the message is the last message, and it exists.
        (messageId == chat.length - 1) &&
        (message &&
            //Small system messages cannot be swiped.
            !(message?.extra?.isSmallSys) &&
            //Some messages, like the welcome screen, are not swipeable.
            !(message?.extra?.swipeable === false) &&
            //User messages are not swipeable.
            !message.is_user
        )
    ) {
        // The message is swipeable.
        return true;
    } else {
        // The message is not swipeable.
        return false;
    }
}

/**
 * Returns the message's behavior when swiped past it's last branch.
 * This does not check if the message can currently be swiped. See isMessageSwipeable().
 * This does not check if messages are generally swipeable. See isSwipingAllowed().
 * This does not check if the swipes exist or are valid.
 * @param {number} messageId The message Id to check.
 * @param {ChatMessage} [message=undefined] If defined, this will be used instead of chat[messageId].
 * @returns {OVERSWIPE_BEHAVIOR}
 */
export function getOverswipeBehavior(messageId, message = undefined) {
    message ??= chat[messageId];

    const isPristine = !chat_metadata?.tainted;
    const isGreeting = messageId === 0;

    //Do not override explicitly set overswipe_behavior.
    if (typeof message?.extra?.overswipe_behavior == 'string') return message.extra.overswipe_behavior;
    //Some messages, like the welcome screen, are not swipeable.
    else if (message?.extra?.swipeable === false) return OVERSWIPE_BEHAVIOR.NONE;
    //Small System messages can't be swiped.
    else if (message?.extra?.isSmallSys) return OVERSWIPE_BEHAVIOR.NONE;
    //The first message in a priistine chat will loop. It's chevrons will always be visible https://github.com/SillyTavern/SillyTavern/pull/4712#issuecomment-3557893373
    else if (isGreeting && isPristine) return OVERSWIPE_BEHAVIOR.PRISTINE_GREETING;
    //Non-user and non-prompt hidden messages will regenerate.
    else if (!message?.is_user && !message?.is_system) return OVERSWIPE_BEHAVIOR.REGENERATE;
    //By default, all other messages will loop. Their swipe chevrons will only be shown if there is more than one swipe.
    else { return OVERSWIPE_BEHAVIOR.LOOP; }
}

/**
 * Refreshes all swipe buttons and updates their swipe counters.
 * This has been optimized for bulk updates by minimizing DOM queries.
 * @param {boolean} updateCounters When true, the swipe counters will also be updated. Typically redundant because addOneMessage updates the counters.
 * @param {boolean} fade By default, the chevrons fade in and out.
 * @returns
 */
export function refreshSwipeButtons(updateCounters = false, fade = true) {
    //Never show swipe buttons on an empty chat.
    if (chat?.length === 0) return false;

    //If swipes are disabled or hidden, hide all swipe buttons.
    if (!isSwipingAllowed()) {
        $('body').addClass('hideAllSwipeButtons');
        return;
        //Don't hide all swipe buttons.
    } else {
        //CSS will hide all messages.
        $('body').removeClass('hideAllSwipeButtons');
    }
    //Non-messages can appear in chat. '.mes' is required.
    const messageElements = chatElement.children('.mes[mesid]');

    const firstDisplayedMesId = Number(messageElements.first().attr('mesid'));

    //Group each message.
    messageElements.each((index, div) => {
        //This assumes the messages are in order and their Id's are accurate.
        const messageId = firstDisplayedMesId + index;
        //Number($(div).attr('mesid')); Would not misscount due to a missing div, but is much slower.

        const message = chat[messageId];

        //Chevrons should not fade-in during printMessages. //https://github.com/SillyTavern/SillyTavern/pull/4712#issuecomment-3539315919
        div.classList.toggle('fade', fade);

        if (isMessageSwipeable(messageId, message)) {
            //If a right swipe would trigger a generation or loop to the first swipe.
            const isLastSwipe = (message?.swipes?.length ?? 1) - 1 <= (message?.swipe_id ?? 0);
            const hasSwipes = (message?.swipes?.length > 1);
            const overswipe = getOverswipeBehavior(messageId, message);
            const swipePickerButton = $(div).find('.mes_swipe_picker');
            const canOpenSwipePicker = canOpenSwipePickerForMessage(messageId);

            // Chevrons should always be shown on pristine greetings: https://github.com/SillyTavern/SillyTavern/pull/4712#issuecomment-3557893373
            const pristineGreeting = overswipe == OVERSWIPE_BEHAVIOR.PRISTINE_GREETING;

            //The swipe button will be shown if an overswipe would trigger REGENERATE or EDIT_GENERATE.
            const isOverswipeable = isLastSwipe &&
                overswipe == OVERSWIPE_BEHAVIOR.REGENERATE ||
                overswipe == OVERSWIPE_BEHAVIOR.EDIT_GENERATE;

            div.classList.toggle('last_swipe', isOverswipeable);

            //If there's only one swipe, the left arrow should not be shown.
            div.classList.toggle('swipes_visible', hasSwipes || pristineGreeting);
            swipePickerButton.toggle(canOpenSwipePicker);

            //updateSwipeCounter does not need to be awaited, It can run a bit later.
            if (updateCounters) updateSwipeCounter(messageId, { message, messageElement: $(div) });
        } else {
            //Hide all messages that are not swipeable.
            div.classList.remove('swipes_visible', 'last_swipe');
            $(div).find('.mes_swipe_picker').toggle(canOpenSwipePickerForMessage(messageId));
        }
    });
}
/**
 * This function is misleadingly named. It allows generation then refreshes the swipe buttons and counters.
 */
export function showSwipeButtons({ updateCounters = false, fade = true } = {}) {
    swipesHidden = false;
    refreshSwipeButtons(updateCounters, fade);
}

/**
 * This function is misleadingly named. It blocks generation then refreshes the swipe buttons and counters.
 * @param {object} [options] Options
 * @param {boolean} [options.hideCounters=false] Also hide the swipes counter.
 */
export function hideSwipeButtons({ hideCounters = false } = {}) {
    swipesHidden = true;
    refreshSwipeButtons();

    if (hideCounters === true) {
        chatElement.find('.last_mes .swipes-counter').prop('hidden', true);
    }
}

/**
 * Deletes a swipe from the chat.
 *
 * @param {number?} [swipeId = null] - The ID of the swipe to delete. If not provided, the current swipe will be deleted.
 * @param {number?} [messageId = chat.length - 1] - The ID of the message to delete from. If not provided, the last message will be targeted.
 * @returns {Promise<number>|undefined} - The ID of the new swipe after deletion.
 */
export async function deleteSwipe(swipeId = null, messageId = chat.length - 1) {
    if (swipeId != null) {
        swipeId = Number(swipeId);
        if (!Number.isInteger(swipeId) || swipeId < 0) {
            toastr.warning(t`Invalid swipe ID.`);
            return;
        }
    }

    const message = chat[messageId];
    if (!message || !Array.isArray(message.swipes) || !message.swipes.length) {
        toastr.warning(t`No messages to delete swipes from.`);
        return;
    }

    if (message.swipes.length <= 1) {
        toastr.warning(t`Can't delete the last swipe.`);
        return;
    }

    swipeId = Number(swipeId ?? message.swipe_id);
    const currentSwipeId = clamp(Number(message.swipe_id ?? 0), 0, message.swipes.length - 1);

    if (swipeId < 0 || swipeId >= message.swipes.length) {
        toastr.warning(t`Invalid swipe ID: ${swipeId + 1}`);
        return;
    }

    message.swipes.splice(swipeId, 1);

    if (Array.isArray(message.swipe_info) && message.swipe_info.length) {
        message.swipe_info.splice(swipeId, 1);
    }

    let newSwipeId;
    if (swipeId < currentSwipeId) {
        newSwipeId = currentSwipeId - 1;
    } else if (swipeId > currentSwipeId) {
        newSwipeId = currentSwipeId;
    } else {
        // Select the next swipe, or the one before if it was the last one.
        newSwipeId = Math.min(swipeId, message.swipes.length - 1);
    }

    chat_metadata.tainted = true;

    messageId = Number(messageId);
    swipeId = Number(swipeId);
    message.swipe_id = newSwipeId;
    await eventSource.emit(event_types.MESSAGE_SWIPE_DELETED, { messageId, swipeId, newSwipeId });

    if (swipeId === currentSwipeId) {
        const direction = (swipeId <= newSwipeId) ? SWIPE_DIRECTION.RIGHT : SWIPE_DIRECTION.LEFT;
        // Animate swipe and swap displayed message when the currently visible swipe was deleted.
        await swipe(null, direction, { source: SWIPE_SOURCE.DELETE, repeated: false, forceMesId: messageId, forceSwipeId: newSwipeId });
    } else {
        await updateSwipeCounter(messageId);
        if (messageId !== chat.length - 1) {
            await updateSwipeCounter(chat.length - 1);
        }
        refreshSwipeButtons();
        saveChatDebounced();
    }

    return newSwipeId;
}

export async function saveMetadata() {
    return await saveChatConditional();
}

function runChatSave() {
    return (async () => {
        try {
            cancelDebouncedChatSave();

            isChatSaving = true;
            notifyWorkspaceState(getWorkspaceChatState({ saving: true }));

            if (selected_group) {
                await saveGroupChat(selected_group, true);
            } else {
                await saveChat();
            }

            // Save token and prompts cache to IndexedDB storage
            saveTokenCache();
            saveItemizedPrompts(getCurrentChatId());
            chatSaveDirty = false;
        } catch (error) {
            console.error('Error saving chat', error);
        } finally {
            isChatSaving = false;
            notifyWorkspaceState(getWorkspaceChatState({ saving: false }));
        }
    })();
}

export async function saveChatConditional() {
    // Serialize saves on a promise chain instead of polling isChatSaving: the
    // workspace flush awaits this during rapid tab swaps and must neither wait
    // on a poll interval nor silently time out.
    const task = chatSaveQueue.then(runChatSave);
    chatSaveQueue = task.then(() => {}, () => {});
    await task;
}

/**
 * Saves the chat to the server.
 * @param {FormData} formData Form data to send to the server.
 * @param {object} [options={}] Options for the import
 * @param {boolean} [options.refresh] Whether to refresh the group chat list after import
 * @returns {Promise<string[]>} List of imported file names.
 */
export async function importCharacterChat(formData, { refresh = true } = {}) {
    const fetchResult = await fetch('/api/chats/import', {
        method: 'POST',
        body: formData,
        headers: getRequestHeaders({ omitContentType: true }),
        cache: 'no-cache',
    });

    if (fetchResult.ok) {
        const data = await fetchResult.json();
        if (data.res && refresh) {
            await displayPastChats();
        }
        return data?.fileNames || [];
    }

    return [];
}

export function updateViewMessageIds(startIndex = null) {
    const minId = startIndex ?? getFirstDisplayedMessageId();

    chatElement.find('.mes').each(function (index, element) {
        $(element).attr('mesid', minId + index);
        $(element).find('.mesIDDisplay').text(`#${minId + index}`);
    });

    chatElement.find('.mes').removeClass('last_mes');
    chatElement.find('.mes').last().addClass('last_mes');

    updateEditArrowClasses();
}

export function getFirstDisplayedMessageId() {
    const allIds = Array.from(document.querySelectorAll('#chat .mes')).map(el => Number(el.getAttribute('mesid'))).filter(x => !isNaN(x));
    const minId = Math.min(...allIds);
    return minId;
}

export function updateEditArrowClasses() {
    if (!(this_edit_mes_id >= 0)) {
        return;
    }

    const message = chatElement.children('.mes').filter(`.mes[mesid="${this_edit_mes_id}"]`);

    const downButton = message.find('.mes_edit_down');
    const upButton = message.find('.mes_edit_up');
    const copyButton = message.find('.mes_edit_copy');
    const deleteButton = message.find('.mes_edit_delete');
    const lastId = Number(chatElement.find('.mes').last().attr('mesid'));
    const firstId = Number(chatElement.find('.mes').first().attr('mesid'));

    copyButton.removeClass('disabled');
    deleteButton.removeClass('disabled');

    // The last message cannot be moved down.
    downButton.toggleClass('disabled', lastId === Number(this_edit_mes_id));
    // The first message cannot be moved up.
    upButton.toggleClass('disabled', firstId === Number(this_edit_mes_id));
}

/**
 * Closes the message editor.
 * @param {'message'|'reasoning'|'all'} what What to close. Default is 'all'.
 */
export function closeMessageEditor(what = 'all') {
    if (what === 'message' || what === 'all') {
        if (this_edit_mes_id >= 0) {
            chatElement.find(`.mes[mesid="${this_edit_mes_id}"] .mes_edit_cancel`).trigger('click');
        }
    }
    if (what === 'reasoning' || what === 'all') {
        document.querySelectorAll('.reasoning_edit_textarea').forEach((el) => {
            const cancelButton = el.closest('.mes')?.querySelector('.mes_reasoning_edit_cancel');
            if (cancelButton instanceof HTMLElement) {
                cancelButton.click();
            }
        });
    }
}

export function setGenerationProgress(progress) {
    if (!progress) {
        $('#send_textarea').css({ 'background': '', 'transition': '' });
    } else {
        $('#send_textarea').css({
            'background': `linear-gradient(90deg, #008000d6 ${progress}%, transparent ${progress}%)`,
            'transition': '0.25s ease-in-out',
        });
    }
}

export function cancelTtsPlay() {
    if ('speechSynthesis' in window) {
        speechSynthesis.cancel();
    }
}

function updateAlternateGreetingsHintVisibility(root) {
    const numberOfGreetings = root.find('.alternate_greetings_list .alternate_greeting').length;
    $(root).find('.alternate_grettings_hint').toggle(numberOfGreetings == 0);
}

async function openCharacterWorldPopup() {
    const chid = $('#set_character_world').data('chid');
    if (menu_type != 'create' && chid === undefined) {
        toastr.error('Does not have an Id for this character in world select menu.');
        return;
    }

    // TODO: Maybe make this utility function not use the window context?
    const fileName = getCharaFilename(chid);
    const charName = (menu_type == 'create' ? create_save.name : characters[chid]?.data?.name) || 'Nameless';
    const worldId = (menu_type == 'create' ? create_save.world : characters[chid]?.data?.extensions?.world) || '';
    const template = $('#character_world_template .character_world').clone();
    template.find('.character_name').text(charName);

    // --- Event Handlers ---
    async function handlePrimaryWorldSelect() {
        const selectedValue = $(this).val();
        const worldIndex = selectedValue !== '' ? Number(selectedValue) : NaN;
        const name = !isNaN(worldIndex) ? world_names[worldIndex] : '';
        await charUpdatePrimaryWorld(name);
    }

    function handleExtrasWorldSelect(evt) {
        const el = evt?.currentTarget ?? this;
        const selectedValues = $(el).val();
        const selected = Array.isArray(selectedValues) ? selectedValues : [];
        const fileName = getCharaFilename(null, {});
        const nextList = selected.map(i => world_names[i]).filter(Boolean);
        charSetAuxWorlds(fileName, nextList);
    }

    // --- Populate Dropdowns ---
    // Append to primary dropdown.
    const primarySelect = template.find('.character_world_info_selector');
    world_names.forEach((item, i) => {
        primarySelect.append(new Option(item, String(i), item === worldId, item === worldId));
    });

    // Append to extras dropdown.
    const extrasSelect = template.find('.character_extra_world_info_selector');
    const existingCharLore = world_info.charLore?.find((e) => e.name === fileName);
    world_names.forEach((item, i) => {
        const array = (menu_type == 'create' ? create_save.extra_books : existingCharLore?.extraBooks);
        const isSelected = !!array?.includes(item);
        extrasSelect.append(new Option(item, String(i), isSelected, isSelected));
    });

    const popup = new Popup(template, POPUP_TYPE.TEXT, '', {
        onOpen: function (popup) {
            const popupDialog = $(popup.dlg);

            primarySelect.on('change', handlePrimaryWorldSelect);
            extrasSelect.on('change', handleExtrasWorldSelect);

            // Not needed on mobile.
            if (!isMobile()) {
                extrasSelect.select2({
                    width: '100%',
                    placeholder: t`No auxiliary Lorebooks set. Click here to select.`,
                    allowClear: true,
                    closeOnSelect: false,
                    dropdownParent: popupDialog,
                });
            }
        },
    });

    await popup.show();
}

function openAlternateGreetings() {
    const chid = $('.open_alternate_greetings').data('chid');

    if (menu_type != 'create' && chid === undefined) {
        toastr.error('Does not have an Id for this character in editor menu.');
        return;
    } else {
        // If the character does not have alternate greetings, create an empty array
        if (characters[chid] && !Array.isArray(characters[chid].data.alternate_greetings)) {
            characters[chid].data.alternate_greetings = [];
        }
    }

    const template = $('#alternate_greetings_template .alternate_grettings').clone();
    const getArray = () => menu_type == 'create' ? create_save.alternate_greetings : characters[chid].data.alternate_greetings;
    const popup = new Popup(template, POPUP_TYPE.TEXT, '', {
        wide: true,
        large: true,
        allowVerticalScrolling: true,
        onClose: async () => {
            if (menu_type !== 'create') {
                await createOrEditCharacter();
            }
        },
    });

    for (let index = 0; index < getArray().length; index++) {
        addAlternateGreeting(template, getArray()[index], index, getArray, popup);
    }

    template.find('.add_alternate_greeting').on('click', function () {
        const array = getArray();
        const index = array.length;
        array.push('');
        addAlternateGreeting(template, '', index, getArray, popup);
        updateAlternateGreetingsHintVisibility(template);
        const list = template.find('.alternate_greetings_list');
        list.scrollTop(list.prop('scrollHeight'));
    });

    popup.show();
    updateAlternateGreetingsHintVisibility(template);
}

/**
 * Adds an alternate greeting to the template.
 * @param {JQuery<HTMLElement>} template
 * @param {string} greeting
 * @param {number} index
 * @param {() => any[]} getArray
 * @param {Popup} popup
 */
function addAlternateGreeting(template, greeting, index, getArray, popup) {
    const greetingBlock = $('#alternate_greeting_form_template .alternate_greeting').clone();
    greetingBlock.attr('data-index', index);
    greetingBlock.find('.alternate_greeting_text')
        .attr('id', `alternate_greeting_${index}`)
        .on('input', async function () {
            const value = $(this).val();
            const array = getArray();
            array[index] = value;
        }).val(greeting);
    greetingBlock.find('.editor_maximize').attr('data-for', `alternate_greeting_${index}`);
    greetingBlock.find('.greeting_index').text(index + 1);
    greetingBlock.find('.delete_alternate_greeting').on('click', async function (event) {
        event.preventDefault();
        event.stopPropagation();

        const confirm = await callGenericPopup(t`Are you sure you want to delete this alternate greeting?`, POPUP_TYPE.CONFIRM);
        if (!confirm) {
            return;
        }

        const array = getArray();
        array.splice(index, 1);

        // We need to reopen the popup to update the index numbers
        await popup.complete(POPUP_RESULT.AFFIRMATIVE);
        openAlternateGreetings();
    });
    greetingBlock.find('.move_up_alternate_greeting').on('click', function (event) {
        handleMoveAlternateGreeting(event, -1);
    });
    greetingBlock.find('.move_down_alternate_greeting').on('click', function (event) {
        handleMoveAlternateGreeting(event, 1);
    });

    /**
     * Handles moving an alternate greeting up or down in the list.
     * @param {JQuery.ClickEvent} event - The click event
     * @param {number} direction - Direction to move: -1 for up, 1 for down
     */
    function handleMoveAlternateGreeting(event, direction) {
        event.preventDefault();
        event.stopPropagation();

        const array = getArray();
        const index = Number(greetingBlock.attr('data-index'));
        const newIndex = index + direction;

        // Check bounds
        if (direction === -1 && index <= 0) {
            return;
        }
        if (direction === 1 && index >= array.length - 1) {
            return;
        }

        // Swap the greetings
        [array[index], array[newIndex]] = [array[newIndex], array[index]];

        // Update current greeting
        greetingBlock.find('.alternate_greeting_text').val(array[index]);

        // Update adjacent greeting
        const adjacentGreetingBlock = template.find(`.alternate_greeting[data-index="${newIndex}"]`);
        adjacentGreetingBlock.find('.alternate_greeting_text').val(array[newIndex]);
    }

    template.find('.alternate_greetings_list').append(greetingBlock);
}

/**
 * Creates or edits a character based on the form data.
 * @param {Event} [e] Event that triggered the function call.
 */
export async function createOrEditCharacter(e, { expectedAvatar = null } = {}) {
    if (!settingsReady) {
        console.warn('Settings not ready, aborting character creation/editing.');
        return;
    }

    $('#rm_info_avatar').html('');
    const formData = new FormData(/** @type {HTMLFormElement} */($('#form_create').get(0)));
    formData.set('fav', String(fav_ch_checked));
    const isNewChat = e instanceof CustomEvent && e.type === 'newChat';

    const rawFile = formData.get('avatar');
    if (rawFile instanceof File) {
        const convertedFile = await ensureImageFormatSupported(rawFile);
        formData.set('avatar', convertedFile);
    }

    const headers = getRequestHeaders({ omitContentType: true });

    if ($('#form_create').attr('actiontype') == 'createcharacter') {
        if (String($('#character_name_pole').val()).length === 0) {
            toastr.error(t`Name is required`);
            return;
        }
        if (is_group_generating || is_send_press) {
            toastr.error(t`Cannot create characters while generating. Stop the request and try again.`, t`Creation aborted`);
            return;
        }
        try {
            //if the character name text area isn't empty (only posible when creating a new character)
            let url = '/api/characters/create';

            if (crop_data != undefined) {
                url += `?crop=${encodeURIComponent(JSON.stringify(crop_data))}`;
            }

            formData.delete('alternate_greetings');
            for (const value of create_save.alternate_greetings) {
                formData.append('alternate_greetings', value);
            }

            formData.append('extensions', JSON.stringify(create_save.extensions));

            const fetchResult = await fetch(url, {
                method: 'POST',
                headers: headers,
                body: formData,
                cache: 'no-cache',
            });

            if (!fetchResult.ok) {
                throw new Error('Fetch result is not ok');
            }

            const avatarId = await fetchResult.text();

            $('#character_cross').trigger('click'); //closes the advanced character editing popup
            const fields = [
                { id: '#character_name_pole', callback: value => create_save.name = value },
                { id: '#description_textarea', callback: value => create_save.description = value },
                { id: '#creator_notes_textarea', callback: value => create_save.creator_notes = value },
                { id: '#character_version_textarea', callback: value => create_save.character_version = value },
                { id: '#post_history_instructions_textarea', callback: value => create_save.post_history_instructions = value },
                { id: '#system_prompt_textarea', callback: value => create_save.system_prompt = value },
                { id: '#tags_textarea', callback: value => create_save.tags = value },
                { id: '#creator_textarea', callback: value => create_save.creator = value },
                { id: '#personality_textarea', callback: value => create_save.personality = value },
                { id: '#firstmessage_textarea', callback: value => create_save.first_message = value },
                { id: '#talkativeness_slider', callback: value => create_save.talkativeness = value, defaultValue: talkativeness_default },
                { id: '#scenario_pole', callback: value => create_save.scenario = value },
                { id: '#depth_prompt_prompt', callback: value => create_save.depth_prompt_prompt = value },
                { id: '#depth_prompt_depth', callback: value => create_save.depth_prompt_depth = value, defaultValue: depth_prompt_depth_default },
                { id: '#depth_prompt_role', callback: value => create_save.depth_prompt_role = value, defaultValue: depth_prompt_role_default },
                { id: '#mes_example_textarea', callback: value => create_save.mes_example = value },
                { id: '#character_json_data', callback: () => { } },
                { id: '#alternate_greetings_template', callback: value => create_save.alternate_greetings = value, defaultValue: [] },
                { id: '#character_world', callback: value => create_save.world = value },
                { id: '#_character_extensions_fake', callback: value => create_save.extensions = {} },
            ];

            fields.forEach(field => {
                const fieldValue = field.defaultValue !== undefined ? field.defaultValue : '';
                $(field.id).val(fieldValue);
                field.callback && field.callback(fieldValue);
            });

            if (Array.isArray(create_save.extra_books) && create_save.extra_books.length > 0) {
                const fileName = getCharaFilename(null, { manualAvatarKey: avatarId });
                const charLore = world_info.charLore ?? [];
                charLore.push({ name: fileName, extraBooks: create_save.extra_books });
                Object.assign(world_info, { charLore: charLore });
                saveSettingsDebounced();
            }
            create_save.extra_books = [];

            $('#character_popup-button-h3').text('Create character');

            create_save.avatar = null;

            $('#add_avatar_button').replaceWith(
                $('#add_avatar_button').val('').clone(true),
            );

            let oldSelectedChar = null;
            if (this_chid !== undefined) {
                oldSelectedChar = characters[this_chid].avatar;
            }

            console.log(`new avatar id: ${avatarId}`);
            createTagMapFromList('#tagList', avatarId);
            await getCharacters();

            select_rm_info('char_create', avatarId, oldSelectedChar);

            crop_data = undefined;
        } catch (error) {
            console.error('Error creating character', error);
            toastr.error(t`Failed to create character`);
        }
    } else {
        try {
            let url = '/api/characters/edit';

            const avatarUrl = String(formData.get('avatar_url') || '');
            if (!characterEditFormIsReady(formData, expectedAvatar)) {
                console.warn('Skipped character save because the editor form was incomplete or targeted another card.', { avatarUrl, expectedAvatar });
                return false;
            }

            if (crop_data != undefined) {
                url += `?crop=${encodeURIComponent(JSON.stringify(crop_data))}`;
            }

            formData.delete('alternate_greetings');
            const chid = $('.open_alternate_greetings').data('chid');
            if (characters[chid] && Array.isArray(characters[chid]?.data?.alternate_greetings)) {
                for (const value of characters[chid].data.alternate_greetings) {
                    formData.append('alternate_greetings', value);
                }
            }

            const fetchResult = await enqueueCharacterCardWrite(avatarUrl, () => fetch(url, {
                method: 'POST',
                headers: headers,
                body: formData,
                cache: 'no-cache',
            }));

            if (!fetchResult.ok) {
                throw new Error('Fetch result is not ok');
            }

            await getOneCharacter(avatarUrl);
            if (rawFile instanceof File && rawFile.size > 0) {
                characterCardPool.delete(avatarUrl);
            }
            favsToHotswap(); // Update fav state

            // Refresh the hidden card JSON. After a rename the stored form JSON no
            // longer matches the card name, so every later debounced save would fail
            // the stale-form identity check and be skipped until re-selection.
            const editedCharacter = characters.find(c => c.avatar === avatarUrl);
            if (editedCharacter?.json_data) {
                $('#character_json_data').val(editedCharacter.json_data);
            }

            $('#add_avatar_button').replaceWith(
                $('#add_avatar_button').val('').clone(true),
            );
            $('#create_button').attr('value', 'Save');
            crop_data = undefined;
            await eventSource.emit(event_types.CHARACTER_EDITED, { detail: { id: this_chid, character: characters[this_chid] } });

            // Recreate the chat if it hasn't been used at least once (i.e. with continue).
            const message = getFirstMessage();
            const shouldRegenerateMessage =
                !isNewChat &&
                message.mes &&
                !selected_group &&
                !chat_metadata.tainted &&
                (chat.length === 0 || (chat.length === 1 && !chat[0].is_user && !chat[0].is_system));

            if (shouldRegenerateMessage) {
                chat.splice(0, chat.length, message);
                const messageId = (chat.length - 1);
                await eventSource.emit(event_types.MESSAGE_RECEIVED, messageId, 'first_message');
                await clearChat();
                await printMessages();
                await eventSource.emit(event_types.CHARACTER_MESSAGE_RENDERED, messageId, 'first_message');
                saveChatDebounced();
            }
        } catch (error) {
            console.log(error);
            toastr.error(t`Something went wrong while saving the character, or the image file provided was in an invalid format. Double check that the image is not a webp.`);
        }
    }
}

/**
 * Formats a counter for a swipe view.
 * @param {number} current The current number of items.
 * @param {number} total The total number of items.
 * @returns {string} The formatted counter.
 */
function formatSwipeCounter(current, total) {
    if (isNaN(current) && isNaN(total)) {
        return '';
    }
    return `${!isNaN(current) ? current : '?'}\u200b/\u200b${!isNaN(total) ? total : '?'}`;
}

/**
 * Handles the swipe event.
 * @param {SwipeEvent} event Event.
 * @param {SWIPE_DIRECTION} direction The direction to swipe.
 * @param {object} params Additional parameters.
 * @param {import('./scripts/constants.js').SWIPE_SOURCE} [params.source]  The source of the swipe event.
 * @param {boolean} [params.repeated] Is the swipe event repeated.
 * @param {ChatMessage} [params.message=chat[chat.length - 1]] The chat message to swipe.
 * @param {number} [params.forceMesId] The message id to swipe.
 * @param {number} [params.forceSwipeId] The target swipe_id. When out of range, it will be looped or clamped.
 * @param {number} [params.forceDuration] Overwrites the default swipe duration.
 */
export async function swipe(event, direction, { source, repeated, message = chat[chat.length - 1], forceMesId, forceSwipeId, forceDuration } = {}) {
    if (chat.length === 0) {
        console.warn('Swipe was called on an empty chat.');
        return;
    }

    let messageIndex;

    //Only set messageIndex if message exists because -1 is truthy.
    if (message) {
        messageIndex = chat.indexOf(message);
        if (messageIndex === -1 && typeof (forceMesId) != 'number') {
            console.error(`The message must exist in chat. ${message};`);
            return;
        }
    }

    const mesId = Number(forceMesId ?? event?.currentTarget?.closest('.mes')?.getAttribute('mesid') ?? messageIndex ?? chat.length - 1);

    if ([SWIPE_SOURCE.DELETE, SWIPE_SOURCE.BACK, SWIPE_SOURCE.AUTO_SWIPE, SWIPE_SOURCE.SLASH_COMMAND, SWIPE_SOURCE.SWIPE_PICKER].includes(source)) {
        console.info(`The ${direction} swipe source on message #${mesId} is ${source}, Most checks have been bypassed. `);
    } else {
        //Only show an error if swipes are not hidden and a message is generating.
        if (isActiveChatGenerating() && (swipes && !swipesHidden && (swipeState === SWIPE_STATE.NONE))) {
            toastr.warning(t`Cannot swipe while generating. Stop the request and try again.`, t`Swipe aborted`);
            return;
        }
        //Only allow one concurrent swipe.
        if (!isSwipingAllowed()) {
            console.info('The swipe has been ignored messages cannot currently be swiped.');
            return;
        }
        if (!isMessageSwipeable(mesId, message)) {
            console.info(`Message #${mesId} cannot be swiped. ${message}`);
            return;
        }
    }

    // Cancel pending save to prevent accidental swipe_id overwrites.
    cancelDebouncedChatSave();

    swipeState = SWIPE_STATE.SWIPING;
    let generation;

    const thisMesDiv = chatElement.children('.mes').filter(`[mesid="${mesId}"]`);
    const thisMesText = thisMesDiv.find('.mes_block .mes_text');
    const thisMesDivHeight = thisMesDiv[0]?.scrollHeight;
    const thisMesTextHeight = thisMesText[0]?.scrollHeight;
    if (![thisMesDiv.length, thisMesText.length].every(num => num > 0)) {
        console.error(`Message #${mesId}'s DOM element is not valid.`);
        return;
    }
    const originalSwipeId = Number(chat[mesId]?.swipe_id ?? 0);
    let newSwipeId = Number(forceSwipeId ?? originalSwipeId);

    /**
     * Calculates the next swipe duration with how many swipes have been repeated.
     * @param {number} animation_duration
     * @returns {number} The adjusted swipe duration.
     */
    function getSwipeDuration(animation_duration) {
        const now = performance.now();
        const resetTime = animation_duration * 2 + 300;

        //Reset the counter if the last swipe was more than half a second ago.
        if (now - lastSwipeInfo.now >= resetTime || direction !== lastSwipeInfo.direction) recentSwipes = 0;
        recentSwipes++;
        lastSwipeInfo = { now, direction };

        //At 4 swipes, animation_duration will be halved.
        const sigmoid = 1 / (1 + Math.exp(recentSwipes - 4));

        return animation_duration * sigmoid;
    }

    const swipeDuration = forceDuration ?? getSwipeDuration(animation_duration);

    //The offscreen messages may be visible if the user resizes the viewport during a swipe.
    const thisMesDivWidth = thisMesDiv.width() + 30;
    let swipeRange = (direction === SWIPE_DIRECTION.RIGHT) ? -thisMesDivWidth : thisMesDivWidth;

    /**
     * Waits for the generation to end, reverts the swipe if swipe_id has not changed.
     * @param {boolean} revert Attept to revert the swipe without saving.
     */
    async function endSwipe(revert = false) {
        //Wait for the generation to end.
        try {
            //`mes_buttons` need to be hidden until the animation completes.
            if (generation) {
                document.body.dataset.swiping = 'true';
                await generation;
            }
        } catch (error) {
            console.warn(`Swipe failed, Swiping back. ${error}`);
        }

        //Clamp Id between swipes.
        let clampedId = clamp(chat[mesId].swipe_id, 0, Math.max(0, chat[mesId].swipes.length - 1));

        await updateSwipeCounter(mesId);
        //Fallback.
        if (mesId != chat.length - 1) {
            await updateSwipeCounter(chat.length - 1);
        }

        // If swipe_id has not changed, give the user feedback.
        if (clampedId == originalSwipeId && source != SWIPE_SOURCE.DELETE) {
            try {
                //Shake 700/140=5px
                shakeElement(thisMesDiv, -swipeRange / 140, animation_duration, 'ease-in');
                //Flash red.
                const flashTime = Math.max(animation_duration * 2, 100);
                await Promise.race([thisMesDiv.find('.swipes-counter').animate({ color: 'red' }, flashTime).animate({ color: '' }).promise(), createTimeout(flashTime * 4, `The shake animation did not end within ${flashTime * 4}ms`)].filter(Boolean));
            } catch (error) {
                console.warn(error);
            }
        }

        //If the id is not within bounds, Swipe back.
        if (chat[mesId]?.swipe_id !== clampedId || revert) {
            // Prevent recursion.
            if (source != SWIPE_SOURCE.BACK) {
                source = SWIPE_SOURCE.BACK;
                chat[mesId].swipe_id = clampedId;

                //Update the chat.
                await loadFromSwipeId(mesId, chat[mesId].swipe_id);
                await redisplayChat({ startIndex: mesId });
            } else {
                await Popup.show.confirm(
                    t`ERROR: <code>syncSwipeToMes</code> has failed to revert the failed ${direction} swipe on message #${mesId}.`,
                    t`<p>After you click OK, the chat will be reloaded to prevent data corruption.</p>`,
                    { okButton: 'OK', cancelButton: false },
                );
                console.trace(`Error! Recursion detected when reverting failed ${direction} swipe on message #${mesId}. Something has broken.`);
                await reloadCurrentChat();
            }
            //Out of bounds swipes should not be saved.
        } else if (source != SWIPE_SOURCE.BACK) {
            //Save the chat if swipe_id has changed.
            saveChatDebounced();
        }

        //Allow for another swipe.
        swipeState = SWIPE_STATE.NONE;
        delete document.body.dataset.swiping;
        showSwipeButtons();
    }

    async function standardSwipe(newSwipeId) {
        //If swipe_id has changed, or the source is being deleted.
        if (newSwipeId !== originalSwipeId || source == SWIPE_SOURCE.DELETE || source == SWIPE_SOURCE.BACK) {
            //Update the chat.
            await loadFromSwipeId(mesId, newSwipeId);
            //Transition to the new chat.
            await animateSwipe();
        }
        await endSwipe();
    }

    /**
     * Removes a message's extra and gen times.
     * @param {ChatMessage} message
     */
    function clearMessageData(message) {
        if (message.extra && typeof message.extra === 'object') {
            delete message.extra.memory;
            delete message.extra.display_text;
            delete message.extra.media;
            delete message.extra.inline_image;
            delete message.extra.files;
            delete message.extra.fileLength;
            delete message.extra.generationType;
            delete message.extra.negative;
            delete message.extra.title;
            delete message.extra.append_title;
        }
        delete message.gen_started;
        delete message.gen_finished;
    }

    /**
     * Sets the message to the newSwipeId and loads it.
     * @param {number} mesId
     * @param {number} newSwipeId
     */
    async function loadFromSwipeId(mesId, newSwipeId) {
        //Update the swipe_id.
        chat[mesId].swipe_id = newSwipeId;

        clearMessageData(chat[mesId]);

        //Load from swipes.
        if (syncSwipeToMes(mesId, newSwipeId) == false) {
            let errorMessage = t`When swiping ${direction} on message ${mesId}, syncSwipeToMes has returned false. Attempting to swipe back!`;
            toastr.error(errorMessage);

            chat[mesId].swipe_id = originalSwipeId;
            await endSwipe(true);
        }
        return true;
    }

    /**
     * Animates a swipe for all messages >= mesId.
     * @param {number} mesId
     * @param {object} params
     * @param {string} [params.xStart='opx']
     * @param {string} [params.xEnd='0px']
     * @param {number} [params.duration=animation_duration]
     * @param {string} [params.classes=''] Additional CSS classes to target during the swipe.
     * @param {boolean} [params.freeze=true] When true, do not remove the class from the animation, leaving it stuck at xEnd.
     * @returns {Promise<boolean|Function>} endSlide unfreezes the messages from xEnd.
     */
    async function animateSwipeTransition(mesId, { xStart = '0px', xEnd = '0px', duration = animation_duration, classes = '', freeze = false } = {}) {
        // If the animation_duration is zero, the 'animationend' promise will never resolve.
        //Skip the animation if it's faster than 50ms.
        if (duration <= 50) return;

        //Select MAXIMUM_ANIMATED messages after mesId. Ideally, only visible messages would be animated.
        const MAXIMUM_ANIMATED = 100;

        const messages = chatElement.children('.mes');
        const firstDisplayedMesId = Number(messages.first().attr('mesid'));

        const swipedMessagesDiv = messages.filter((index, div) => {
            // const messageId = Number($(div).attr('mesid')); //Slower.
            //This assumes the messages are in order and their Id's are accurate.
            const divMessageId = firstDisplayedMesId + index;

            return (divMessageId < mesId + MAXIMUM_ANIMATED && divMessageId >= mesId);
        });
        if (swipedMessagesDiv.length > 0) {
            let swipeClasses = '.mes_block, .mesAvatarWrapper';
            swipeClasses += classes;

            //Select only the target classes.
            const swipedElementsDiv = swipedMessagesDiv.children(swipeClasses);
            if (swipedElementsDiv.length > 0) {
                //This is a global variable, only one swipe transition can occur concurrently.
                document.documentElement.style.setProperty('--slide-mes-x-start', xStart);
                document.documentElement.style.setProperty('--slide-mes-x-end', xEnd);
                document.documentElement.style.setProperty('--slide-mes-x-duration', `${duration}ms`);

                //The class must be removed to unfreze previous slides.
                swipedElementsDiv.removeClass('slide');
                //CSS starts the animation.
                void swipedElementsDiv[0].offsetWidth;
                swipedElementsDiv.addClass('slide');

                const endSlide = () => {
                    //Remove the style when done.
                    swipedElementsDiv.removeClass('slide');

                    document.documentElement.style.setProperty('--slide-mes-x-start', '');
                    document.documentElement.style.setProperty('--slide-mes-x-end', '');
                    document.documentElement.style.setProperty('--slide-mes-duration', '');
                    return true;
                };
                //Wait for the animation's end. https://developer.mozilla.org/en-US/docs/Web/API/Animation/finished
                const animations = swipedElementsDiv[0]?.getAnimations() ?? [];
                const animation = animations.filter((a) => a instanceof globalThis.CSSAnimation && a.animationName == 'slide')[0];
                try {
                    await Promise.race([animation?.finished, createTimeout(duration * 2, `The ${duration}ms swipe animation has not ended after ${duration * 2}ms. It has been skipped.`)].filter(Boolean));
                } catch (error) {
                    console.warn(error);
                }

                //If not frozen, end the slide now.
                return freeze ? endSlide : endSlide();
            }
        }
        console.warn(`No animatable messages were found after message #${mesId}.`);
        return false;
    }

    function getMessageBottomHeight(thisMesDiv) {
        const thisMesRect = thisMesDiv[0].getBoundingClientRect();
        //Scroll position + Chat height = Bottom of chat height.
        const chatBottom = chatElement.scrollTop() - chatElement.height();
        //Message offset from viewport top + height = Bottom of message offset.
        const messageBottom = thisMesRect.top + thisMesDiv.height();
        // Bottom of chat + Bottom of message offset = target scroll position.
        const scrollHeight = (chatBottom + messageBottom);
        return scrollHeight;
    }

    function expandNewMessage(thisMesDiv) {
        //Only scroll if the view is not near the bottom.
        const is_animation_scroll = (chatElement.scrollTop() >= (chatElement.prop('scrollHeight') - chatElement.outerHeight()) - 10);

        let new_height = thisMesDivHeight - (thisMesTextHeight - thisMesText[0].scrollHeight);
        if (new_height < 103) new_height = 103;

        //Keep the swipe buttons at the same height when scrolling is finished.

        //Expand new message.
        thisMesDiv.animate({ height: new_height + 'px' }, {
            duration: 0, //used to be 100 //Disabled on Cohee's request. https://github.com/SillyTavern/SillyTavern/pull/4610/files#r2408731744
            queue: false,
            progress: function (animation, progress, remainingMs) {
                if (is_animation_scroll) chatElement.scrollTop(getMessageBottomHeight(thisMesDiv));
            },
            complete: function () {
                thisMesDiv.css('height', 'auto');
                //Correct height auto offset.
                if (is_animation_scroll) chatElement.scrollTop(getMessageBottomHeight(thisMesDiv));
            },
        });
    }

    /**
     * Anime a swipe, optionally running a generation.
     * @param {boolean} run_generate
     * @param {boolean} [skipSwipeOut=false]
     */
    async function animateSwipe(run_generate = false, skipSwipeOut = false) {
        if (!skipSwipeOut) {
            //Swipe out.
            await animateSwipeTransition(mesId, { xEnd: `${swipeRange}px`, duration: swipeDuration });
        }


        if (run_generate) {
            await updateSwipeCounter(mesId);
            //shows "..." while generating
            thisMesDiv.find('.mes_text').html('...');
            // resets the timer
            thisMesDiv.find('.mes_timer').html('');
            thisMesDiv.find('.tokenCounterDisplay').text('');
            thisMesDiv.find('.messageCostDisplay').text('');
            updateReasoningUI(thisMesDiv, { reset: true });
            updateNarrativeSeedUI(thisMesDiv, chat[mesId], { reset: true });
        } else {
            //console.log('showing previously generated swipe candidate, or "..."');
            //console.log('onclick right swipe calling addOneMessage');

            //Only scroll when swiping the last message.
            const scroll = (mesId == chat.length - 1);
            //The swipe buttons will be refreshed in endSwipe(), refreshing them now will cause flickering.
            addOneMessage(chat[mesId], { type: 'swipe', forceId: mesId, scroll: scroll, showSwipes: false });

            if (power_user.message_token_count_enabled) {
                if (!chat[mesId].extra) {
                    chat[mesId].extra = {};
                }

                const tokenCountText = (chat[mesId]?.extra?.reasoning || '') + chat[mesId].mes;
                const tokenCount = await getTokenCountAsync(tokenCountText, 0);
                chat[mesId].extra.token_count = tokenCount;
                thisMesDiv.find('.tokenCounterDisplay').text(`${tokenCount}t`);
            }
        }

        //Animate expanding to the new message height.
        thisMesDiv.css('height', thisMesDivHeight);
        expandNewMessage(thisMesDiv);

        if (run_generate) {
            appendMediaToMessage(chat[mesId], thisMesDiv);
        }

        await eventSource.emit(event_types.MESSAGE_SWIPED, (mesId));

        if (run_generate && !isActiveChatGenerating()) {
            is_send_press = true;
            generation = Generate('swipe');
        }

        //Swipe in from the opposite side.
        await animateSwipeTransition(mesId, { xStart: `${-swipeRange}px`, xEnd: `${0}px`, duration: swipeDuration });
    }

    if (mesId === Number(this_edit_mes_id)) {
        closeMessageEditor();
    }
    if (isStreamingEnabled() && streamingProcessor) {
        streamingProcessor.onStopStreaming();
    }

    if (isHordeGenerationNotAllowed()) {
        return unblockGeneration();
    }

    //If the swipe is not being deleted.
    if (source != SWIPE_SOURCE.DELETE && source != SWIPE_SOURCE.BACK) {
        // Make sure ad-hoc changes to extras are saved before swiping away
        syncMesToSwipe(mesId);

        if (chat[mesId].swipe_id === undefined) {              // if there is no swipe-message in the last spot of the chat array
            chat[mesId].swipe_id = 0;                        // set it to id 0
            chat[mesId].swipes = [];                         // empty the array
            chat[mesId].swipe_info = [];
            chat[mesId].swipes[0] = chat[mesId].mes;  //assign swipe array with last chat[mesId] from chat
            chat[mesId].swipe_info[0] = {
                'send_date': chat[mesId].send_date,
                'gen_started': chat[mesId].gen_started,
                'gen_finished': chat[mesId].gen_finished,
                'extra': structuredClone(chat[mesId].extra),
            };
        }
        // If the user is holding down the key and we're at the last or first swipe, don't do anything.
        let isLastSwipe = (direction === SWIPE_DIRECTION.RIGHT) ? (chat[mesId].swipe_id === Math.max(0, chat[mesId].swipes.length - 1)) : chat[mesId].swipe_id === 0;
        if (source === SWIPE_SOURCE.KEYBOARD && repeated && isLastSwipe) {
            await endSwipe();
            return;
        }
    } else if (source == SWIPE_SOURCE.DELETE || source == SWIPE_SOURCE.BACK) {
        //If the swipe is being deleted or reverted.
        await standardSwipe(newSwipeId);
        return;
    }

    //If swiping left.
    if (direction === SWIPE_DIRECTION.LEFT) {
        if (forceSwipeId == null) newSwipeId--;
        //Loop to last swipe if negative.
        if (newSwipeId < 0) {
            newSwipeId = Math.max(0, chat[mesId].swipes.length - 1);
        }
        //Limit swipe_id to swipes.
        if (newSwipeId > chat[mesId].swipes.length - 1) {
            toastr.warning(`The swipe_id for message #${mesId} was ${newSwipeId}. It has been reset to ${chat[mesId].swipes.length - 1}.`);
            chat[mesId].swipe_id = chat[mesId].swipes.length - 1;
            await endSwipe();
            return;
        }
        await standardSwipe(newSwipeId);
        return;
    } else if (direction === SWIPE_DIRECTION.RIGHT) {
        //If swiping right.
        // make new slot in array
        if (forceSwipeId == null) newSwipeId++;

        //Minimum of zero.
        if (newSwipeId < 0) {
            toastr.warning(`The swipe_id for message #${mesId} was ${newSwipeId}. It has been reset to zero.`);
            chat[mesId].swipe_id = 0;
            await endSwipe();
            return;
        }

        //If overswiping.
        if (newSwipeId >= chat[mesId].swipes.length) {
            newSwipeId = chat[mesId].swipes.length;

            //Update the swipe_id.
            chat[mesId].swipe_id = newSwipeId;

            const overswipe = getOverswipeBehavior(mesId);

            //Cancel the generation.
            if (overswipe == OVERSWIPE_BEHAVIOR.NONE) {
                //Cancel swipe.
                chat[mesId].swipe_id = originalSwipeId;
                await endSwipe();
                return;
            } else if (overswipe == OVERSWIPE_BEHAVIOR.REGENERATE) {
                //Regenerate the message
                clearMessageData(chat[mesId]);
                let run_generate = true;
                //Generate.
                await animateSwipe(run_generate);
                await endSwipe();
                return;
            } else if (overswipe == OVERSWIPE_BEHAVIOR.LOOP || overswipe == OVERSWIPE_BEHAVIOR.PRISTINE_GREETING) {
                // Loop to the first swipe.
                newSwipeId = 0;
            }
        }
        await standardSwipe(newSwipeId);
        return;
    }
}

/**
 * @deprecated Use `swipe` instead.
 * Handles the swipe to the left event.
 * @param {SwipeEvent} [event] Event.
 * @param {object} params Additional parameters.
 * @param {import('./scripts/constants.js').SWIPE_SOURCE} [params.source]  The source of the swipe event.
 * @param {boolean} [params.repeated] Is the swipe event repeated.
 * @param {object} [params.message] The chat message to swipe.
 */
export async function swipe_left(event, { source, repeated, message } = {}) {
    await swipe.call(this, event, SWIPE_DIRECTION.LEFT, { source: source, repeated: repeated, message: message });
}

/**
 * @deprecated Use `swipe` instead.
 * Handles the swipe to the right event.
 * @param {SwipeEvent} [event] Event.
 * @param {object} params Additional parameters.
 * @param {import('./scripts/constants.js').SWIPE_SOURCE} [params.source] The source of the swipe event.
 * @param {boolean} [params.repeated] Is the swipe event repeated.
 * @param {object} [params.message] The chat message to swipe.
 */
//MARK: swipe_right
export async function swipe_right(event = null, { source, repeated, message } = {}) {
    await swipe.call(this, event, SWIPE_DIRECTION.RIGHT, { source: source, repeated: repeated, message: message });
}

/**
 * Imports supported files dropped into the app window.
 * @param {File[]} files Array of files to process
 * @param {Map<File, string>} [data] Extra data to pass to the import function
 * @returns {Promise<void>}
 */
export async function processDroppedFiles(files, data = new Map()) {
    const allowedMimeTypes = [
        'application/json',
        'image/png',
        'application/yaml',
        'application/x-yaml',
        'text/yaml',
        'text/x-yaml',
    ];

    const allowedExtensions = [
        'charx',
        'byaf',
    ];

    const avatarFileNames = [];
    for (const file of files) {
        const extension = file.name.split('.').pop().toLowerCase();
        if (allowedMimeTypes.some(x => file.type.startsWith(x)) || allowedExtensions.includes(extension)) {
            const preservedName = data instanceof Map && data.get(file);
            const avatarFileName = await importCharacter(file, { preserveFileName: preservedName });
            if (avatarFileName !== undefined) {
                avatarFileNames.push(avatarFileName);
            }
        } else {
            toastr.warning(t`Unsupported file type: ` + file.name);
        }
    }

    if (avatarFileNames.length > 0) {
        await importCharactersTags(avatarFileNames);
        selectImportedChar(avatarFileNames[avatarFileNames.length - 1]);
    }
}

/**
 * Imports tags for the given characters
 * @param {string[]} avatarFileNames character avatar filenames whose tags are to import
 */
async function importCharactersTags(avatarFileNames) {
    await getCharacters();
    for (let i = 0; i < avatarFileNames.length; i++) {
        if (power_user.tag_import_setting !== tag_import_setting.NONE) {
            const importedCharacter = characters.find(character => character.avatar === avatarFileNames[i]);
            await importTags(importedCharacter);
        }
    }
}

/**
 * Selects the given imported char
 * @param {string} charId char to select
 */
function selectImportedChar(charId) {
    let oldSelectedChar = null;
    if (this_chid !== undefined) {
        oldSelectedChar = characters[this_chid].avatar;
    }
    select_rm_info('char_import_no_toast', charId, oldSelectedChar);
}

/**
 * Imports a character from a file.
 * @param {File} file File to import
 * @param {object} [options] - Options
 * @param {string} [options.preserveFileName] Whether to preserve original file name
 * @param {Boolean} [options.importTags=false] Whether to import tags
 * @returns {Promise<string>}
 */
async function importCharacter(file, { preserveFileName = '', importTags = false } = {}) {
    if (is_group_generating || is_send_press) {
        toastr.error(t`Cannot import characters while generating. Stop the request and try again.`, t`Import aborted`);
        throw new Error('Cannot import character while generating');
    }

    const ext = file.name.match(/\.(\w+)$/);
    if (!ext || !(['json', 'png', 'yaml', 'yml', 'charx', 'byaf'].includes(ext[1].toLowerCase()))) {
        return;
    }

    const exists = preserveFileName ? characters.find(character => character.avatar === preserveFileName) : undefined;

    const format = ext[1].toLowerCase();
    $('#character_import_file_type').val(format);
    const formData = new FormData();
    formData.append('avatar', file);
    formData.append('file_type', format);
    formData.append('user_name', name1);
    if (preserveFileName) formData.append('preserved_name', preserveFileName);

    try {
        const result = await fetch('/api/characters/import', {
            method: 'POST',
            body: formData,
            headers: getRequestHeaders({ omitContentType: true }),
            cache: 'no-cache',
        });

        if (!result.ok) {
            throw new Error(`Failed to import character: ${result.statusText}`);
        }

        const data = await result.json();

        if (data.error) {
            throw new Error(`Server returned an error: ${data.error}`);
        }

        if (data.file_name !== undefined) {
            let avatarFileName = `${data.file_name}.png`;

            // Refresh existing thumbnail
            if (exists && this_chid !== undefined) {
                await fetch(getThumbnailUrl('avatar', avatarFileName), { cache: 'reload' });
                characterCardPool.delete(avatarFileName);
            }

            $('#character_search_bar').val('').trigger('input');

            if (exists) {
                toastr.success(t`Character Replaced: ${String(data.file_name).replace('.png', '')}`);
            } else {
                toastr.success(t`Character Created: ${String(data.file_name).replace('.png', '')}`);
            }
            if (importTags) {
                await importCharactersTags([avatarFileName]);
                selectImportedChar(data.file_name);
            }
            return avatarFileName;
        }
    } catch (error) {
        console.error('Error importing character', error);
        toastr.error(t`The file is likely invalid or corrupted.`, t`Could not import character`);
    }
}

async function importFromURL(items, files) {
    for (const item of items) {
        if (item.type === 'text/uri-list') {
            const uriList = await new Promise((resolve) => {
                item.getAsString((uriList) => { resolve(uriList); });
            });
            const uris = uriList.split('\n').filter(uri => uri.trim() !== '');
            try {
                for (const uri of uris) {
                    const request = await fetch(uri);
                    const data = await request.blob();
                    const fileName = request.headers.get('Content-Disposition')?.split('filename=')[1]?.replace(/"/g, '') || uri.split('/').pop() || 'file.png';
                    const file = new File([data], fileName, { type: data.type });
                    files.push(file);
                }
            } catch (error) {
                console.error('Failed to import from URL', error);
            }
        }
    }
}

export async function doNewChat({ deleteCurrentChat = false, openInWorkspace = true } = {}) {
    //Make a new chat for selected character
    if ((!selected_group && this_chid == undefined) || menu_type == 'create') {
        return;
    }

    //Fix it; New chat doesn't create while open create character menu
    await waitUntilCondition(() => !isChatSaving, debounce_timeout.extended, 10);
    const newChatMetadata = await prepareWorkspaceLastChatForNewChat();
    chat_file_for_del = getCurrentChatDetails()?.sessionName;
    const workspaceTransition = openInWorkspace
        && !deleteCurrentChat
        && beginWorkspaceNewChat(getWorkspaceChatIdentity());
    let completed = false;

    try {
        if (selected_group) {
            await createNewGroupChat(selected_group, newChatMetadata);
            if (deleteCurrentChat) await deleteGroupChat(selected_group, chat_file_for_del, { jumpToNewChat: false }); // don't jump, new chat was already created and jumped to above
        } else {
            await clearChat({ clearData: true });
            //RossAscends: added character name to new chat filenames and replaced Date.now() with humanizedDateTime;
            characters[this_chid].chat = `${name2} - ${humanizedDateTime()}`;
            $('#selected_chat_pole').val(characters[this_chid].chat);
            await getChat(newChatMetadata);
            await createOrEditCharacter(new CustomEvent('newChat'));
            if (deleteCurrentChat) await delChat(chat_file_for_del + '.jsonl');
        }
        completed = true;
    } finally {
        if (workspaceTransition) finishWorkspaceNewChat(completed);
    }
}

/**
 * Renames a group or character chat.
 * @param {object} param Parameters for renaming chat
 * @param {string} [param.characterId] Character ID to rename chat for
 * @param {string} [param.groupId] Group ID to rename chat for
 * @param {string} param.oldFileName Old name of the chat (no JSONL extension)
 * @param {string} param.newFileName New name for the chat (no JSONL extension)
 * @param {boolean} [param.loader=true] Whether to show loader during the operation
 */
export async function renameGroupOrCharacterChat({ characterId, groupId, oldFileName, newFileName, loader: showLoader }) {
    const currentChatId = getCurrentChatId();
    const body = {
        is_group: !!groupId,
        avatar_url: characters[characterId]?.avatar,
        original_file: `${oldFileName}.jsonl`,
        renamed_file: `${newFileName.trim()}.jsonl`,
    };

    if (body.original_file === body.renamed_file) {
        console.debug('Chat rename cancelled, old and new names are the same');
        return;
    }
    if (equalsIgnoreCaseAndAccents(body.original_file, body.renamed_file)) {
        toastr.warning(t`Name not accepted, as it is the same as before (ignoring case and accents).`, t`Rename Chat`);
        return;
    }

    const loaderHandle = showLoader ? loader.show({
        slug: 'chat-rename',
        title: t`Rename Chat`,
        message: t`Renaming chat…`,
        toastMode: loader.ToastMode.STATIC,
    }) : null;

    try {
        const response = await fetch('/api/chats/rename', {
            method: 'POST',
            body: JSON.stringify(body),
            headers: getRequestHeaders(),
        });

        if (!response.ok) {
            throw new Error('Unsuccessful request.');
        }

        const data = await response.json();

        if (data.error) {
            throw new Error('Server returned an error.');
        }

        if (data.sanitizedFileName) {
            newFileName = data.sanitizedFileName;
        }

        if (groupId) {
            await renameGroupChat(groupId, oldFileName, newFileName);
        } else if (characterId !== undefined && String(characterId) === String(this_chid) && characters[characterId]?.chat === oldFileName) {
            characters[characterId].chat = newFileName;
            $('#selected_chat_pole').val(characters[characterId].chat);
            await createOrEditCharacter();
        }

        if (currentChatId) {
            await reloadCurrentChat();
        }

        const eventData = { avatarId: body.avatar_url, groupId, oldFileName: body.original_file, newFileName: body.renamed_file };
        await eventSource.emit(event_types.CHAT_RENAMED, eventData);
    } catch {
        await delay(500);
        await callGenericPopup('An error has occurred. Chat was not renamed.', POPUP_TYPE.TEXT);
    } finally {
        await loaderHandle?.hide();
    }
}

/**
 * Renames the currently selected chat.
 * @param {string} oldFileName Old name of the chat (no JSONL extension)
 * @param {string} newName New name for the chat (no JSONL extension)
 */
export async function renameChat(oldFileName, newName) {
    return await renameGroupOrCharacterChat({
        characterId: this_chid,
        groupId: selected_group,
        oldFileName: oldFileName,
        newFileName: newName,
        loader: true,
    });
}

/**
 * Closes the current chat, clearing all associated data and resetting the UI.
 * If a message generation is in progress, it prompts the user to stop it first.
 * @returns {Promise<boolean>} True if the chat was successfully closed, false otherwise.
 */
export async function closeCurrentChat() {
    if (!isGenerating()) {
        await waitUntilCondition(() => !isChatSaving, debounce_timeout.extended, 10);
        await clearChat({ clearData: true });
        resetSelectedGroup();
        setCharacterId(undefined);
        setCharacterName('');
        setActiveCharacter(null);
        setActiveGroup(null);
        this_edit_mes_id = undefined;
        chat_metadata = {};
        selected_button = 'characters';
        $('#rm_button_selected_ch').children('h2').text('');
        select_rm_characters();
        await eventSource.emit(event_types.CHAT_CHANGED, getCurrentChatId());
        return true;
    } else {
        toastr.info(t`Please stop the message generation first.`);
        return false;
    }
}

/**
 * Forces the update of the chat name for a remote character.
 * @param {string|number} characterId Character ID to update chat name for
 * @param {string} newName New name for the chat
 * @returns {Promise<void>}
 */
export async function updateRemoteChatName(characterId, newName) {
    const character = characters[characterId];
    if (!character) {
        console.warn(`Character not found for ID: ${characterId}`);
        return;
    }
    character.chat = newName;
    const mergeRequest = {
        avatar: character.avatar,
        chat: newName,
    };
    const mergeResponse = await fetch('/api/characters/merge-attributes', {
        method: 'POST',
        headers: getRequestHeaders(),
        body: JSON.stringify(mergeRequest),
    });
    if (!mergeResponse.ok) {
        console.error('Failed to save extension field', mergeResponse.statusText);
    }
}


function doCharListDisplaySwitch() {
    cancelActiveCharacterImageAnimation();
    power_user.charListGrid = !power_user.charListGrid;
    applyLayoutPlusPlusPanelWidths({ charListGrid: power_user.charListGrid });
    const characterPanelLayoutTransition = beginCharacterPanelLayoutTransition();
    document.body.classList.toggle('charListGrid', power_user.charListGrid);
    commitLeftTabLayoutTransition();
    saveSettingsDebounced();
    setTimeout(() => endLeftTabLayoutTransition(characterPanelLayoutTransition), getAnimationDuration());
}

/**
 * Function to handle the deletion of a character, given a specific popup type and character ID.
 * If popup type equals "del_ch", it will proceed with deletion otherwise it will exit the function.
 * It fetches the delete character route, sending necessary parameters, and in case of success,
 * it proceeds to delete character from UI and saves settings.
 * In case of error during the fetch request, it logs the error details.
 *
 * @param {string} this_chid - The character ID to be deleted.
 * @param {boolean} delete_chats - Whether to delete chats or not.
 */
export async function handleDeleteCharacter(this_chid, delete_chats) {
    if (!characters[this_chid]) {
        return;
    }

    await deleteCharacter(characters[this_chid].avatar, { deleteChats: delete_chats });
}

/**
 * Deletes a character completely, including associated chats if specified
 *
 * @param {string|string[]} characterKey - The key (avatar) of the character to be deleted
 * @param {Object} [options] - Optional parameters for the deletion
 * @param {boolean} [options.deleteChats=true] - Whether to delete associated chats or not
 * @return {Promise<boolean>} - A promise that resolves when the character is successfully deleted
 */
export async function deleteCharacter(characterKey, { deleteChats = true } = {}) {
    if (!Array.isArray(characterKey)) {
        characterKey = [characterKey];
    }

    const inTempChat = this_chid === undefined && name2 === neutralCharacterName;
    if (inTempChat) {
        const confirmClose = await Popup.show.confirm(
            t`You are currently in a temporary chat.`,
            t`Deleting this character will close the chat and you will lose any unsaved messages. Do you want to proceed?`,
        );
        if (!confirmClose) {
            return false;
        }
    }

    const closeChatResult = await closeCurrentChat();
    if (!closeChatResult) {
        return false;
    }

    let deleted = false;

    for (const key of characterKey) {
        const character = characters.find(x => x.avatar == key);
        if (!character) {
            toastr.warning(t`Character ${key} not found. Skipping deletion.`);
            continue;
        }

        const chid = characters.indexOf(character);
        const pastChats = await getPastCharacterChats(chid);

        const msg = { avatar_url: character.avatar, delete_chats: deleteChats };

        const response = await fetch('/api/characters/delete', {
            method: 'POST',
            headers: getRequestHeaders(),
            body: JSON.stringify(msg),
            cache: 'no-cache',
        });

        if (!response.ok) {
            toastr.error(`${response.status} ${response.statusText}`, t`Failed to delete character`);
            continue;
        }

        accountStorage.removeItem(`AlertWI_${character.avatar}`);
        accountStorage.removeItem(`AlertRegex_${character.avatar}`);
        accountStorage.removeItem(`mediaWarningShown:${character.avatar}`);
        delete tag_map[character.avatar];
        select_rm_info('char_delete', character.name);

        if (deleteChats) {
            for (const chat of pastChats) {
                const name = chat.file_name.replace('.jsonl', '');
                await eventSource.emit(event_types.CHAT_DELETED, name);
            }
        }

        await eventSource.emit(event_types.CHARACTER_DELETED, { id: chid, character: character });
        deleted = true;
    }

    await removeCharacterFromUI();
    return deleted;
}

/**
 * Function to delete a character from UI after character deletion API success.
 * It manages necessary UI changes such as closing advanced editing popup, unsetting
 * character ID, resetting characters array and chat metadata, deselecting character's tab
 * panel, removing character name from navigation tabs, clearing chat, fetching updated list of characters.
 * It also ensures to save the settings after all the operations.
 */
async function removeCharacterFromUI() {
    preserveNeutralChat();
    await clearChat();
    $('#character_cross').trigger('click');
    resetChatState();
    $(document.getElementById('rm_button_selected_ch')).children('h2').text('');
    restoreNeutralChat();
    await getCharacters();
    await printMessages();
    saveSettingsDebounced();
    await eventSource.emit(event_types.CHAT_CHANGED, getCurrentChatId());
}

/**
 * Creates a new assistant chat.
 * @param {object} params - Parameters for the new assistant chat
 * @param {boolean} [params.temporary=false] I need a temporary secretary
 * @returns {Promise<void>} - A promise that resolves when the new assistant chat is created
 */
export async function newAssistantChat({ temporary = false } = {}) {
    await clearChat();
    if (!temporary) {
        return openPermanentAssistantChat();
    }
    chat.splice(0, chat.length);
    chat_metadata = {};
    setCharacterName(neutralCharacterName);
    sendSystemMessage(system_message_types.ASSISTANT_NOTE);
}

/**
 * Event handler to open a navbar drawer when a drawer open button is clicked.
 * Handles click events on .drawer-opener elements.
 * Opens the drawer associated with the clicked button according to the data-target attribute.
 * @returns {void}
 */
function doDrawerOpenClick() {
    const targetDrawerID = $(this).attr('data-target');
    const drawer = $(`#${targetDrawerID}`);
    const drawerToggle = drawer.find('.drawer-toggle');
    const drawerWasOpenAlready = drawerToggle.parent().find('.drawer-content').hasClass('openDrawer');
    if (drawerWasOpenAlready || drawer.hasClass('resizing')) { return; }
    doNavbarIconClick.call(drawerToggle);
}

const ANIMATION_DURATIONS = Object.freeze({
    fast: 150,
    medium: 240,
    slow: 400,
    instant: 0,
});
const LEFT_TAB_OPEN_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';
const LEFT_TAB_CLOSE_EASING = 'cubic-bezier(0.4, 0, 0.6, 1)';
const leftTabDrawerAnimations = new WeakMap();
let leftTabLayoutTransitionGeneration = 0;
let leftTabLayoutAnimations = [];
let pendingLeftTabLayoutTransition = null;

/**
 * Returns the inner surface so Layout++ can keep the outer panel as a static
 * clip window while the contents slide.
 * @param {HTMLElement} drawer Drawer content element.
 * @returns {HTMLElement} Element the slide animation must target.
 */
function getLeftTabMotionTarget(drawer) {
    const layoutPlusPlus = document.body.classList.contains('layout-plus-plus');
    if (drawer.id !== 'right-nav-panel' || !layoutPlusPlus || typeof drawer.animate !== 'function') {
        return drawer;
    }
    let inner = drawer.querySelector(':scope > .left-tab-motion-inner');
    if (!inner) {
        inner = document.createElement('div');
        inner.className = 'left-tab-motion-inner';
        let child = drawer.firstChild;
        while (child) {
            const next = child.nextSibling;
            if (!(child instanceof Element && child.classList.contains('layout-plus-plus-panel-resize-handle'))) {
                inner.appendChild(child);
            }
            child = next;
        }
        drawer.appendChild(inner);
    }
    drawer.classList.add('left-tab-has-motion-inner');
    return inner;
}

function getAnimationDuration() {
    if (power_user.reduced_motion) {
        return 0;
    }

    return ANIMATION_DURATIONS[power_user.left_tab_animation_speed] ?? ANIMATION_DURATIONS.medium;
}

/**
 * Whether a top navigation drawer changes the Layout++ chat geometry.
 * @param {Element|undefined} drawer Drawer content element.
 * @returns {boolean}
 */
function isSideMountedLeftTabDrawer(drawer) {
    return drawer?.id === 'left-nav-panel' || drawer?.id === 'right-nav-panel';
}

/**
 * Enables synchronized Layout++ transitions before drawer state changes.
 * @param {number} duration Transition duration in milliseconds.
 * @param {string} easing CSS easing function for the layout transition.
 * @param {object} [options] Additional transition targets.
 * @param {boolean} [options.includeCharacterPanel=false] Whether to animate
 * the Layout++ character panel width along with the chat surfaces.
 * @param {boolean} [options.deferMeasurement=false] Wait for an explicit
 * commit when an asynchronous state change determines the final geometry.
 * @returns {number} Generation token used to safely clean up after rapid tab changes.
 */
function beginLeftTabLayoutTransition(duration, easing, { includeCharacterPanel = false, deferMeasurement = false } = {}) {
    const generation = ++leftTabLayoutTransitionGeneration;
    pendingLeftTabLayoutTransition = null;
    const body = document.body;
    const layoutTargets = [
        ...(includeCharacterPanel
            // The character grid is a layout-heavy surface. Keep its final
            // width stable and animate only the panel's compositor transform;
            // animating width here would reflow the grid on every frame.
            ? [{ element: document.getElementById('right-nav-panel'), translateOnly: false }]
            : []),
        { element: document.getElementById('chat'), translateOnly: false },
        // Tabs are left-aligned fixed-width items: translate-only keeps labels
        // unstretched and avoids per-frame width reflow or scrollbar popping.
        { element: document.getElementById('chat_workspace_tabs'), translateOnly: true },
        { element: document.getElementById('send_form'), translateOnly: false },
    ].filter(target => target.element);
    const startRects = new Map(layoutTargets.map(target => [target.element, target.element.getBoundingClientRect()]));

    for (const animation of leftTabLayoutAnimations) {
        animation.cancel();
    }
    leftTabLayoutAnimations = [];
    for (const { element } of layoutTargets) {
        element.style.removeProperty('transform-origin');
        element.style.removeProperty('will-change');
    }

    if (!body.classList.contains('layout-plus-plus') || !duration || !layoutTargets.length) {
        body.classList.remove('left-tab-layout-transitioning');
        return generation;
    }

    body.classList.add('left-tab-layout-transitioning');

    const measureFinalLayout = () => {
        if (generation !== leftTabLayoutTransitionGeneration) {
            return;
        }
        pendingLeftTabLayoutTransition = null;
        syncLayoutPlusPlusBodyClasses();

        // Batch all geometry reads before mutating styles/animations to avoid interleaved layout thrashing
        const measuredTargets = layoutTargets.map(target => ({
            ...target,
            startRect: startRects.get(target.element),
            endRect: target.element.getBoundingClientRect(),
        }));

        const animations = [];
        for (const { element, translateOnly, startRect, endRect } of measuredTargets) {
            const translateX = startRect.left - endRect.left;
            const scaleX = endRect.width ? startRect.width / endRect.width : 1;
            const widthChanged = !translateOnly && Math.abs(startRect.width - endRect.width) >= 0.5;
            if (Math.abs(translateX) < 0.5 && !widthChanged) {
                continue;
            }

            // Animate each visible surface strictly on the compositor (transform only)
            // so opening/closing side panels causes zero per-frame layout reflow.
            element.style.transformOrigin = 'left top';
            element.style.willChange = 'transform';
            const keyframes = translateOnly || !widthChanged
                ? [
                    { transform: `translate3d(${translateX}px, 0, 0)` },
                    { transform: 'translate3d(0, 0, 0)' },
                ]
                : [
                    { transform: `translate3d(${translateX}px, 0, 0) scaleX(${scaleX})` },
                    { transform: 'translate3d(0, 0, 0) scaleX(1)' },
                ];
            const animation = element.animate(keyframes, {
                duration,
                easing,
                fill: 'both',
            });
            animations.push(animation);
            animation.finished.then(() => {
                if (!leftTabLayoutAnimations.includes(animation)) {
                    return;
                }

                animation.cancel();
                leftTabLayoutAnimations = leftTabLayoutAnimations.filter(item => item !== animation);
                element.style.removeProperty('transform-origin');
                element.style.removeProperty('will-change');
            }, () => {});
        }
        leftTabLayoutAnimations = animations;
    };

    // Drawer class changes are synchronous, while character selection can
    // cross async save/load boundaries. Character transitions explicitly
    // commit after data-menu-type changes so the final width is measured.
    if (deferMeasurement) {
        pendingLeftTabLayoutTransition = { generation, measureFinalLayout };
    } else {
        queueMicrotask(measureFinalLayout);
    }
    return generation;
}

function commitLeftTabLayoutTransition() {
    const pending = pendingLeftTabLayoutTransition;
    if (!pending || pending.generation !== leftTabLayoutTransitionGeneration) return;
    pendingLeftTabLayoutTransition = null;
    queueMicrotask(pending.measureFinalLayout);
}

/**
 * Removes temporary Layout++ transition styles unless a newer interaction owns them.
 * @param {number} generation Generation returned by beginLeftTabLayoutTransition.
 */
function endLeftTabLayoutTransition(generation) {
    if (generation !== leftTabLayoutTransitionGeneration) {
        return;
    }

    leftTabLayoutTransitionGeneration++;
    pendingLeftTabLayoutTransition = null;
    for (const animation of leftTabLayoutAnimations) {
        animation.cancel();
    }
    leftTabLayoutAnimations = [];
    for (const element of [
        document.getElementById('right-nav-panel'),
        document.getElementById('chat'),
        document.getElementById('chat_workspace_tabs'),
        document.getElementById('send_form'),
    ]) {
        element?.style.removeProperty('transform-origin');
        element?.style.removeProperty('will-change');
    }
    document.body.classList.remove('left-tab-layout-transitioning');
}

/**
 * Completes an in-flight Layout++ transition before handling an impatient
 * click. The next click then starts from a settled layout instead of trying
 * to reverse a partially animated one.
 */
function finishLeftTabLayoutTransition() {
    for (const animation of leftTabLayoutAnimations) {
        try {
            animation.finish();
        } catch {
            // The animation may already have been canceled by the browser.
        }
    }
    endLeftTabLayoutTransition(leftTabLayoutTransitionGeneration);
}

const LAYOUT_PLUS_PLUS_PANEL_KEYBOARD_STEP = 16;
let layoutPlusPlusPanelResize = null;
let layoutPlusPlusPanelResizeFrame = 0;

function getLayoutPlusPlusPanelResizeDescriptor(handle) {
    if (handle?.id === 'layout-plus-plus-settings-resize-handle') {
        return { handle, panel: document.getElementById('left-nav-panel'), key: 'settings', direction: -1 };
    }
    if (handle?.id === 'layout-plus-plus-character-resize-handle') {
        return { handle, panel: document.getElementById('right-nav-panel'), key: getLayoutPlusPlusCharacterWidthKey(), direction: 1 };
    }
    return null;
}

function prepareLayoutPlusPlusPanelResize(descriptor) {
    if (!descriptor?.panel
        || !document.body.classList.contains('layout-plus-plus-desktop')
        || !window.matchMedia('(pointer: fine)').matches) return false;
    cancelActiveCharacterImageAnimation();
    finishLeftTabLayoutTransition();
    finishLeftTabDrawerAnimation(descriptor.panel);
    return descriptor.panel.classList.contains('openDrawer')
        && !descriptor.panel.classList.contains('left-tab-opening')
        && !descriptor.panel.classList.contains('left-tab-closing');
}

function applyPendingLayoutPlusPlusPanelResize() {
    layoutPlusPlusPanelResizeFrame = 0;
    if (!layoutPlusPlusPanelResize) return;
    const delta = (layoutPlusPlusPanelResize.latestX - layoutPlusPlusPanelResize.startX) * layoutPlusPlusPanelResize.direction;
    setLayoutPlusPlusPanelWidth(layoutPlusPlusPanelResize.key, layoutPlusPlusPanelResize.startWidth + delta);
}

function scheduleLayoutPlusPlusPanelResize(clientX) {
    if (!layoutPlusPlusPanelResize) return;
    layoutPlusPlusPanelResize.latestX = clientX;
    if (!layoutPlusPlusPanelResizeFrame) {
        layoutPlusPlusPanelResizeFrame = requestAnimationFrame(applyPendingLayoutPlusPlusPanelResize);
    }
}

function finishLayoutPlusPlusPanelResize(pointerId) {
    if (!layoutPlusPlusPanelResize || (pointerId !== undefined && pointerId !== layoutPlusPlusPanelResize.pointerId)) return;
    cancelAnimationFrame(layoutPlusPlusPanelResizeFrame);
    layoutPlusPlusPanelResizeFrame = 0;
    applyPendingLayoutPlusPlusPanelResize();
    layoutPlusPlusPanelResize.panel.classList.remove('resizing');
    document.body.classList.remove('layout-plus-plus-panel-resizing');
    layoutPlusPlusPanelResize = null;
    applyLayoutPlusPlusPanelWidths();
    saveSettingsDebounced();
}

function beginLayoutPlusPlusPanelResize(event) {
    if (event.button !== 0 || layoutPlusPlusPanelResize) return;
    const descriptor = getLayoutPlusPlusPanelResizeDescriptor(event.currentTarget);
    if (!prepareLayoutPlusPlusPanelResize(descriptor)) return;

    event.preventDefault();
    event.stopPropagation();
    const width = descriptor.panel.getBoundingClientRect().width;
    layoutPlusPlusPanelResize = {
        ...descriptor,
        pointerId: event.pointerId,
        startX: event.clientX,
        latestX: event.clientX,
        startWidth: width,
    };
    descriptor.panel.classList.add('resizing');
    document.body.classList.add('layout-plus-plus-panel-resizing');
    descriptor.handle.setPointerCapture(event.pointerId);
}

function resizeLayoutPlusPlusPanelWithKeyboard(event) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    const descriptor = getLayoutPlusPlusPanelResizeDescriptor(event.currentTarget);
    if (!prepareLayoutPlusPlusPanelResize(descriptor)) return;

    event.preventDefault();
    event.stopPropagation();
    const currentWidth = power_user.layout_plus_plus_panel_widths[descriptor.key];
    const nextWidth = event.key === 'Home'
        ? LAYOUT_PLUS_PLUS_PANEL_MIN_WIDTH
        : event.key === 'End'
            ? getLayoutPlusPlusEffectivePanelMaxWidth()
            : currentWidth + (event.key === 'ArrowRight' ? 1 : -1) * descriptor.direction * LAYOUT_PLUS_PLUS_PANEL_KEYBOARD_STEP;
    setLayoutPlusPlusPanelWidth(descriptor.key, nextWidth);
    saveSettingsDebounced();
}

function setupLayoutPlusPlusPanelResizing() {
    const handles = document.querySelectorAll('.layout-plus-plus-panel-resize-handle');
    for (const handle of handles) {
        handle.addEventListener('pointerdown', beginLayoutPlusPlusPanelResize);
        handle.addEventListener('pointermove', event => scheduleLayoutPlusPlusPanelResize(event.clientX));
        handle.addEventListener('pointerup', event => {
            scheduleLayoutPlusPlusPanelResize(event.clientX);
            finishLayoutPlusPlusPanelResize(event.pointerId);
        });
        handle.addEventListener('pointercancel', event => finishLayoutPlusPlusPanelResize(event.pointerId));
        handle.addEventListener('lostpointercapture', event => finishLayoutPlusPlusPanelResize(event.pointerId));
        handle.addEventListener('keydown', resizeLayoutPlusPlusPanelWithKeyboard);
        handle.addEventListener('mousedown', event => event.stopPropagation());
        handle.addEventListener('click', event => event.stopPropagation());
    }
    applyLayoutPlusPlusPanelWidths();
}

function clearLeftTabDrawerState(drawer, open) {
    drawer.classList.toggle('openDrawer', open);
    drawer.classList.toggle('closedDrawer', !open);
    drawer.classList.remove('left-tab-closing');
    drawer.classList.remove('left-tab-opening');
    drawer.style.removeProperty('--left-tab-closing-width');
}

/**
 * Completes an in-flight drawer transition and applies its final classes.
 * @param {HTMLElement} drawer Drawer content element.
 * @returns {boolean|null} The settled open state, or null if idle.
 */
function finishLeftTabDrawerAnimation(drawer) {
    const current = leftTabDrawerAnimations.get(drawer);
    if (!current) return null;

    try {
        current.animation.finish();
    } catch {
        // The animation may already have been canceled by the browser.
    }
    current.animation.cancel();
    if (leftTabDrawerAnimations.get(drawer) === current) {
        leftTabDrawerAnimations.delete(drawer);
    }

    const motion = current.motion || getLeftTabMotionTarget(drawer);
    motion.style.removeProperty('will-change');
    motion.style.removeProperty('backdrop-filter');
    clearLeftTabDrawerState(drawer, current.open);
    return current.open;
}

/**
 * Opens or closes a top navigation drawer using only compositor-friendly properties.
 * In-flight animations are completed before a new transition starts.
 * @param {HTMLElement} drawer Drawer content element.
 * @param {boolean} open Whether the drawer should be open after the animation.
 * @param {number} duration Animation duration in milliseconds.
 * @returns {Promise<boolean>} Whether this animation completed without being superseded.
 */
async function animateLeftTabDrawer(drawer, open, duration) {
    const motion = getLeftTabMotionTarget(drawer);
    finishLeftTabDrawerAnimation(drawer);

    const layoutPlusPlus = document.body.classList.contains('layout-plus-plus');
    const isSideMounted = isSideMountedLeftTabDrawer(drawer);
    let closingWidth = 0;
    let navBarWidth = 0;
    if (open) {
        drawer.classList.remove('left-tab-closing');
        drawer.classList.add('left-tab-opening');
        drawer.style.removeProperty('--left-tab-closing-width');
        drawer.classList.replace('closedDrawer', 'openDrawer');
    } else {
        // Measure while the panel is still fully laid out and before mutating
        // its classes. The frozen width stops the Layout++ chat from squeezing
        // it, and pure-px values interpolate reliably across browsers.
        if (isSideMounted) {
            closingWidth = drawer.getBoundingClientRect().width;
            if (layoutPlusPlus && drawer.id === 'right-nav-panel') {
                navBarWidth = parseFloat(getComputedStyle(document.body).getPropertyValue('--nav-bar-width')) || 0;
            }
        }
        drawer.classList.remove('left-tab-opening');
        if (layoutPlusPlus && isSideMounted) {
            drawer.style.setProperty('--left-tab-closing-width', `${closingWidth}px`);
        } else {
            drawer.style.removeProperty('--left-tab-closing-width');
        }
        drawer.classList.add('left-tab-closing');
    }

    if (!duration || typeof drawer.animate !== 'function') {
        clearLeftTabDrawerState(drawer, open);
        motion.style.removeProperty('will-change');
        leftTabDrawerAnimations.delete(drawer);
        return true;
    }

    // The into-the-bar side travel only exists in Layout++, where the panels
    // mount against the vertical nav bar. Stock layouts render these drawers
    // as centered dropdowns below the top bar, where a full-width slide would
    // fling the panel across the screen; they fall back to the generic
    // drift-and-fade below.
    const sidePanelCloseTravel = !layoutPlusPlus
        ? null
        : drawer.id === 'left-nav-panel'
            ? `translate3d(${closingWidth}px, 0, 0)`
            : drawer.id === 'right-nav-panel'
                // Pure-px travel: the frozen full width plus the nav bar strip
                // the panel mounts against, so it clears the bar entirely.
                ? `translate3d(${-(closingWidth + navBarWidth)}px, 0, 0)`
                : null;
    // A closing side panel must reach its mounted edge before closedDrawer
    // removes it. Using the short reveal offset here left most of the drawer
    // on-screen and made the final state change look like a 30%-to-100% jump.
    const travel = !open && sidePanelCloseTravel
        ? sidePanelCloseTravel
        : drawer.id === 'left-nav-panel'
            ? 'translate3d(14px, 0, 0)'
            : drawer.id === 'right-nav-panel'
                ? 'translate3d(-14px, 0, 0)'
                : 'translate3d(0, -12px, 0)';
    // The character panel mounts flush against the nav bar, so its slide would
    // cross the bar strip. The panel itself is a static overflow clip window
    // (see getLeftTabMotionTarget): only the inner surface moves, so the
    // panel's own edge cuts it off at the bar with no animated clip involved.
    const keyframes = open
        ? [
            { opacity: 0, transform: travel },
            { opacity: 1, transform: 'translate3d(0, 0, 0)' },
        ]
        : [
            { opacity: 1, transform: 'translate3d(0, 0, 0)' },
            // The panel still dissolves across the slide so its exit reads as
            // continuous with the expanding chat underneath it.
            { opacity: 0, transform: travel },
        ];
    let animation;
    try {
        animation = motion.animate(keyframes, {
            duration,
            easing: open ? LEFT_TAB_OPEN_EASING : LEFT_TAB_CLOSE_EASING,
            fill: 'both',
        });
    } catch (error) {
        motion.style.removeProperty('will-change');
        motion.style.removeProperty('backdrop-filter');
        clearLeftTabDrawerState(drawer, open);
        throw error;
    }
    motion.style.willChange = 'transform, opacity';
    // Firefox fails to sync backdrop-filter with the clip window, and the
    // panel is fading during the slide; drop the blur and restore on cleanup.
    if (motion !== drawer) {
        motion.style.backdropFilter = 'none';
    }
    const current = { animation, open, motion };
    leftTabDrawerAnimations.set(drawer, current);

    let completed = false;
    let superseded = false;
    try {
        await animation.finished;
        completed = true;
    } catch {
    } finally {
        if (leftTabDrawerAnimations.get(drawer) === current) {
            leftTabDrawerAnimations.delete(drawer);
            motion.style.removeProperty('will-change');
            motion.style.removeProperty('backdrop-filter');
        } else {
            superseded = true;
        }
    }

    if (!completed && !superseded) {
        clearLeftTabDrawerState(drawer, open);
    }

    if (superseded || !completed) {
        return false;
    }

    clearLeftTabDrawerState(drawer, open);
    animation.cancel();
    return true;
}

/**
 * Closes top-navigation drawers with one coordinated Layout++ transition.
 * Used by both their toggle buttons and the app-wide outside-click handler.
 * @param {HTMLElement[]} drawers Open top-navigation drawer elements.
 * @param {number} duration Close duration in milliseconds.
 * @returns {Promise<void>}
 */
async function closeLeftTabDrawers(drawers, duration) {
    const topNavigationDrawers = drawers.filter(drawer => drawer.closest('#top-settings-holder'));
    if (!topNavigationDrawers.length) {
        return;
    }

    const affectsChatLayout = topNavigationDrawers.some(isSideMountedLeftTabDrawer);
    const layoutTransitionGeneration = affectsChatLayout
        ? beginLeftTabLayoutTransition(duration, LEFT_TAB_CLOSE_EASING)
        : null;
    try {
        await Promise.all(topNavigationDrawers.map(drawer => animateLeftTabDrawer(drawer, false, duration)));
    } finally {
        if (layoutTransitionGeneration !== null) {
            endLeftTabLayoutTransition(layoutTransitionGeneration);
        }
    }
}

/**
 * Event handler to open or close a navbar drawer when a navbar icon is clicked.
 * Handles click events on .drawer-toggle elements.
 * @returns {Promise<void>}
 */
export async function doNavbarIconClick() {
    const icon = $(this).find('.drawer-icon');
    const drawer = $(this).parent().find('.drawer-content');
    const targetDrawerID = $(this).parent().find('.drawer-content').attr('id');
    const isLeftTab = $(this).closest('#top-settings-holder').length > 0;
    const baseDuration = getAnimationDuration();
    if (isLeftTab) {
        // A repeated click means "finish the current state, then toggle".
        // This keeps the impatient path deliberately boring and prevents a
        // partially animated drawer from becoming the next animation's start.
        finishLeftTabLayoutTransition();
        for (const drawerElement of document.querySelectorAll('#top-settings-holder .drawer-content')) {
            finishLeftTabDrawerAnimation(drawerElement);
        }
    }

    const drawerWasOpenAlready = drawer.hasClass('openDrawer');

    if (!drawerWasOpenAlready) {
        const $openDrawers = $('.openDrawer:not(.pinnedOpen)');
        const $openIcons = $('.openIcon:not(.drawerPinnedOpen)');
        for (const iconEl of $openIcons) {
            $(iconEl).removeClass('openIcon').addClass('closedIcon');
        }

        if (isLeftTab) {
            const openDrawerElements = Array.from($openDrawers);
            const openingAffectsChatLayout = isSideMountedLeftTabDrawer(drawer[0]);
            const closingAffectsChatLayout = openDrawerElements.some(isSideMountedLeftTabDrawer);
            const affectsChatLayout = openingAffectsChatLayout || closingAffectsChatLayout;
            // If the incoming tab is an overlay (for example API Connections),
            // the outgoing side panel is solely responsible for the geometry
            // change, so the chat must use that panel's closing curve.
            const layoutEasing = openingAffectsChatLayout ? LEFT_TAB_OPEN_EASING : LEFT_TAB_CLOSE_EASING;
            const layoutTransitionGeneration = affectsChatLayout
                ? beginLeftTabLayoutTransition(baseDuration, layoutEasing)
                : null;
            const closingAnimations = openDrawerElements.map(element => element.closest('#top-settings-holder')
                ? animateLeftTabDrawer(element, false, baseDuration)
                : Promise.resolve($(element).removeClass('openDrawer').addClass('closedDrawer')));
            icon.removeClass('closedIcon').addClass('openIcon');
            let animationResults;
            try {
                animationResults = await Promise.all([...closingAnimations, animateLeftTabDrawer(drawer[0], true, baseDuration)]);
            } finally {
                if (layoutTransitionGeneration !== null) {
                    endLeftTabLayoutTransition(layoutTransitionGeneration);
                }
            }
            if (!animationResults.at(-1)) {
                return;
            }
        } else {
            for (const el of $openDrawers) {
                $(el).removeClass('openDrawer').addClass('closedDrawer');
            }
            if ($openDrawers.length && animation_duration) {
                await delay(animation_duration);
            }
            icon.removeClass('closedIcon').addClass('openIcon');
            drawer.removeClass('closedDrawer').addClass('openDrawer');
        }

        // A newer tab click may have closed this drawer while its opening animation ran.
        if (!drawer.hasClass('openDrawer')) {
            return;
        }

        if (targetDrawerID === 'right-nav-panel') {
            favsToHotswap();
        } else if (targetDrawerID === 'PersonaManagement' && personaConnectionsDirty) {
            personaConnectionsDirty = false;
            updatePersonaConnectionsAvatarList();
        }

        // Set the height of visible "autoSetHeight" textareas within the drawer to their scroll height
        if (!CSS.supports('field-sizing', 'content')) {
            const textareas = drawer[0]?.querySelectorAll('textarea.autoSetHeight') ?? [];
            for (const textarea of textareas) {
                if (/** @type {HTMLElement} */ (textarea).offsetParent === null) {
                    continue;
                }
                await resetScrollHeight($(textarea));
            }
        }
    } else if (drawerWasOpenAlready) {
        icon.removeClass('openIcon').addClass('closedIcon');
        if (isLeftTab) {
            const closeDuration = Math.round(baseDuration * 0.8);
            await closeLeftTabDrawers([drawer[0]], closeDuration);
        } else {
            drawer.removeClass('openDrawer').addClass('closedDrawer');
        }
    }
}

function addDebugFunctions() {
    const doBackfill = async () => {
        for (const message of chat) {
            // System messages are not counted
            if (message.is_system) {
                continue;
            }

            if (!message.extra) {
                message.extra = {};
            }

            const tokenCountText = (message?.extra?.reasoning || '') + message.mes;
            message.extra.token_count = await getTokenCountAsync(tokenCountText, 0);
        }

        await saveChatConditional();
        await reloadCurrentChat();
    };

    registerDebugFunction('forceOnboarding', 'Force onboarding', 'Forces the onboarding process to restart.', async () => {
        firstRun = true;
        await saveSettings();
        location.reload();
    });

    registerDebugFunction('backfillTokenCounts', 'Backfill token counters',
        `Recalculates token counts of all messages in the current chat to refresh the counters.
        Useful when you switch between models that have different tokenizers.
        This is a visual change only. Your chat will be reloaded.`, doBackfill);

    registerDebugFunction('generationTest', 'Send a generation request', 'Generates text using the currently selected API.', async () => {
        const text = prompt('Input text:', 'Hello');
        toastr.info('Working on it...');
        const message = await generateRaw({ prompt: text });
        alert(message);
    });
    registerDebugFunction('toggleEventTracing', 'Toggle event tracing', 'Useful to see what triggered a certain event.', () => {
        localStorage.setItem('eventTracing', localStorage.getItem('eventTracing') === 'true' ? 'false' : 'true');
        toastr.info('Event tracing is now ' + (localStorage.getItem('eventTracing') === 'true' ? 'enabled' : 'disabled'));
    });

    registerDebugFunction('toggleRegenerateWarning', 'Toggle Ctrl+Enter regeneration confirmation', 'Toggle the warning when regenerating a message with a Ctrl+Enter hotkey.', () => {
        accountStorage.setItem('RegenerateWithCtrlEnter', accountStorage.getItem('RegenerateWithCtrlEnter') === 'true' ? 'false' : 'true');
        toastr.info('Regenerate warning is now ' + (accountStorage.getItem('RegenerateWithCtrlEnter') === 'true' ? 'disabled' : 'enabled'));
    });

    registerDebugFunction('copySetup', 'Copy ST setup to clipboard [WIP]', 'Useful data when reporting bugs', async () => {
        const getContextContents = getContext();
        const getSettingsContents = settings;
        //console.log(getSettingsContents);
        const logMessage = `
\`\`\`
API: ${getSettingsContents.main_api}
API Type: ${getSettingsContents[getSettingsContents.main_api + '_settings'].type}
API server: ${getSettingsContents.api_server}
Model: ${getContextContents.onlineStatus}
Context Template: ${power_user.context.preset}
Instruct Template: ${power_user.instruct.preset}
API Settings: ${JSON.stringify(getSettingsContents[getSettingsContents.main_api + '_settings'], null, 2)}
\`\`\`
    `;

        //console.log(getSettingsContents)
        //console.log(logMessage);

        try {
            await copyText(logMessage);
            toastr.info('Your ST API setup data has been copied to the clipboard.');
        } catch (error) {
            toastr.error('Failed to copy ST Setup to clipboard:', error);
        }
    });
}

function initCharacterSearch() {
    const searchForm = $('#form_character_search_form');
    const searchInput = $('#character_search_bar');
    const searchButton = $('#rm_button_search');

    const storageKey = 'characterSearchFormVisible';

    searchInput.on('input', function () {
        const searchQuery = String($(this).val());
        entitiesFilter.setFilterData(FILTER_TYPES.SEARCH, searchQuery);
    });

    searchButton.on('click', function () {
        const newVisibility = !searchForm.is(':visible');
        searchForm.toggle(newVisibility);
        searchButton.toggleClass('active', newVisibility);
        accountStorage.setItem(storageKey, String(newVisibility));
        if (newVisibility) {
            searchInput.trigger('focus');
        }
    });

    eventSource.on(event_types.APP_READY, () => {
        const isVisible = accountStorage.getItem(storageKey) === 'true';
        searchForm.toggle(isVisible);
        searchButton.toggleClass('active', isVisible);
    });
}

/**
 * Binds direct input listeners to static slider controls and syncs their paired counter inputs.
 * @param {{ sliderId: string, counterId: string, format: (val: any) => any, setValue: (val: any) => void }[]} sliders
 */
export function bindSliders(sliders) {
    sliders.forEach(slider => {
        const $counter = $(slider.counterId);
        $(slider.sliderId).on('input', function () {
            const value = $(this).val();
            slider.setValue(value);
            $counter.val(slider.format(value));
            saveSettingsDebounced();
        });
    });
}

// MARK: DOM Handlers Start
jQuery(async function () {
    setupLayoutPlusPlusPanelResizing();
    setTimeout(function () {
        $('#groupControlsToggle').trigger('click');
        $('#groupCurrentMemberListToggle .inline-drawer-icon').trigger('click');
    }, 200);

    $(document).on('click', '.api_loading', () => cancelStatusCheck('Canceled because connecting was manually canceled'));

    //////////INPUT BAR FOCUS-KEEPING LOGIC/////////////
    let S_TAPreviouslyFocused = false;
    $('#send_textarea').on('focusin focus click', () => {
        S_TAPreviouslyFocused = true;
    });
    $('#send_but, #option_regenerate, #option_continue, #mes_continue, #mes_impersonate').on('click', () => {
        if (S_TAPreviouslyFocused) {
            $('#send_textarea').trigger('focus');
        }
    });
    const sendTextareaFocusValidIDs = new Set(['options_button', 'send_but', 'mes_impersonate', 'mes_continue', 'send_textarea', 'option_regenerate', 'option_continue']);
    $(document).on('click', event => {
        if (document.activeElement?.id !== 'send_textarea') {
            const targetId = event.target instanceof Element ? (event.target.id || event.target.closest('[id]')?.id) : undefined;
            if (!sendTextareaFocusValidIDs.has(targetId)) {
                S_TAPreviouslyFocused = false;
            }
        } else {
            S_TAPreviouslyFocused = true;
        }
    });

    /////////////////

    $('#swipes-checkbox').on('change', function () {
        swipes = !!$('#swipes-checkbox').prop('checked');
        if (swipes) {
            //console.log('toggle change calling showswipebtns');
            showSwipeButtons();
        } else {
            hideSwipeButtons();
        }
        saveSettingsDebounced();
    });

    ///// SWIPE BUTTON CLICKS ///////

    //limit swiping to only last message clicks
    chatElement.on('click', '.last_mes .swipe_right', async (e, data) => await swipe(e, SWIPE_DIRECTION.RIGHT, data));
    chatElement.on('click', '.last_mes .swipe_left', async (e, data) => await swipe(e, SWIPE_DIRECTION.LEFT, data));

    initCharacterSearch();

    $('#mes_impersonate').on('click', function () {
        $('#option_impersonate').trigger('click');
    });

    $('#mes_continue').on('click', function () {
        $('#option_continue').trigger('click');
    });

    const userInputGenerateMutex = new SimpleMutex(sendTextareaMessage);
    $('#send_but').on('click', async function () {
        await userInputGenerateMutex.update();
    });

    //menu buttons setup

    $('#rm_button_settings').on('click', function () {
        cancelActiveCharacterImageAnimation();
        selected_button = 'settings';
        selectRightMenuWithAnimation('rm_api_block');
    });
    $('#rm_button_characters').on('click', returnToCharacterMenuWithImageTransition);
    $('#rm_button_back').on('click', returnToCharacterMenuWithImageTransition);
    $('#rm_button_create').on('click', function () {
        cancelActiveCharacterImageAnimation();
        selected_button = 'create';
        select_rm_create();
    });
    $('#rm_button_selected_ch').on('click', function () {
        cancelActiveCharacterImageAnimation();
        if (selected_group) {
            select_group_chats(selected_group, false);
        } else {
            selected_button = 'character_edit';
            select_selected_character(this_chid);
        }
        const $searchBar = $('#character_search_bar');
        if ($searchBar.val()) {
            $searchBar.val('').trigger('input');
        }
    });

    $(document).on('click', '.character_select', async function () {
        const selectedFromCharacterMenu = $(this).closest('#rm_print_characters_block').length > 0;
        const id = Number($(this).attr('data-chid'));
        // Release any previous transition before touching this image. If the
        // previous destination is the newly clicked source, its cleanup must
        // not restore the source after this transition has hidden it.
        cancelActiveCharacterImageAnimation();
        const characterPanelLayoutTransition = selectedFromCharacterMenu
            ? beginCharacterPanelLayoutTransition()
            : null;
        const destinationUrl = characters[id]?.avatar && characters[id].avatar !== 'none'
            ? getThumbnailUrl('avatar', characters[id].avatar)
            : default_avatar;
        const getDestinationImage = () => {
            const image = document.getElementById('avatar_load_preview');
            return image instanceof HTMLImageElement && image.getAttribute('src') === destinationUrl ? image : null;
        };
        const imageTransition = selectedFromCharacterMenu
            ? createCharacterImageTransition(
                this,
                () => getCharacterImageRect(getDestinationImage()),
                getDestinationImage,
            )
            : null;
        const activeAnimation = imageTransition
            ? registerCharacterImageAnimation(imageTransition)
            : null;
        let selectionSucceeded = false;
        let imageAnimation;
        try {
            const selectionPromise = selectCharacterById(id, { showWorkspaceOwnerUi: selectedFromCharacterMenu });
            imageAnimation = imageTransition?.start();
            selectionSucceeded = await selectionPromise;
        } finally {
            try {
                if (imageTransition && activeCharacterImageAnimation === activeAnimation) {
                    try {
                        await imageTransition.finish(selectionSucceeded);
                    } finally {
                        clearCharacterImageAnimation(activeAnimation);
                    }
                } else {
                    imageTransition?.cancel();
                    await imageAnimation;
                }
            } finally {
                endLeftTabLayoutTransition(characterPanelLayoutTransition);
            }
        }
    });

    $(document).on('click', '.bogus_folder_select', function () {
        const tagId = $(this).attr('tagid');
        console.debug('Bogus folder clicked', tagId);
        chooseBogusFolder($(this), tagId);
    });

    const cssAutofit = CSS.supports('field-sizing', 'content');
    if (!cssAutofit) {
        /**
         * Sets the scroll height of the edit textarea to fit the content.
         * @param {HTMLTextAreaElement} e Textarea element to auto-fit
         */
        function autoFitEditTextArea(e) {
            const scrollTop = chatElement.scrollTop();
            e.style.height = '0px';
            const newHeight = e.scrollHeight + 4;
            e.style.height = `${newHeight}px`;
            chatElement.scrollTop(scrollTop);
        }
        const autoFitEditTextAreaDebounced = debounce(autoFitEditTextArea, debounce_timeout.short);
        document.addEventListener('input', e => {
            if (e.target instanceof HTMLTextAreaElement && e.target.classList.contains('edit_textarea')) {
                const scrollbarShown = e.target.clientWidth < e.target.offsetWidth && e.target.offsetHeight >= window.innerHeight * 0.75;
                const immediately = (e.target.scrollHeight > e.target.offsetHeight && !scrollbarShown) || e.target.value === '';
                immediately ? autoFitEditTextArea(e.target) : autoFitEditTextAreaDebounced(e.target);
            }
        });
    }

    const chatElementScroll = document.getElementById('chat');

    const chatScrollHandler = function () {
        if (power_user.waifuMode) {
            scrollLock = true;
            return;
        }

        const scrollIsAtBottom = Math.abs(chatElementScroll.scrollHeight - chatElementScroll.clientHeight - chatElementScroll.scrollTop) < 5;

        // Resume autoscroll if the user scrolls to the bottom
        if (scrollLock && scrollIsAtBottom) {
            scrollLock = false;
        }

        // Cancel autoscroll if the user scrolls up
        if (!scrollLock && !scrollIsAtBottom) {
            scrollLock = true;
        }

    };
    chatElementScroll.addEventListener('scroll', chatScrollHandler, { passive: true });

    chatElement.on('click', '.mes', function () {
        //when a 'delete message' parent div is clicked
        // and we are in delete mode and del_checkbox is visible
        if (!is_delete_mode || !$(this).children('.del_checkbox').is(':visible')) {
            return;
        }
        $('.mes').children('.del_checkbox').each(function () {
            $(this).prop('checked', false);
            $(this).parent().removeClass('selected');
        });
        $(this).addClass('selected'); //sets the bg of the mes selected for deletion
        var i = Number($(this).attr('mesid')); //checks the message ID in the chat
        i = getMessageDeletionStartId(i, deleteToolCallsInDeleteMode);
        this_del_mes = i;
        //as long as the current message ID is less than the total chat length
        while (i < chat.length) {
            //sets the bg of the all msgs BELOW the selected .mes
            $(`.mes[mesid="${i}"]`).addClass('selected');
            $(`.mes[mesid="${i}"]`).children('.del_checkbox').prop('checked', true);
            i++;
        }
    });

    /**
     * Handles the deletion of a chat file, including group chats.
     *
     * @param {string} chatFile - The name of the chat file to delete.
     * @param {object} group - The group object if the chat is part of a group.
     * @param {boolean} [fromSlashCommand=false] - Whether the deletion was triggered from a slash command.
     * @returns {Promise<void>}
     */
    async function handleDeleteChat(chatFile, group, fromSlashCommand = false) {
        // Close past chat popup.
        $('#select_chat_cross').trigger('click');

        const loaderHandle = loader.show({
            slug: 'chat-delete',
            title: t`Delete Chat`,
            message: t`Deleting chat…`,
            toastMode: loader.ToastMode.STATIC,
        });

        try {
            if (group) {
                await deleteGroupChat(group, chatFile);
            } else {
                await delChat(`${chatFile}.jsonl`);
            }
        } catch (error) {
            loaderHandle.hide();
            throw error;
        }

        if (fromSlashCommand) {  // When called from `/delchat` command, don't re-open the history view.
            $('#options').hide();  // Hide option popup menu.
            await loaderHandle.hide();
        } else {  // Open the history view again after 2 seconds (delay to avoid edge cases for deleting last chat).
            setTimeout(async function () {
                $('#option_select_chat').trigger('click');
                $('#options').hide();  // Hide option popup menu.
                await loaderHandle.hide();
            }, 2000);
        }
    }

    $(document).on('click', '.PastChat_cross', async function (e, { fromSlashCommand = false } = {}) {
        e.stopPropagation();
        const deleteFileName = $(this).attr('file_name');
        console.debug('detected cross click for' + deleteFileName);

        // Skip confirmation if called from a slash command.
        if (fromSlashCommand) {
            await handleDeleteChat(deleteFileName, selected_group, true);
            return;
        }

        const result = await callGenericPopup('<h3>' + t`Delete the Chat File?` + '</h3>', POPUP_TYPE.CONFIRM);
        if (result === POPUP_RESULT.AFFIRMATIVE) {
            await handleDeleteChat(deleteFileName, selected_group, false);
        }
    });

    $('#advanced_div').on('click', function () {
        if (!is_advanced_char_open) {
            is_advanced_char_open = true;
            $('#character_popup').css({ 'display': 'flex', 'opacity': 0.0 }).addClass('open');
            $('#character_popup').transition({
                opacity: 1.0,
                duration: animation_duration,
                easing: animation_easing,
            });
        } else {
            is_advanced_char_open = false;
            $('#character_popup').css('display', 'none').removeClass('open');
        }
    });

    $('#character_cross').on('click', function () {
        is_advanced_char_open = false;
        $('#character_popup').transition({
            opacity: 0,
            duration: animation_duration,
            easing: animation_easing,
        });
        setTimeout(function () { $('#character_popup').css('display', 'none'); }, animation_duration);
    });

    $('#character_popup_ok').on('click', function () {
        is_advanced_char_open = false;
        $('#character_popup').css('display', 'none');
    });

    $('#dialogue_popup_ok').on('click', async function (_e) {
        dialogueCloseStop = false;
        $('#shadow_popup').transition({
            opacity: 0,
            duration: animation_duration,
            easing: animation_easing,
        });
        setTimeout(function () {
            if (dialogueCloseStop) return;
            $('#shadow_popup').css('display', 'none');
            $('#dialogue_popup').removeClass('large_dialogue_popup');
            $('#dialogue_popup').removeClass('wide_dialogue_popup');
        }, animation_duration);

        if (dialogueResolve) {
            if (popup_type == 'input') {
                dialogueResolve($('#dialogue_popup_input').val());
                $('#dialogue_popup_input').val('');
            } else {
                dialogueResolve(true);
            }

            dialogueResolve = null;
        }
    });

    $('#dialogue_popup_cancel').on('click', function (e) {
        dialogueCloseStop = false;
        $('#shadow_popup').transition({
            opacity: 0,
            duration: animation_duration,
            easing: animation_easing,
        });
        setTimeout(function () {
            if (dialogueCloseStop) return;
            $('#shadow_popup').css('display', 'none');
            $('#dialogue_popup').removeClass('large_dialogue_popup');
        }, animation_duration);

        popup_type = '';

        if (dialogueResolve) {
            dialogueResolve(false);
            dialogueResolve = null;
        }
    });

    $('#add_avatar_button').on('change', function () {
        const inputElement = /** @type {HTMLInputElement} */ (this);
        read_avatar_load(inputElement);
    });

    $('#form_create').on('submit', (e) => createOrEditCharacter(e.originalEvent));

    $('#delete_button').on('click', async function () {
        if (this_chid === undefined || !characters[this_chid]) {
            toastr.warning('No character selected.');
            return;
        }

        let deleteChats = false;

        const confirm = await Popup.show.confirm(t`Delete the character?`, await renderTemplateAsync('deleteConfirm'), {
            onClose: () => { deleteChats = !!$('#del_char_checkbox').prop('checked'); },
        });
        if (!confirm) {
            return;
        }

        await deleteCharacter(characters[this_chid].avatar, { deleteChats: deleteChats });
    });

    //////// OPTIMIZED ALL CHAR CREATION/EDITING TEXTAREA LISTENERS ///////////////

    $('#character_name_pole').on('input', function () {
        if (menu_type == 'create') {
            create_save.name = String($('#character_name_pole').val());
        }
    });

    const elementsToUpdate = {
        '#description_textarea': function () { create_save.description = String($('#description_textarea').val()); },
        '#creator_notes_textarea': function () { create_save.creator_notes = String($('#creator_notes_textarea').val()); },
        '#character_version_textarea': function () { create_save.character_version = String($('#character_version_textarea').val()); },
        '#system_prompt_textarea': function () { create_save.system_prompt = String($('#system_prompt_textarea').val()); },
        '#post_history_instructions_textarea': function () { create_save.post_history_instructions = String($('#post_history_instructions_textarea').val()); },
        '#creator_textarea': function () { create_save.creator = String($('#creator_textarea').val()); },
        '#tags_textarea': function () { create_save.tags = String($('#tags_textarea').val()); },
        '#personality_textarea': function () { create_save.personality = String($('#personality_textarea').val()); },
        '#scenario_pole': function () { create_save.scenario = String($('#scenario_pole').val()); },
        '#mes_example_textarea': function () { create_save.mes_example = String($('#mes_example_textarea').val()); },
        '#firstmessage_textarea': function () { create_save.first_message = String($('#firstmessage_textarea').val()); },
        '#talkativeness_slider': function () { create_save.talkativeness = Number($('#talkativeness_slider').val()); },
        '#depth_prompt_prompt': function () { create_save.depth_prompt_prompt = String($('#depth_prompt_prompt').val()); },
        '#depth_prompt_depth': function () { create_save.depth_prompt_depth = Number($('#depth_prompt_depth').val()); },
        '#depth_prompt_role': function () { create_save.depth_prompt_role = String($('#depth_prompt_role').val()); },
    };

    Object.keys(elementsToUpdate).forEach(function (id) {
        $(id).on('input', function () {
            if (menu_type == 'create') {
                elementsToUpdate[id]();
            } else {
                saveCharacterDebounced();
            }
        });
    });

    const updateCreatorNotesPreviewDebounced = debounce(function () {
        const notes = String($('#creator_notes_textarea').val());
        const avatar = menu_type === 'create' ? '' : characters[this_chid]?.avatar;
        $('#creator_notes_spoiler').html(formatCreatorNotes(notes, avatar));
    }, debounce_timeout.short);

    $('#creator_notes_textarea').on('input', function () {
        updateCreatorNotesPreviewDebounced();
    });

    $('#favorite_button').on('click', function () {
        updateFavButtonState(!fav_ch_checked);
        if (menu_type != 'create') {
            saveCharacterDebounced();
        }
    });

    /* $("#renameCharButton").on('click', renameCharacter); */

    $(document).on('click', '.renameChatButton', async function (e) {
        e.stopPropagation();
        const oldFileName = $(this).closest('.select_chat_block_wrapper').find('.select_chat_block_filename').text();

        const popupText = await renderTemplateAsync('chatRename');
        const newName = await callGenericPopup(popupText, POPUP_TYPE.INPUT, oldFileName);

        if (!newName || typeof newName !== 'string' || newName == oldFileName) {
            console.log('no new name found, aborting');
            return;
        }

        await renameChat(oldFileName, newName);

        await delay(250);
        $('#option_select_chat').trigger('click');
        $('#options').hide();
    });

    $(document).on('click', '.exportChatButton, .exportRawChatButton', async function (e) {
        e.stopPropagation();
        const format = $(this).data('format') || 'txt';
        await saveChatConditional();
        const filename = $(this).closest('.select_chat_block_wrapper').find('.select_chat_block_filename').text();
        console.log(`exporting ${filename} in ${format} format`);

        const body = {
            is_group: !!selected_group,
            avatar_url: characters[this_chid]?.avatar,
            file: `${filename}.jsonl`,
            exportfilename: `${filename}.${format}`,
            format: format,
        };
        console.log(body);
        try {
            const response = await fetch('/api/chats/export', {
                method: 'POST',
                body: JSON.stringify(body),
                headers: getRequestHeaders(),
            });
            const data = await response.json();
            if (!response.ok) {
                // display error message
                console.log(data.message);
                await delay(250);
                toastr.error(`Error: ${data.message}`);
                return;
            } else {
                const mimeType = format == 'txt' ? 'text/plain' : 'application/octet-stream';
                // success, handle response data
                console.log(data);
                await delay(250);
                toastr.success(data.message);
                download(data.result, body.exportfilename, mimeType);
            }
        } catch (error) {
            // display error message
            console.log(`An error has occurred: ${error.message}`);
            await delay(250);
            toastr.error(`Error: ${error.message}`);
        }
    });


    const button = $('#options_button');
    const menu = $('#options');
    let isOptionsMenuVisible = false;

    function showMenu() {
        showBookmarksButtons();
        menu.fadeIn(animation_duration);
        optionsPopper.update();
        isOptionsMenuVisible = true;
    }

    function hideMenu() {
        menu.fadeOut(animation_duration);
        optionsPopper.update();
        isOptionsMenuVisible = false;
    }

    function isMouseOverButtonOrMenu() {
        return menu.is(':hover, :focus-within') || button.is(':hover, :focus');
    }

    button.on('click', function () {
        if (isOptionsMenuVisible) {
            hideMenu();
        } else {
            showMenu();
        }
    });
    $(document).on('click', function () {
        if (!isOptionsMenuVisible) return;
        if (!isMouseOverButtonOrMenu()) { hideMenu(); }
    });

    /* $('#set_chat_character_settings').on('click', setScenarioOverride); */

    ///////////// OPTIMIZED LISTENERS FOR LEFT SIDE OPTIONS POPUP MENU //////////////////////
    $('#options [id]').on('click', async function (event, customData) {
        const fromSlashCommand = customData?.fromSlashCommand || false;
        const deleteToolCalls = customData?.deleteToolCalls ?? true;
        var id = $(this).attr('id');

        // Check whether a custom prompt was provided via custom data (for example through a slash command)
        const additionalPrompt = customData?.additionalPrompt?.trim() || undefined;
        const buildOrFillAdditionalArgs = (args = {}) => ({
            ...args,
            ...(additionalPrompt !== undefined && { quiet_prompt: additionalPrompt, quietToLoud: true }),
        });

        if (id == 'option_select_chat') {
            if (this_chid === undefined && !is_send_press && !selected_group) {
                await openPermanentAssistantCard();
            }
            if ((selected_group && !is_group_generating) || (this_chid !== undefined && !is_send_press) || fromSlashCommand) {
                await displayPastChats();
                //this is just to avoid the shadow for past chat view when using /delchat
                //however, the dialog popup still gets one..
                if (!fromSlashCommand) {
                    console.log('displaying shadow');
                    $('#shadow_select_chat_popup').css('display', 'block');
                    $('#shadow_select_chat_popup').css('opacity', 0.0);
                    $('#shadow_select_chat_popup').transition({
                        opacity: 1.0,
                        duration: animation_duration,
                        easing: animation_easing,
                    });
                }
            }
        } else if (id == 'option_start_new_chat') {
            if ((selected_group || this_chid !== undefined) && !is_send_press) {
                let deleteCurrentChat = false;
                const result = await Popup.show.confirm(t`Start new chat?`, await renderTemplateAsync('newChatConfirm'), {
                    onClose: () => { deleteCurrentChat = !!$('#del_chat_checkbox').prop('checked'); },
                });
                if (!result) {
                    return;
                }

                await doNewChat({ deleteCurrentChat: deleteCurrentChat });
            }
            if (!selected_group && this_chid === undefined && !is_send_press) {
                const alreadyInTempChat = this_chid === undefined && name2 === neutralCharacterName;
                await newAssistantChat({ temporary: alreadyInTempChat });
            }
        } else if (id == 'option_regenerate') {
            //Attempting to regenerate a user message will instead generate a new message.
            if (chat.length && chat.length - 1 === this_edit_mes_id && chat[this_edit_mes_id]?.is_user == false) {
                toastr.warning(t`Finish the edit before starting a generation.`, t`You cannot regenerate the message you are editing.`);
                return;
            }
            if (is_send_press == false) {
                if (selected_group) {
                    regenerateGroup();
                } else {
                    is_send_press = true;
                    Generate('regenerate', buildOrFillAdditionalArgs());
                }
            }
        } else if (id == 'option_impersonate') {
            if (is_send_press == false || fromSlashCommand) {
                is_send_press = true;
                Generate('impersonate', buildOrFillAdditionalArgs());
            }
        } else if (id == 'option_continue') {
            if (swipeState == SWIPE_STATE.EDITING) {
                toastr.warning(t`Confirm the edit to start a generation.`, t`You cannot send a message during a swipe-edit.`);
                return;
            }
            if (chat.length && chat.length - 1 === this_edit_mes_id) {
                toastr.warning(t`Finish the edit before starting a generation.`, t`You cannot continue the message you are editing.`);
                return;
            }

            if (is_send_press == false || fromSlashCommand) {
                is_send_press = true;
                Generate('continue', buildOrFillAdditionalArgs());
            }
        } else if (id == 'option_delete_mes') {
            setTimeout(() => openMessageDelete(fromSlashCommand, deleteToolCalls), animation_duration);
        } else if (id == 'option_close_chat') {
            await closeCurrentChat();
        } else if (id == 'option_upload') {
            $('#sandbox_upload_input').trigger('click');
        } else if (id === 'option_settings') {
            //var checkBox = document.getElementById("waifuMode");
            var topBar = document.getElementById('top-bar');
            var topSettingsHolder = document.getElementById('top-settings-holder');
            var divchat = document.getElementById('chat');

            //if (checkBox.checked) {
            if (topBar.style.display === 'none') {
                topBar.style.display = ''; // or "inline-block" if that's the original display value
                topSettingsHolder.style.display = ''; // or "inline-block" if that's the original display value

                divchat.style.borderRadius = '';
                divchat.style.backgroundColor = '';
            } else {
                divchat.style.borderRadius = '10px'; // Adjust the value to control the roundness of the corners
                divchat.style.backgroundColor = ''; // Set the background color to your preference

                topBar.style.display = 'none';
                topSettingsHolder.style.display = 'none';
            }
            //}
        }
        hideMenu();
    });

    $('#newChatFromManageScreenButton').on('click', async function () {
        await doNewChat({ deleteCurrentChat: false });
        $('#select_chat_cross').trigger('click');
    });

    //////////////////////////////////////////////////////////////////////////////////////////////

    //functionality for the cancel delete messages button, reverts to normal display of input form
    $('#dialogue_del_mes_cancel').on('click', function () {
        $('#dialogue_del_mes').css('display', 'none');
        $('#send_form').css('display', css_send_form_display);
        $('.del_checkbox').each(function () {
            $(this).css('display', 'none');
            $(this).parent().children('.for_checkbox').css('display', 'block');
            $(this).parent().removeClass('selected');
            $(this).prop('checked', false);
        });
        showSwipeButtons();
        this_del_mes = -1;
        is_delete_mode = false;
    });

    //confirms message deletion with the "ok" button
    $('#dialogue_del_mes_ok').on('click', async function () {
        $('#dialogue_del_mes').css('display', 'none');
        $('#send_form').css('display', css_send_form_display);
        $('.del_checkbox').each(function () {
            $(this).css('display', 'none');
            $(this).parent().children('.for_checkbox').css('display', 'block');
            $(this).parent().removeClass('selected');
            $(this).prop('checked', false);
        });

        if (this_del_mes >= 0) {
            for (let i = (chat.length - 1); i >= this_del_mes; i--) {
                deleteItemizedPromptForMessage(i);
            }
            chatElement.find(`.mes[mesid="${this_del_mes}"]`).nextAll('div').remove();
            chatElement.find(`.mes[mesid="${this_del_mes}"]`).remove();
            chat.length = this_del_mes;
            chat_metadata.tainted = true;
            saveChatDebounced();
            chatElement.scrollTop(chatElement[0].scrollHeight);
            await eventSource.emit(event_types.MESSAGE_DELETED, chat.length);
            chatElement.find('.mes').removeClass('last_mes');
            chatElement.find('.mes').last().addClass('last_mes');
        } else {
            console.log('this_del_mes is not >= 0, not deleting');
        }

        showSwipeButtons();
        this_del_mes = -1;
        is_delete_mode = false;
    });

    $('#main_api').on('change', async function () {
        cancelStatusCheck('Canceled because main api changed');
        changeMainAPI();
        saveSettingsDebounced();
        await eventSource.emit(event_types.MAIN_API_CHANGED, { apiId: main_api });
    });

    ////////////////// OPTIMIZED RANGE SLIDER LISTENERS////////////////

    var sliderLocked = true;
    var sliderTimer;

    $('input[type=\'range\']').on('touchstart', function () {
        // Unlock the slider after 300ms
        setTimeout(function () {
            sliderLocked = false;
            $(this).css('background-color', 'var(--SmartThemeQuoteColor)');
        }.bind(this), 300);
    });

    $('input[type=\'range\']').on('touchend', function () {
        clearTimeout(sliderTimer);
        $(this).css('background-color', '');
        sliderLocked = true;
    });

    $('input[type=\'range\']').on('touchmove', function (event) {
        if (sliderLocked) {
            event.preventDefault();
        }
    });

    const sliders = [
        {
            sliderId: '#amount_gen',
            counterId: '#amount_gen_counter',
            format: (val) => `${val}`,
            setValue: (val) => { amount_gen = Number(val); },
        },
        {
            sliderId: '#max_context',
            counterId: '#max_context_counter',
            format: (val) => `${val}`,
            setValue: (val) => { max_context = Number(val); },
        },
    ];

    bindSliders(sliders);

    //////////////////////////////////////////////////////////////

    $('#select_chat_cross').on('click', function () {
        $('#shadow_select_chat_popup').transition({
            opacity: 0,
            duration: animation_duration,
            easing: animation_easing,
        });
        setTimeout(function () { $('#shadow_select_chat_popup').css('display', 'none'); }, animation_duration);
    });

    $(document).on('pointerup', '.mes_copy', async function () {
        if (this_chid !== undefined || selected_group || name2 === neutralCharacterName) {
            try {
                const messageId = $(this).closest('.mes').attr('mesid');
                const text = chat[messageId].mes;
                await copyText(text);
                toastr.info('Copied!', '', { timeOut: 2000 });
            } catch (err) {
                console.error('Failed to copy: ', err);
            }
        }
    });

    //********************
    //***Message Editor***
    chatElement.on('click', '.mes_edit', async function () {
        if (is_delete_mode) {
            return;
        }
        if (this_chid !== undefined || selected_group || name2 === neutralCharacterName) {
            // Previously system messages we're allowed to be edited
            /*const message = $(this).closest(".mes");

            if (message.data("isSystem")) {
                return;
            }*/

            if (this_edit_mes_id >= 0) {
                let mes_edited = chatElement.find(`[mesid="${this_edit_mes_id}"]`).find('.mes_edit_done');
                if (Number(edit_mes_id) == chat.length - 1) { //if the generating swipe (...)
                    let run_edit = true;
                    if (chat[edit_mes_id].swipe_id !== undefined) {
                        if (chat[edit_mes_id].swipes.length === chat[edit_mes_id].swipe_id) {
                            run_edit = false;
                        }
                    }
                    if (run_edit) {
                        hideSwipeButtons();
                    }
                }
                await messageEditDone(mes_edited);
            }
            var edit_mes_id = Number($(this).closest('.mes').attr('mesid'));

            await messageEdit(edit_mes_id);
        }
    });

    chatElement.on('input', '#curEditTextarea', function () {
        if (power_user.auto_save_msg_edits === true) {
            messageEditAuto($(this));
        }
    });

    let hasExpandedExtraMesButtons = false;

    chatElement.on('click', '.extraMesButtonsHint', function (e) {
        const $hint = $(e.target);
        const $buttons = $hint.siblings('.extraMesButtons');
        hasExpandedExtraMesButtons = true;

        $hint.transition({
            opacity: 0,
            duration: animation_duration,
            easing: animation_easing,
            complete: function () {
                $hint.hide();
                $buttons
                    .addClass('visible')
                    .css({
                        opacity: 0,
                        display: 'flex',
                    })
                    .transition({
                        opacity: 1,
                        duration: animation_duration,
                        easing: animation_easing,
                    });
            },
        });
    });

    $(document).on('click', function (e) {
        // Expanded options don't need to be closed
        if (power_user.expand_message_actions || !hasExpandedExtraMesButtons) {
            return;
        }

        // Check if the click was outside the relevant elements
        if (!$(e.target).closest('.extraMesButtons, .extraMesButtonsHint').length) {
            const $visibleButtons = chatElement.find('.extraMesButtons.visible');

            if (!$visibleButtons.length) {
                hasExpandedExtraMesButtons = false;
                return;
            }

            hasExpandedExtraMesButtons = false;
            const $hiddenHints = chatElement.find('.extraMesButtonsHint:hidden');

            // Transition out the .extraMesButtons first
            $visibleButtons.transition({
                opacity: 0,
                duration: animation_duration,
                easing: animation_easing,
                complete: function () {
                    // Hide the .extraMesButtons after the transition
                    $(this)
                        .hide()
                        .removeClass('visible');

                    // Transition the .extraMesButtonsHint back in
                    $hiddenHints
                        .show()
                        .transition({
                            opacity: 0.3,
                            duration: animation_duration,
                            easing: animation_easing,
                            complete: function () {
                                $(this).css('opacity', '');
                            },
                        });
                },
            });
        }
    });

    chatElement.on('click', '.mes_edit_cancel', async function () {
        await messageEditCancel.call(this, this_edit_mes_id);
    });

    chatElement.on('click', '.mes_edit_up', async function () {
        if (this_edit_mes_id <= 0) {
            return;
        }
        const targetId = Number(this_edit_mes_id) - 1;
        await messageEditMove(this_edit_mes_id, targetId);
    });

    chatElement.on('click', '.mes_edit_down', async function () {
        if (this_edit_mes_id >= chat.length - 1) {
            return;
        }

        const targetId = Number(this_edit_mes_id) + 1;
        await messageEditMove(this_edit_mes_id, targetId);
    });

    chatElement.on('click', '.mes_edit_copy', async function () {
        const confirmation = await callGenericPopup(t`Create a copy of this message?`, POPUP_TYPE.CONFIRM);
        if (!confirmation) {
            return;
        }

        hideSwipeButtons();
        const oldScroll = chatElement[0].scrollTop;
        const clone = structuredClone(chat[this_edit_mes_id]);
        clone.send_date = Date.now();
        const this_edit_mes_element = $(this).closest('.mes');
        clone.mes = this_edit_mes_element.find('.edit_textarea').val().toString();

        if (power_user.trim_spaces) {
            clone.mes = clone.mes.trim();
        }

        chat.splice(Number(this_edit_mes_id) + 1, 0, clone);
        const newMessageElement = updateMessageElement(clone);
        this_edit_mes_element.after(newMessageElement);

        updateViewMessageIds();
        saveChatDebounced();
        chatElement[0].scrollTop = oldScroll;
        showSwipeButtons();
    });

    chatElement.on('click', '.mes_edit_delete', async function (event, customData) {
        const fromSlashCommand = customData?.fromSlashCommand || false;
        const message = chat[this_edit_mes_id];
        const selectedSwipe = message.swipe_id ?? undefined;
        const swipesArray = Array.isArray(message.swipes) ? message.swipes : [];
        const canDeleteSwipe = power_user.confirm_message_delete && !fromSlashCommand && !message.is_user && swipesArray.length > 1 && this_edit_mes_id === chat.length - 1 && selectedSwipe !== undefined;
        await deleteMessage(Number(this_edit_mes_id), canDeleteSwipe ? selectedSwipe : undefined, power_user.confirm_message_delete && fromSlashCommand !== true);
    });

    chatElement.on('click', '.mes_edit_done', async function () {
        await messageEditDone($(this));
    });

    //Select chat

    //**************************CHARACTER IMPORT EXPORT*************************//
    $('#character_import_button').on('click', function () {
        $('#character_import_file').trigger('click');
    });

    $('#character_import_file').on('change', async function (e) {
        $('#rm_info_avatar').html('');

        if (!(e.target instanceof HTMLInputElement)) {
            return;
        }

        if (!e.target.files.length) {
            return;
        }

        const avatarFileNames = [];
        for (const file of e.target.files) {
            const avatarFileName = await importCharacter(file);
            if (avatarFileName !== undefined) {
                avatarFileNames.push(avatarFileName);
            }
        }

        if (avatarFileNames.length > 0) {
            await importCharactersTags(avatarFileNames);
            selectImportedChar(avatarFileNames[avatarFileNames.length - 1]);
        }

        // Clear the file input value to allow re-uploading the same file
        e.target.value = '';
    });

    $('#export_button').on('click', function () {
        isExportPopupOpen = !isExportPopupOpen;
        $('#export_format_popup').toggle(isExportPopupOpen);
        exportPopper.update();
    });

    $(document).on('click', '.export_format', async function () {
        const format = $(this).data('format');

        if (!format) {
            return;
        }

        $('#export_format_popup').hide();
        isExportPopupOpen = false;
        exportPopper.update();

        // Save before exporting
        await createOrEditCharacter();
        const body = { format, avatar_url: characters[this_chid].avatar };

        const response = await fetch('/api/characters/export', {
            method: 'POST',
            headers: getRequestHeaders(),
            body: JSON.stringify(body),
        });

        if (response.ok) {
            const filename = characters[this_chid].avatar.replace('.png', `.${format}`);
            const blob = await response.blob();
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.setAttribute('download', filename);
            document.body.appendChild(a);
            a.click();
            URL.revokeObjectURL(a.href);
            document.body.removeChild(a);
        }
    });
    //**************************CHAT IMPORT EXPORT*************************//
    $('#chat_import_button').on('click', function () {
        $('#chat_import_file').trigger('click');
    });

    $('#chat_import_file').on('change', async function (e) {
        const targetElement = e.target;
        const formElement = document.getElementById('form_import_chat');
        if (!(targetElement instanceof HTMLInputElement) || !(formElement instanceof HTMLFormElement)) {
            return;
        }

        const importedFileNames = [];

        for (const file of targetElement.files) {
            const ext = file.name.match(/\.(\w+)$/);
            const format = ext?.[1]?.toLowerCase();

            if (!['json', 'jsonl'].includes(format)) {
                toastr.warning(t`Only JSON and JSONL files are supported for chat imports.`);
                continue;
            }

            if (selected_group && format === 'json') {
                toastr.warning(t`Only SillyTavern's own format is supported for group chat imports. Sorry!`);
                continue;
            }

            const formData = new FormData(formElement);
            formData.set('file_type', format);
            formData.set('avatar', file);
            formData.set('user_name', name1);

            const importFn = selected_group ? importGroupChat : importCharacterChat;
            const result = await importFn(formData, { refresh: false });
            importedFileNames.push(...result);
        }

        if (importedFileNames.length > 0) {
            toastr.success(t`Successfully imported ${importedFileNames.length} chat(s).`);
        }

        await displayPastChats(importedFileNames);

        targetElement.value = '';
    });

    $('#rm_button_group_chats').on('click', function () {
        selected_button = 'group_chats';
        select_group_chats(null, false);
    });

    $('#rm_button_back_from_group').on('click', function () {
        selected_button = 'characters';
        select_rm_characters();
    });

    $('#dupe_button').on('click', async function () {
        await duplicateCharacter();
    });

    chatElement.on('click', '.mes_stop', function () {
        stopGeneration();
    });

    const $formSheld = $('#form_sheld');
    $formSheld.on('click', '.stscript_continue', function () {
        pauseScriptExecution();
    });

    $formSheld.on('click', '.stscript_pause', function () {
        pauseScriptExecution();
    });

    $formSheld.on('click', '.stscript_stop', function () {
        stopScriptExecution();
    });

    $(document).on('click', '.drawer-opener', doDrawerOpenClick);

    $('.drawer-toggle').on('click', doNavbarIconClick);

    $('html').on('touchstart mousedown', async function (e) {
        const clickTarget = $(e.target);

        if (isExportPopupOpen
            && clickTarget.closest('#export_button').length == 0
            && clickTarget.closest('#export_format_popup').length == 0) {
            $('#export_format_popup').hide();
            isExportPopupOpen = false;
            exportPopper.update();
        }

        const forbiddenTargets = [
            '#character_cross',
            '#avatar-and-name-block',
            '#shadow_popup',
            '.popup',
            '#world_popup',
            '.ui-widget',
            '.text_pole',
            '#toast-container',
            '.select2-results',
        ];

        for (const id of forbiddenTargets) {
            if (clickTarget.closest(id).length > 0) {
                return;
            }
        }

        // This autocloses open drawers that are not pinned if a click happens inside the app which does not target them.
        const targetParentHasOpenDrawer = clickTarget.parents('.openDrawer').length;
        if (!clickTarget.hasClass('drawer-icon') && !clickTarget.hasClass('openDrawer')) {
            const $openDrawers = $('.openDrawer:not(.left-tab-closing)').not('.pinnedOpen');
            if ($openDrawers.length && targetParentHasOpenDrawer === 0) {
                $('.openIcon').not('.drawerPinnedOpen').removeClass('openIcon').addClass('closedIcon');
                const openDrawerElements = Array.from($openDrawers);
                const topNavigationDrawers = openDrawerElements.filter(drawer => drawer.closest('#top-settings-holder'));
                const otherDrawers = openDrawerElements.filter(drawer => !drawer.closest('#top-settings-holder'));
                for (const drawer of otherDrawers) {
                    drawer.classList.remove('openDrawer');
                    drawer.classList.add('closedDrawer');
                }
                const closeDuration = Math.round(getAnimationDuration() * 0.8);
                await closeLeftTabDrawers(topNavigationDrawers, closeDuration);
            }
        }
    });

    $(document).on('click', '.inline-drawer-toggle', async function (e) {
        if ($(e.target).hasClass('text_pole')) {
            return;
        }
        const drawer = $(this).closest('.inline-drawer');
        const icon = drawer.find('>.inline-drawer-header .inline-drawer-icon');
        const drawerContent = drawer.find('>.inline-drawer-content');
        icon.toggleClass('down up');
        icon.toggleClass('fa-circle-chevron-down fa-circle-chevron-up');
        drawer.trigger('inline-drawer-toggle');
        drawerContent.stop().slideToggle({
            complete: () => {
                $(this).css('height', '');
            },
        });

        // Set the height of "autoSetHeight" textareas within the inline-drawer to their scroll height
        if (!CSS.supports('field-sizing', 'content')) {
            const textareas = drawerContent.find('textarea.autoSetHeight');
            for (const textarea of textareas) {
                await resetScrollHeight($(textarea));
            }
        }
    });

    $(document).on('click', '.inline-drawer-maximize', function () {
        const icon = $(this).find('.inline-drawer-icon, .floating_panel_maximize');
        icon.toggleClass('fa-window-maximize fa-window-restore');
        const drawerContent = $(this).closest('.drawer-content');
        drawerContent.toggleClass('maximized');
        const drawerId = drawerContent.attr('id');
        resetMovableStyles(drawerId);
    });

    chatElement.on('click', '.mes .avatar', function () {
        const messageElement = $(this).closest('.mes');
        const thumbURL = $(this).children('img').attr('src');
        const charsPath = '/characters/';
        const targetAvatarImg = thumbURL.substring(thumbURL.lastIndexOf('=') + 1);
        const charname = targetAvatarImg.replace('.png', '');
        const isValidCharacter = characters.some(x => x.avatar === decodeURIComponent(targetAvatarImg));

        // Remove existing zoomed avatars for characters that are not the clicked character when moving UI is not enabled
        if (!power_user.movingUI) {
            $('.zoomed_avatar').each(function () {
                const currentForChar = $(this).attr('forChar');
                if (currentForChar !== charname && typeof currentForChar !== 'undefined') {
                    console.debug(`Removing zoomed avatar for character: ${currentForChar}`);
                    $(this).remove();
                }
            });
        }

        const avatarSrc = (isDataURL(thumbURL) || /^\/?img\/(?:.+)/.test(thumbURL)) ? thumbURL : charsPath + targetAvatarImg;
        if ($(`.zoomed_avatar[forChar="${charname}"]`).length) {
            console.debug('removing container as it already existed');
            $(`.zoomed_avatar[forChar="${charname}"]`).fadeOut(animation_duration, () => {
                $(`.zoomed_avatar[forChar="${charname}"]`).remove();
            });
        } else {
            console.debug('making new container from template');
            const template = $('#zoomed_avatar_template').html();
            const newElement = $(template);
            newElement.attr('forChar', charname);
            newElement.attr('id', `zoomFor_${charname}`);
            newElement.addClass('draggable');
            newElement.find('.drag-grabber').attr('id', `zoomFor_${charname}header`);

            $('body').append(newElement);
            newElement.fadeIn(animation_duration);
            const zoomedAvatarImgElement = $(`.zoomed_avatar[forChar="${charname}"] img`);
            if (messageElement.attr('is_user') == 'true' || (messageElement.attr('is_system') == 'true' && !isValidCharacter)) {
                //handle user and system avatars
                const isValidPersona = decodeURIComponent(targetAvatarImg) in power_user.personas;
                if (isValidPersona) {
                    const personaSrc = getUserAvatar(targetAvatarImg);
                    zoomedAvatarImgElement.attr('src', personaSrc);
                    zoomedAvatarImgElement.attr('data-izoomify-url', personaSrc);
                } else {
                    zoomedAvatarImgElement.attr('src', thumbURL);
                    zoomedAvatarImgElement.attr('data-izoomify-url', thumbURL);
                }
            } else if (messageElement.attr('is_user') == 'false') { //handle char avatars
                zoomedAvatarImgElement.attr('src', avatarSrc);
                zoomedAvatarImgElement.attr('data-izoomify-url', avatarSrc);
            }
            loadMovingUIState();
            $(`.zoomed_avatar[forChar="${charname}"]`).css('display', 'flex');
            dragElement(newElement);

            if (power_user.zoomed_avatar_magnification) {
                $('.zoomed_avatar_container').izoomify();
            }

            $('.zoomed_avatar, .zoomed_avatar .dragClose').on('click touchend', (e) => {
                if (e.target.closest('.dragClose')) {
                    $(`.zoomed_avatar[forChar="${charname}"]`).fadeOut(animation_duration, () => {
                        $(`.zoomed_avatar[forChar="${charname}"]`).remove();
                    });
                }
            });

            zoomedAvatarImgElement.on('dragstart', (e) => {
                console.log('saw drag on avatar!');
                e.preventDefault();
                return false;
            });
        }
    });

    document.addEventListener('click', function (e) {
        if (!(e.target instanceof HTMLElement)) return;
        if (e.target.matches('#OpenAllWIEntries')) {
            document.querySelectorAll('#world_popup_entries_list .inline-drawer').forEach((/** @type {HTMLElement} */ drawer) => {
                delay(0).then(() => toggleDrawer(drawer, true));
            });
        } else if (e.target.matches('#CloseAllWIEntries')) {
            document.querySelectorAll('#world_popup_entries_list .inline-drawer').forEach((/** @type {HTMLElement} */ drawer) => {
                toggleDrawer(drawer, false);
            });
        }
    });

    $(document).on('click', '.open_alternate_greetings', openAlternateGreetings);
    /* $('#set_character_world').on('click', openCharacterWorldPopup); */

    $(document).on('focus', 'input.auto-select, textarea.auto-select', function () {
        if (!power_user.enable_auto_select_input) return;
        const control = $(this)[0];
        if (control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement) {
            control.select();
            console.debug('Auto-selecting content of input control', control);
        }
    });

    $(document).on('keydown', function (e) {
        if (e.key === 'Escape' && !e.originalEvent.isComposing) {
            const isEditVisible = $('#curEditTextarea').is(':visible') || $('.reasoning_edit_textarea').length > 0;
            if (isEditVisible && power_user.auto_save_msg_edits === false) {
                closeMessageEditor('all');
                $('#send_textarea').trigger('focus');
                return;
            }
            if (isEditVisible && power_user.auto_save_msg_edits === true) {
                chatElement.find(`.mes[mesid="${this_edit_mes_id}"] .mes_edit_done`).trigger('click');
                closeMessageEditor('reasoning');
                $('#send_textarea').trigger('focus');
                return;
            }
            if (this_edit_mes_id === undefined && $('#mes_stop').is(':visible')) {
                $('#mes_stop').trigger('click');
                if (chat.length === 0) return;
                const lastMessage = chat[chat.length - 1];
                if (Array.isArray(lastMessage.swipes) && lastMessage.swipe_id == lastMessage.swipes.length) {
                    $('.last_mes .swipe_left').trigger('click');
                }
            }
        }
    });

    $('#char-management-dropdown').on('change', async (e) => {
        const targetElement = /** @type {HTMLSelectElement} */ (e.target);
        const target = $(targetElement.selectedOptions).attr('id');
        switch (target) {
            case 'set_character_world':
                await openCharacterWorldPopup();
                break;
            case 'set_chat_character_settings':
                await setCharacterSettingsOverrides();
                break;
            case 'renameCharButton':
                await renameCharacter();
                break;
            case 'import_character_info':
                await importEmbeddedWorldInfo();
                saveCharacterDebounced();
                break;
            case 'character_source': {
                const source = getCharacterSource(this_chid);
                if (source && isValidUrl(source)) {
                    const url = new URL(source);
                    const confirm = await Popup.show.confirm('Open Source', `<span>Do you want to open the link to ${url.hostname} in a new tab?</span><var>${url}</var>`);
                    if (confirm) {
                        window.open(source, '_blank');
                    }
                } else {
                    toastr.info('This character doesn\'t seem to have a source.');
                }
            } break;
            case 'replace_update': {
                let onlineUrl = getCharacterSource(this_chid);

                const POPUP_RESULT_URL = POPUP_RESULT.CUSTOM1, POPUP_RESULT_FILE = POPUP_RESULT.CUSTOM2;
                const result = await Popup.show.confirm(t`Replace Character`,
                    `<p>${t`Choose a new character card to replace this character with.`}</p>` +
                    `<p>${t`You can also replace this character with the one from the online source.`}${onlineUrl ? `<br />This character was downloaded from: <var>${onlineUrl}</var>` : ''}</p>` +
                    `<p>${t`All chats, assets and group memberships will be preserved, but local changes to the character data will be lost.`}<br />${t`Proceed?`}</p>`,
                    {
                        okButton: false,
                        customButtons: [{
                            text: t`Replace with URL`,
                            result: POPUP_RESULT_URL,
                            classes: ['popup-button-ok'],
                        }, {
                            text: t`Replace with File`,
                            result: POPUP_RESULT_FILE,
                            classes: ['popup-button-ok'],
                        }],
                        defaultResult: onlineUrl ? POPUP_RESULT_URL : POPUP_RESULT_FILE,
                    });

                // Remember the chat currently selected, so we can reload it after the replacement
                const currentChatFile = characters[this_chid].chat;
                async function postReplace() {
                    await openCharacterChat(currentChatFile);
                }

                switch (result) {
                    case POPUP_RESULT_FILE: {
                        async function uploadReplacementCard(e) {
                            const file = e.target.files[0];
                            if (!file) {
                                return;
                            }

                            try {
                                const data = new Map();
                                data.set(file, characters[this_chid].avatar);
                                await processDroppedFiles([file], data);
                                await postReplace();
                            } catch {
                                toastr.error('Failed to replace the character card.', 'Something went wrong');
                            }
                        }
                        $('#character_replace_file').off('change').on('change', uploadReplacementCard).trigger('click');
                        break;
                    }
                    case POPUP_RESULT_URL: {
                        const inputUrl = await Popup.show.input(t`Replace Character from URL`,
                            `<p>${t`Enter the URL of the character card to replace this character with.`}</p>` +
                            (onlineUrl ? `<p>${t`This character was downloaded from: <var>${onlineUrl}</var>`}</p>` : ''),
                            onlineUrl);
                        if (!inputUrl) {
                            break;
                        }
                        onlineUrl = inputUrl;
                        await importFromExternalUrl(onlineUrl, { preserveFileName: characters[this_chid].avatar });
                        await postReplace();
                        break;
                    }
                }
            } break;
            case 'import_tags': {
                await importTags(characters[this_chid], { importSetting: tag_import_setting.ASK });
            } break;
            /*case 'delete_button':
                popup_type = "del_ch";
                callPopup(`
                        <h3>Delete the character?</h3>
                        <b>THIS IS PERMANENT!<br><br>
                        THIS WILL ALSO DELETE ALL<br>
                        OF THE CHARACTER'S CHAT FILES.<br><br></b>`
                );
                break;*/
            default:
                await eventSource.emit(event_types.CHARACTER_MANAGEMENT_DROPDOWN, target);
        }
        $('#char-management-dropdown').prop('selectedIndex', 0);
    });

    $(window).on('beforeunload', () => {
        cancelTtsPlay();
        if (streamingProcessor) {
            console.log('Page reloaded. Aborting streaming...');
            streamingProcessor.onStopStreaming();
        }
    });


    var isManualInput = false;
    var valueBeforeManualInput;

    $(document).on('input', '.range-block-counter input, .neo-range-input', function () {
        valueBeforeManualInput = $(this).val();
        console.log(valueBeforeManualInput);
    });

    $(document).on('change', '.range-block-counter input, .neo-range-input', function (e) {
        if (!(e.target instanceof HTMLElement)) {
            return;
        }
        e.target.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true }));
    });

    $(document).on('keydown', '.range-block-counter input, .neo-range-input', function (e) {
        const masterSelector = '#' + $(this).data('for');
        const masterElement = $(masterSelector);
        if (e.key === 'Enter') {
            let manualInput = Number($(this).val());
            if (isManualInput) {
                //disallow manual inputs outside acceptable range
                if (manualInput >= Number($(this).attr('min')) && manualInput <= Number($(this).attr('max'))) {
                    //if value is ok, assign to slider and update handle text and position
                    //newSlider.val(manualInput)
                    //handleSlideEvent.call(newSlider, null, { value: parseFloat(manualInput) }, 'manual');
                    valueBeforeManualInput = manualInput;
                    $(masterElement).val($(this).val()).trigger('input', { forced: true });
                } else {
                    //if value not ok, warn and reset to last known valid value
                    toastr.warning(`Invalid value. Must be between ${$(this).attr('min')} and ${$(this).attr('max')}`);
                    //newSlider.val(valueBeforeManualInput)
                    $(this).val(valueBeforeManualInput);
                }
            }
        }
    });

    $(document).on('keyup', '.range-block-counter input, .neo-range-input', function () {
        valueBeforeManualInput = $(this).val();
        isManualInput = true;
    });

    //trigger slider changes when user clicks away
    $(document).on('mouseup blur', '.range-block-counter input, .neo-range-input', function () {
        const masterSelector = '#' + $(this).data('for');
        const masterElement = $(masterSelector);
        let manualInput = Number($(this).val());
        if (isManualInput) {
            //if value is between correct range for the slider
            if (manualInput >= Number($(this).attr('min')) && manualInput <= Number($(this).attr('max'))) {
                valueBeforeManualInput = manualInput;
                //set the slider value to input value
                $(masterElement).val($(this).val()).trigger('input', { forced: true });
            } else {
                //if value not ok, warn and reset to last known valid value
                toastr.warning(`Invalid value. Must be between ${$(this).attr('min')} and ${$(this).attr('max')}`);
                $(this).val(valueBeforeManualInput);
            }
        }
        isManualInput = false;
    });

    $('.user_stats_button').on('click', function () {
        userStatsHandler();
    });

    $(document).on('click', '.external_import_button, #external_import_button', async () => {
        const html = await renderTemplateAsync('importCharacters');
        const input = await callGenericPopup(html, POPUP_TYPE.INPUT, '', { allowVerticalScrolling: true, wider: true, okButton: $('#popup_template').attr('popup-button-import'), rows: 4 });

        if (!input) {
            console.debug('Custom content import cancelled');
            return;
        }

        // break input into one input per line
        const inputs = String(input).split('\n').map(x => x.trim()).filter(x => x.length > 0);

        for (const url of inputs) {
            await importFromExternalUrl(url);
        }
    });

    charDragDropHandler = new DragAndDropHandler('body', async (files, event) => {
        if (!files.length) {
            await importFromURL(event.originalEvent.dataTransfer.items, files);
        }
        await processDroppedFiles(files);
    }, { noAnimation: true });

    chatDragDropHandler = new DragAndDropHandler('#select_chat_popup', async (_, event) => {
        const importFile = document.getElementById('chat_import_file');
        if (importFile instanceof HTMLInputElement) {
            importFile.files = event.originalEvent.dataTransfer.files;
            $(importFile).trigger('change');
        }
    });

    $('#charListGridToggle').on('click', async () => {
        doCharListDisplaySwitch();
    });

    $('#hideCharPanelAvatarButton').on('click', () => {
        $('#avatar-and-name-block').slideToggle();
    });

    chatElement.on('click', '#show_more_messages', async function (event) {
        event.stopPropagation();
        event.preventDefault();
        await showMoreMessages();
    });

    $(document).on('click', '.open_characters_library', async function () {
        await getCharacters();
        await eventSource.emit(event_types.OPEN_CHARACTER_LIBRARY);
    });

    // Manual tool execution button handler
    chatElement.on('click', '.tool-execute-button', async function (e) {
        e.stopPropagation();
        e.preventDefault();
        const button = $(this);
        const messageId = parseInt(button.data('message-id'));
        const segmentIndexRaw = Number(button.data('segment-index'));
        const segmentIndex = Number.isInteger(segmentIndexRaw) ? segmentIndexRaw : 0;
        const message = chat[messageId];

        if (!message?.extra?.is_tool_call) {
            toastr.error('Tool call information not found');
            return;
        }

        // Prevent double-clicking
        if (button.hasClass('executing')) {
            return;
        }

        try {
            const executionResult = await executeNativeToolSegment(messageId, segmentIndex, {});
            saveChatDebounced();
            const executionSummary = getNativeToolExecutionSummary(message);
            if (
                power_user.tool_auto_continue &&
                !executionResult.stopped &&
                !executionResult.failed &&
                executionSummary.allDone &&
                executionSummary.anyContinue &&
                !executionSummary.hasFailure
            ) {
                const currentDepth = Number.isFinite(Number(message.extra?.depth))
                    ? Number(message.extra.depth)
                    : 0;
                // This is the explicit Execute action. Automatic/native continuations intentionally omit this flag.
                Generate('normal', { depth: currentDepth + 1, sendComposerText: true });
            }
        } catch (error) {
            console.error('[Manual Tool Execution] Error:', error);
            toastr.error('Failed to execute tool: ' + String(error));
        }
    });

    chatElement.on('click', '.tool-continue-button', async function (e) {
        e.stopPropagation();
        e.preventDefault();
        const button = $(this);
        const messageId = parseInt(button.data('message-id'));
        const segmentIndexRaw = Number(button.data('segment-index'));
        const segmentIndex = Number.isInteger(segmentIndexRaw) ? segmentIndexRaw : 0;
        const message = chat[messageId];

        if (!message?.extra?.is_tool_call || button.hasClass('continuing')) {
            return;
        }

        const originalHtml = button.html();
        button.addClass('continuing').attr('aria-disabled', 'true');
        button.html('<i class="fa-solid fa-spinner fa-spin"></i><span>Continuing...</span>');

        try {
            const executionResult = await continueNativeBrowserToolSegment(messageId, segmentIndex, {});
            saveChatDebounced();
            const executionSummary = getNativeToolExecutionSummary(message);
            if (
                power_user.tool_auto_continue &&
                !executionResult.failed &&
                executionSummary.allDone &&
                executionSummary.anyContinue &&
                !executionSummary.hasFailure
            ) {
                const currentDepth = Number.isFinite(Number(message.extra?.depth))
                    ? Number(message.extra.depth)
                    : 0;
                Generate('normal', { depth: currentDepth + 1 });
            }
        } catch (error) {
            console.error('[Manual Browser Continue] Error:', error);
            toastr.error('Failed to continue browser state: ' + String(error));
        } finally {
            button.removeClass('continuing').removeAttr('aria-disabled').html(originalHtml);
        }
    });

    chatElement.on('click', '.sd-tool-progress-button, .sd-tool-draft-cell', async function (e) {
        e.stopPropagation();
        e.preventDefault();
        const button = $(this);
        const workflow = button.closest('.sd-tool-workflow');
        const messageId = Number(workflow.data('message-id'));
        const segmentIndex = Number(workflow.data('segment-index'));
        const message = chat[messageId];
        const state = getSdToolWorkflowState(message, segmentIndex);
        if (!message || !state) {
            return;
        }

        const action = String(button.data('sd-action') ?? '').trim();
        if (action === 'select-draft') {
            state.selected_batch_id = String(button.data('batch-id') ?? '');
            state.selected_draft_index = Number(button.data('draft-index'));
            state.error = '';
            updateMessageBlock(messageId, message);
            saveChatDebounced();
            return;
        }

        if (action === 'generate') {
            await handleSdToolGenerate(messageId, segmentIndex);
            return;
        }

        if (action === 'finish') {
            await handleSdToolFinish(messageId, segmentIndex);
        }
    });

    chatElement.on('click', '.tool-stop-command-button', async function (e) {
        e.stopPropagation();
        e.preventDefault();
        const button = $(this);
        const messageId = Number(button.data('message-id'));
        const commandKind = String(button.data('command-kind') ?? '').trim().toLowerCase();

        if (!Number.isInteger(messageId) || button.prop('disabled')) {
            return;
        }

        button.prop('disabled', true);
        button.addClass('executing');
        button.html('<i class="fa-solid fa-spinner fa-spin"></i> Stopping...');

        const stopped = commandKind === 'python'
            ? await stopActivePythonRun(messageId)
            : await stopActiveShellRun(messageId);
        if (!stopped) {
            button.prop('disabled', false);
            button.removeClass('executing');
            button.html('<i class="fa-solid fa-stop"></i> Stop command');
            toastr.error(commandKind === 'python'
                ? 'Unable to stop the running Python command.'
                : 'Unable to stop the running PowerShell command.');
        }
    });

    chatElement.on('click', '.tool-shell-call-box, .tool-shell-result-box, .tool-python-result-box', function (e) {
        e.stopPropagation();
    });

    // Added here to prevent execution before script.js is loaded and get rid of quirky timeouts
    try {
        await firstLoadInit();
    } catch (error) {
        console.error('Application initialization failed', error);
        reportWorkspaceBootError(error);
        if (!isChatWorkspaceChild()) throw error;
    }

    window.addEventListener('beforeunload', (e) => {
        if (isChatSaving || this_edit_mes_id >= 0) {
            e.preventDefault();
            e.returnValue = true;
        }
    });
});
