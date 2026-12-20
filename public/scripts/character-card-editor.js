import { characters, this_chid, saveCharacterDebounced, charUpdatePrimaryWorld, generateRawData, extractMessageFromData, cleanUpMessage, eventSource, event_types, messageFormatting, getRequestHeaders, main_api, getThumbnailUrl, default_avatar, unshallowCharacter, renameCharacter, getMaxPromptTokens, getMaxContextTokens } from '../script.js';
import { isImageInliningSupported, Message, oai_settings } from './openai.js';
import { POPUP_RESULT, POPUP_TYPE, Popup } from './popup.js';
import { parseReasoningStream } from './reasoning.js';
import { accountStorage } from './util/AccountStorage.js';
import { getTokenCountAsync } from './tokenizers.js';
import { cancelDebounce, debounce, escapeHtml, getBase64Async, getFileExtension, getStringHash, saveBase64AsFile, uuidv4 } from './utils.js';
import { morphdom } from '../lib.js';
import { ToolManager } from './tool-calling.js';
import { formatLorebookContentField, parseLorebookContentField, resolveDeleteCardSpan, resolveInsertCardText, resolveReplaceCardText, setPendingCardValue, xmlCdata } from './character-card-edit.js';
import { computeCharacterCardDiff } from './character-card-diff.js';
import { loadCharacterDesignerPrompts, renderCharacterDesignerPrompt } from './character-designer-prompt.js';
import { normalizeCharacterDesignerFieldLabel, resolveCharacterDesignerFieldAlias } from './character-designer-fields.js';
import { maskCharacterCardText, normalizeCharacterCardMaskRanges, rebaseCharacterCardMaskRanges, redactCharacterCardValues, restoreCharacterCardMasks } from './character-card-mask.js';

const WORKSPACE_PREFIX = 'st-character-card-editor:';
const CHARACTER_DESIGNER_XML_SCOPE = 'character-designer';
const CHARACTER_DESIGNER_MODE_KEY = 'st-character-designer:questioning-mode';
const CHARACTER_DESIGNER_INSTRUCTIONS_KEY = 'st-character-designer:custom-instructions';
const MAX_HISTORY = 80;
const MAX_CHECKPOINTS = 24;
const MAX_HISTORY_BYTES = 32 * 1024 * 1024;
const MAX_CHECKPOINT_BYTES = 8 * 1024 * 1024;
const TOOL_PARSE_CACHE_LIMIT = 64;
const MAX_TOOL_RETRIES = 7;
const MAX_TOOL_CONTEXT_CHANGED_LINES = 12;
const UNCHANGED_READ_RESULT_SUFFIX = ' unchanged; use its value from original_card.';
const MAX_CARD_CHANGE_CONTEXT_LENGTH = 4000;
const REFERENCE_CONTEXT_TOKEN_LIMIT = 1000;
const CONTEXT_SAFETY_TOKENS = 256;
const REFERENCE_CONTEXT_TRUNCATION_SUFFIX = '\n[later description omitted]';
const CARD_CHANGE_TRUNCATION_SUFFIX = '... truncated';
const PARTIAL_RESPONSE_CONTINUATION = 'partial-response';
const CONTINUATION_USER_PLACEHOLDER = ' ';
const MAX_FIELD_HEIGHT = () => Math.floor(window.innerHeight * .75);
const FIELDS = Object.freeze([
    { id: 'description', label: 'Description', path: 'description', section: 'permanent' },
    { id: 'greetings', label: 'Greetings', path: 'greetings', type: 'collection', section: 'temporary' },
    { id: 'systemPrompt', label: 'System Prompt', path: 'system_prompt', section: 'permanent' },
    { id: 'summary', label: 'Personality Summary', path: 'personality', section: 'permanent' },
    { id: 'scenario', label: 'Scenario', path: 'scenario', section: 'permanent' },
    { id: 'characterNote', label: 'Character Note', path: 'extensions.depth_prompt.prompt', section: 'temporary' },
    { id: 'postHistory', label: 'Post History', path: 'post_history_instructions', section: 'permanent' },
    { id: 'depth', label: 'Depth', path: 'extensions.depth_prompt.depth', type: 'number', section: 'temporary' },
    { id: 'examples', label: 'Examples', path: 'mes_example', type: 'collection', section: 'temporary' },
    { id: 'createdBy', label: 'Created By', path: 'creator', section: 'metadata' },
    { id: 'creatorNotes', label: "Creator's Notes", path: 'creator_notes', section: 'metadata' },
    { id: 'tags', label: 'Tags', path: 'tags', section: 'metadata' },
    { id: 'version', label: 'Version', path: 'character_version', section: 'metadata' },
]);
const CARD_SECTIONS = Object.freeze([
    { id: 'permanent', label: 'Permanent (Always)', shortLabel: 'Permanent', frequencyLabel: 'Always' },
    { id: 'temporary', label: 'Temporary (Usually)', shortLabel: 'Temporary', frequencyLabel: 'Usually' },
    { id: 'lorebook', label: 'Lorebook (Sometimes)', shortLabel: 'Lorebook', frequencyLabel: 'Sometimes' },
    { id: 'metadata', label: 'Metadata (Never)', shortLabel: 'Metadata', frequencyLabel: 'Never' },
].map(section => ({
    ...section,
    fields: FIELDS.filter(field => field.section === section.id).map(field => field.id),
})));
const DEFAULT_CARD_SECTION = CARD_SECTIONS[0].id;
const cardSectionById = new Map(CARD_SECTIONS.map(section => [section.id, section]));
const cardSectionByField = new Map(CARD_SECTIONS.flatMap(section => section.fields.map(field => [field, section.id])));
let characterDesignerPromptResource = null;
const toolString = description => ({ type: 'string', description });
const toolField = () => toolString('Exact text field label. This may be an ordinary card field, numbered Greeting/Example, or the Character Book entry content field returned by read_lorebook.');
const CHARACTER_DESIGNER_TOOL_SPECS = [
    { name: 'read_card_section', kind: 'read', description: 'Read the current complete value of one field or numbered Greeting/Example when the original card is no longer current.', properties: { field: toolField() }, required: ['field'] },
    { name: 'read_workspace_card_section', kind: 'read', description: 'Read one exact field, numbered Greeting/Example, or Character Book from a read-only reference or explicitly named library card.', properties: { card_id: toolString('Exact card ID or unique card name.'), field: toolString('Card field label; numbered Greeting/Example; or Character Book.') }, required: ['card_id', 'field'] },
    { name: 'replace_card_text', kind: 'edit', description: 'Replace one exact unique string in a card text field, including a Character Book entry content field. Matching is case- and whitespace-sensitive except that CRLF is treated as LF. find may span lines; replace may be empty.', properties: { field: toolField(), find: toolString('Exact unique current text to replace.'), replace: toolString('Verbatim replacement text; may be empty.') }, required: ['field', 'find', 'replace'] },
    { name: 'delete_card_span', kind: 'edit', description: 'Delete an exact span in a text field. Deletion starts at the unique from anchor and stops immediately before the unique until anchor, preserving until.', properties: { field: toolField(), from: toolString('Exact unique starting anchor; included in the deletion.'), until: toolString('Exact unique ending anchor; preserved after the deletion.') }, required: ['field', 'from', 'until'] },
    { name: 'insert_card_text', kind: 'edit', description: 'Insert text verbatim before or after one exact unique anchor, or at the start or end of a text field. To add a Greeting or Example, target the next sequential numbered item with position start or end; the new item is created by this call. Supply all desired whitespace and newlines.', properties: { field: toolField(), content: toolString('Non-empty text to insert verbatim.'), position: { type: 'string', enum: ['before', 'after', 'start', 'end'], description: 'Insertion position. before and after require anchor; start and end forbid it.' }, anchor: toolString('Exact unique anchor required only for before or after.') }, required: ['field', 'content', 'position'] },
    { name: 'rewrite_card_field', kind: 'edit', description: 'Replace the complete value of exactly one text field, including a Character Book entry content field. Use only for substantial rewrites.', properties: { field: toolField(), content: toolString('Complete replacement value. Depth requires a nonnegative integer string.') }, required: ['field', 'content'] },
    { name: 'read_lorebook', kind: 'lore', description: 'Read all Character Book entries. Each entry includes a stable field label that works with the same card text read, replace, delete, insert, and rewrite tools as ordinary fields.', properties: {} },
    { name: 'edit_lorebook_entry', kind: 'lore', description: 'Create an entry when entry_id is omitted, or update its structured name, keys, or constant flag. Content is also accepted for creation or whole-body replacement, though rewrite_card_field is the semantically uniform text-field tool. Advanced properties are preserved.', properties: { entry_id: toolString('Stable entry ID from read_lorebook.'), name: toolString('Entry name.'), content: toolString('Complete entry content.'), keys: { type: 'array', description: 'Non-empty trigger strings.', items: { type: 'string' } }, constant: { type: 'boolean', description: 'Whether the entry is always active.' } } },
    { name: 'delete_lorebook_entry', kind: 'lore', description: 'Delete exactly one Character Book entry identified by its stable entry ID.', properties: { entry_id: toolString('Stable entry ID from read_lorebook.') }, required: ['entry_id'] },
    { name: 'random_keywords', kind: 'context', action: selectRandomKeywords, description: 'Select cryptographically random keywords. The result contains only space-separated selected entries.', properties: { count: { type: 'integer', minimum: 1, maximum: 100, description: 'Integer from 1 through 100.' } }, required: ['count'] },
    { name: 'set_avatar_from_attachment', kind: 'context', action: setAvatarFromAttachment, description: 'Set the current character avatar from a supported image attachment in this editor conversation.', properties: { image_id: toolString('Image id shown next to the image, like img-1.') }, required: ['image_id'] },
    { name: 'set_name', kind: 'context', action: setCharacterName, description: 'Set the current character display name.', properties: { name: toolString('The new non-empty character name.') }, required: ['name'] },
];
const characterDesignerToolByName = new Map(CHARACTER_DESIGNER_TOOL_SPECS.map(tool => [tool.name, tool]));
const toolCallsOfKind = (calls, kind) => calls.filter(call => characterDesignerToolByName.get(call.name)?.kind === kind);
const LORE_ENTRY_DEFAULTS = Object.freeze({
    keys: [],
    secondary_keys: [],
    content: '',
    extensions: {},
    enabled: true,
    insertion_order: 100,
    case_sensitive: false,
    selective: false,
    constant: false,
    position: 'after_char',
});
const LORE_ENTRY_PROPERTIES = new Set(['name', 'constant', 'keys', 'content']);
const TEXT_EDIT_TOOLS = new Set(['replace_card_text', 'delete_card_span', 'insert_card_text', 'rewrite_card_field']);
const fieldById = new Map(FIELDS.map(field => [field.id, field]));
let state = null;
let workspaceAvatarUrl = null;
let workspaceLoadToken = 0;
let undo = [];
let redo = [];
let persistWarningShown = false;
let focusedEdit = null;
let resizeStart = null;
let resizeFrame = 0;
let autoSizeFrame = 0;
const pendingAutoSizes = new Map();
const autoSizeCache = new WeakMap();
const observedFieldWidths = new WeakMap();
// Empty rows created by the collection Add buttons are UI drafts, not card data.
// The card save path normalizes empty examples/alternate greetings away, so putting
// them in state before the user types makes the newly rendered row appear to revert.
const collectionDrafts = new Set();
let lineNumberTimer = 0;
const pendingLineNumberUpdates = new Set();
let openRenderFrame = 0;
let activeGenerationController = null;
let abortedByUser = false;
let streamRenderTimer = 0;
let lastStreamRender = 0;
let messageNavigationScrollFrame = 0;
// Reformatting a long response is linear in its length, so repaint on a fixed
// interval rather than every frame to keep that cost off the streaming loop.
const STREAM_RENDER_INTERVAL = 100;
const MESSAGE_NAVIGATION_OFFSET = 8;
const MESSAGE_NAVIGATION_TOLERANCE = 16;
// What each streaming message last put on screen, so a tick that changed nothing
// writes nothing. Keyed by the message object, which is discarded with the response.
const streamRenderCache = new WeakMap();
// Whether the transcript is still automatically following a generated message.
// Each response gets its own state so reaching its top edge is a permanent stop;
// scrolling elsewhere later must not make an already-tall response start following again.
const streamMessageAutoFollow = new WeakMap();
const pendingDiffCache = new WeakMap();
const pendingChangeIndexCache = new WeakMap();
const collectionPendingDiffCache = new WeakMap();
const editSummaryCache = new WeakMap();
const toolParseCache = new Map();
const historySizeCache = new WeakMap();
const reasoningToggleSync = new WeakMap();
const reasoningAutoFollow = new WeakMap();
const boundChatContainers = new WeakSet();
const boundReasoningScrollers = new WeakSet();
const REASONING_OPEN_OVERRIDE = Object.freeze({ OPEN: 'open', CLOSED: 'closed' });
let controlsPositionFrame = 0;
// One shared accept/reject pair follows the hunk under the pointer. Showing a pair
// per hunk buries the field's text once a proposal touches more than a few spots.
let activeHunk = null;
let snappedHunk = null;
let snappedEditKey = null;
// Touch has no hover: a tap fires pointerover and then pointerleave as the finger
// lifts, so tapping a hunk pins its controls until something else is tapped.
let pinnedHunk = false;
let hideControlsTimer = 0;
let cardPointer = null;
const HIDE_CONTROLS_DELAY = 220;
const messageEdit = {
    id: null,
    draft: '',
    reasoning: '',
    error: '',
    toolResultId: null,
    toolResultDraft: '',
};
let activeCustomInstructionsPopup = null;
let editorLayoutObserver = null;
let fieldLineNumberObserver = null;
let attachmentTargetMessageId = null;
let uploadingAttachments = false;
let pendingExternalCardRefresh = false;
let referencePickerSelection = null;
let lastCardMaskSelection = null;

const $ = selector => document.querySelector(selector);
const deepCopy = value => structuredClone(value);
const normalizeLineEndings = value => String(value ?? '').replace(/\r\n?/g, '\n');
const selectedCharacter = () => this_chid === undefined ? null : characters[this_chid] || null;
const currentCharacter = () => {
    const editorOpen = state && workspaceAvatarUrl && $('#character-card-editor')?.classList.contains('openDrawer');
    return editorOpen ? characterByCardId(workspaceAvatarUrl) : selectedCharacter();
};
function editorOwnsCharacterForm() {
    const character = currentCharacter();
    return Boolean(character?.avatar && String($('#avatar_url_pole')?.value || '') === String(character.avatar));
}
function saveEditorCharacterDebounced() {
    if (!editorOwnsCharacterForm()) return;
    saveCharacterDebounced();
}
function removeLegacyWorkspaceSettings() {
    for (const key of Object.keys(accountStorage.getState())) {
        if (key.startsWith(WORKSPACE_PREFIX)) accountStorage.removeItem(key);
    }
}
const data = () => currentCharacter()?.data || currentCharacter() || {};
const isCollection = id => fieldById.get(id)?.type === 'collection';
const isNumberField = id => fieldById.get(id)?.type === 'number';
const normalizeFieldStateValue = (id, value) => isNumberField(id) ? Math.max(0, Number(value) || 0) : value;
const normalizeCardSection = value => cardSectionById.has(value) ? value : DEFAULT_CARD_SECTION;

function fieldMaskKey(id, index = null) {
    return `field:${id}:${index === null ? 'main' : Number(index)}`;
}
function loreMaskKey(entryId) {
    return `lore:${String(entryId)}`;
}
function maskRanges(key, value = '') {
    const source = String(value ?? '');
    const anchored = (state?.masks?.[key] || []).flatMap(range => {
        const hidden = typeof range?.value === 'string' ? range.value : '';
        if (!hidden || source.slice(range.start, range.end) === hidden) return [range];
        const first = source.indexOf(hidden);
        return first >= 0 && first === source.lastIndexOf(hidden) ? [{ start: first, end: first + hidden.length, value: hidden }] : [];
    });
    return normalizeCharacterCardMaskRanges(source, anchored);
}
function setMaskRanges(key, value, ranges) {
    const source = String(value ?? '');
    const normalized = normalizeCharacterCardMaskRanges(source, ranges).map(range => ({ ...range, value: source.slice(range.start, range.end) }));
    state.masks ||= {};
    if (normalized.length) state.masks[key] = normalized;
    else deleteMaskKey(key);
}
function deleteMaskKey(key, { forget = false } = {}) {
    const values = (state.masks?.[key] || []).map(range => range?.value).filter(Boolean);
    state.maskedValues ||= [];
    if (forget) state.maskedValues = state.maskedValues.filter(value => !values.includes(value));
    else state.maskedValues = [...new Set([...state.maskedValues, ...values])];
    delete state.masks?.[key];
}
function maskFieldValue(id, value) {
    if (!isCollection(id)) return maskCharacterCardText(value, maskRanges(fieldMaskKey(id), value));
    return (Array.isArray(value) ? value : []).map((item, index) => maskCharacterCardText(item, maskRanges(fieldMaskKey(id, index), item)));
}
function modelVisibleCardValues(values) {
    const visible = Object.fromEntries(FIELDS.map(({ id }) => {
        const value = Object.hasOwn(values || {}, id) ? values[id] : liveValue(id);
        return [id, maskFieldValue(id, deepCopy(value))];
    }));
    if (Object.hasOwn(values || {}, '__lorebook')) visible.__lorebook = modelVisibleLorebook(values.__lorebook, values.__loreEntryIds);
    if (Object.hasOwn(values || {}, '__loreEntryIds')) visible.__loreEntryIds = deepCopy(values.__loreEntryIds);
    return visible;
}
function modelVisibleLorebook(book, ids = state?.loreEntryIds) {
    const visible = deepCopy(book);
    for (const [index, entry] of visible?.entries?.entries() || []) {
        const source = String(entry.content || '');
        entry.content = maskCharacterCardText(source, maskRanges(loreMaskKey(ids?.[index]), source));
    }
    return visible;
}
function hiddenCardValues() {
    const hidden = [...(state?.maskedValues || []), ...Object.values(state?.masks || {}).flatMap(ranges => (ranges || []).map(range => range?.value).filter(value => typeof value === 'string' && value))];
    for (const { id } of FIELDS) {
        const value = effectiveValue(id);
        const items = isCollection(id) ? (Array.isArray(value) ? value : []) : [value];
        items.forEach((item, index) => maskRanges(fieldMaskKey(id, isCollection(id) ? index : null), item)
            .forEach(range => hidden.push(String(item).slice(range.start, range.end))));
    }
    for (const [index, entry] of state?.lorebook?.entries?.entries() || []) {
        const source = String(entry.content || '');
        maskRanges(loreMaskKey(state.loreEntryIds[index]), source).forEach(range => hidden.push(source.slice(range.start, range.end)));
    }
    return hidden.filter(Boolean);
}
function redactModelPayload(value, hidden = hiddenCardValues()) {
    if (typeof value === 'string') return redactCharacterCardValues(value, hidden);
    if (Array.isArray(value)) return value.map(item => redactModelPayload(item, hidden));
    if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, redactModelPayload(item, hidden)]));
    return value;
}
function rememberCardMaskSelection(input) {
    if (!(input instanceof HTMLTextAreaElement) || !input.classList.contains('cc-field-input') || input.classList.contains('cc-pending-field')) return;
    const loreEntryId = input.dataset.loreEntry;
    const id = input.dataset.field;
    const index = id && isCollection(id) ? Number(input.dataset.index) : null;
    const key = loreEntryId ? loreMaskKey(loreEntryId) : id ? fieldMaskKey(id, index) : null;
    if (!key) return;
    lastCardMaskSelection = { key, input, start: input.selectionStart, end: input.selectionEnd };
    updateCardMaskActions();
}
function activeMaskSource(selection = lastCardMaskSelection) {
    if (!selection) return '';
    if (selection.key.startsWith('lore:')) return String(loreEntry(selection.key.slice(5))?.content || '');
    const [, id, rawIndex] = selection.key.split(':');
    const value = effectiveValue(id);
    return rawIndex === 'main' ? String(value ?? '') : collectionItemValue(value, Number(rawIndex));
}
function updateCardMaskActions() {
    const mask = $('#cc-editor-mask-selection');
    const clear = $('#cc-editor-clear-masks');
    if (!mask || !clear) return;
    const source = activeMaskSource();
    const selected = lastCardMaskSelection && lastCardMaskSelection.end > lastCardMaskSelection.start;
    const count = lastCardMaskSelection ? maskRanges(lastCardMaskSelection.key, source).length : 0;
    mask.disabled = !state || !selected || activeGenerationController;
    clear.disabled = !state || !count || activeGenerationController;
    clear.classList.toggle('active', count > 0);
    clear.title = count ? `Clear ${count} model mask${count === 1 ? '' : 's'} in the active field` : 'Clear model masks in the active field';
}
function maskSelectedCardText() {
    const selection = lastCardMaskSelection;
    const source = activeMaskSource(selection);
    if (!state || activeGenerationController || !selection || selection.end <= selection.start || selection.end > source.length) return;
    record();
    setMaskRanges(selection.key, source, [...maskRanges(selection.key, source), { start: selection.start, end: selection.end }]);
    selection.start = selection.end;
    if (selection.input?.isConnected) selection.input.setSelectionRange(selection.end, selection.end);
    persist();
    updateCardMaskActions();
    toastr.success('Selected text is now unavailable to the Character Designer model.', 'Character card editor');
}
function clearActiveCardMasks() {
    const selection = lastCardMaskSelection;
    const source = activeMaskSource(selection);
    if (!state || activeGenerationController || !selection || !maskRanges(selection.key, source).length) return;
    record();
    deleteMaskKey(selection.key, { forget: true });
    persist();
    updateCardMaskActions();
    toastr.success('Model masks cleared for this field.', 'Character card editor');
}

function libraryCharacterValue(character, path) {
    return getPath(character?.data, path) ?? getPath(character, path);
}
const cardId = character => String(character?.avatar || '');
function normalizeReferenceCardIds(value) {
    const activeId = cardId(currentCharacter());
    return [...new Set(Array.isArray(value) ? value.map(String) : [])]
        .filter(id => id && id !== activeId && characterByCardId(id));
}
function characterByCardId(id) {
    return characters.find(character => cardId(character) === String(id)) || null;
}
function cardValuesFromLibraryCharacter(character) {
    return Object.fromEntries(FIELDS.map(field => {
        if (field.id === 'greetings') {
            const alternates = libraryCharacterValue(character, 'alternate_greetings');
            return [field.id, [normalizeLineEndings(libraryCharacterValue(character, 'first_mes')), ...(Array.isArray(alternates) ? alternates.map(normalizeLineEndings) : [])]];
        }
        if (field.id === 'examples') return [field.id, splitExamples(libraryCharacterValue(character, field.path))];
        const raw = libraryCharacterValue(character, field.path);
        if (field.id === 'depth') return [field.id, normalizeFieldStateValue(field.id, raw)];
        if (field.id === 'tags') return [field.id, Array.isArray(raw) ? raw.join(', ') : String(raw || '')];
        return [field.id, normalizeLineEndings(raw)];
    }));
}
function cardTarget(character, writable = false) {
    return { character, id: cardId(character), name: String(character?.name || character?.data?.name || 'Character'), writable };
}
function resolveWorkspaceCard(selector) {
    const active = currentCharacter();
    const raw = String(selector).trim();
    if (!raw || raw.toLowerCase() === 'current' || raw === cardId(active) || raw.toLowerCase() === String(active?.name || '').toLowerCase()) {
        return cardTarget(active, true);
    }
    const exact = characterByCardId(raw);
    if (exact) return cardTarget(exact);
    const matches = characters.filter(character => String(character?.name || '').toLowerCase() === raw.toLowerCase());
    if (matches.length === 1) return cardTarget(matches[0]);
    if (matches.length > 1) throw Object.assign(new Error(`More than one library card is named ${raw}; use its card ID.`), { code: 'ambiguous-card' });
    throw Object.assign(new Error(`Library card not found: ${raw}.`), { code: 'unknown-card' });
}
async function truncateReferenceContext(value) {
    const text = normalizeLineEndings(value).replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').trim();
    if (!text || await getTokenCountAsync(text, 0) <= REFERENCE_CONTEXT_TOKEN_LIMIT) return text;
    const suffix = REFERENCE_CONTEXT_TRUNCATION_SUFFIX;
    const codePoints = Array.from(text);
    let low = 0;
    let high = codePoints.length;
    let best = 0;
    while (low <= high) {
        const middle = Math.floor((low + high) / 2);
        const candidate = `${codePoints.slice(0, middle).join('').trimEnd()}${suffix}`;
        if (await getTokenCountAsync(candidate, 0) <= REFERENCE_CONTEXT_TOKEN_LIMIT) {
            best = middle;
            low = middle + 1;
        } else {
            high = middle - 1;
        }
    }
    return `${codePoints.slice(0, best).join('').trimEnd()}${suffix}`;
}
async function compactReferenceCard(character, includeDescription) {
    const card = {
        card_id: cardId(character),
        name: String(character?.name || 'Character'),
    };
    const description = includeDescription && await truncateReferenceContext(libraryCharacterValue(character, 'description'));
    if (description) card.description_context = description;
    return card;
}
function normalizeImageAttachments(attachments) {
    if (!Array.isArray(attachments)) return [];
    return attachments
        .filter(attachment => attachment && typeof attachment.url === 'string' && attachment.url)
        .map(attachment => ({
            id: String(attachment.id || attachmentFingerprint(attachment)),
            url: attachment.url,
            title: String(attachment.title || 'Image'),
            size: Math.max(0, Number(attachment.size) || 0),
            lastModified: Math.max(0, Number(attachment.lastModified) || 0),
        }));
}
function attachmentFingerprint(attachment) {
    return `${attachment.title}\0${attachment.size}\0${attachment.lastModified}`;
}
function attachmentDisplayLabel(attachment) {
    const stableId = String(attachment?.id || attachmentFingerprint(attachment));
    if (/^img-\d+$/.test(stableId)) return stableId;
    return `A-${getStringHash(stableId).toString(36).slice(0, 8)}`; // legacy attachments saved with uuid ids
}
function nextImageId() {
    const all = [...(state?.draftAttachments || []), ...(state?.conversations || []).flatMap(conversation => conversation.messages.flatMap(message => message.attachments || []))];
    const max = all.reduce((highest, attachment) => Math.max(highest, Number(/^img-(\d+)$/.exec(String(attachment?.id))?.[1]) || 0), 0);
    return `img-${max + 1}`;
}
function findImageAttachment(label) {
    for (const message of activeConversation()?.messages || []) {
        const found = normalizeImageAttachments(message.attachments).find(item => attachmentDisplayLabel(item) === label);
        if (found) return found;
    }
    return null;
}
function imageAttachmentsHtml(attachments, { editable = false } = {}) {
    const items = normalizeImageAttachments(attachments);
    if (!items.length) return '';
    return `<div class="cc-image-attachments">${items.map((attachment, index) => {
        const label = attachmentDisplayLabel(attachment);
        return `
        <figure class="cc-image-attachment" data-attachment-index="${index}">
            <div class="cc-image-attachment-thumb">
                <img src="${escapeHtml(attachment.url)}" alt="Attachment ${escapeHtml(label)}" title="${escapeHtml(label)}">
                <span class="cc-image-attachment-index" title="This same stable label identifies the image to the Character Designer model.">${label.replace(/^img-/, '')}</span>
            </div>
            ${editable ? `<button class="cc-image-attachment-delete menu_button" type="button" title="Remove ${escapeHtml(attachment.title)}" aria-label="Remove ${escapeHtml(attachment.title)}"><i class="fa-solid fa-xmark"></i></button>` : ''}
        </figure>`;
    }).join('')}</div>`;
}
function renderDraftAttachments() {
    const container = $('#cc-editor-draft-attachments');
    if (!container) return;
    container.innerHTML = imageAttachmentsHtml(state?.draftAttachments, { editable: true });
    container.hidden = !state?.draftAttachments?.length;
    container.querySelectorAll('.cc-image-attachment-delete').forEach(button => button.addEventListener('click', () => {
        const index = Number(button.closest('.cc-image-attachment')?.dataset.attachmentIndex);
        if (!Number.isInteger(index) || !state?.draftAttachments?.[index]) return;
        record();
        state.draftAttachments.splice(index, 1);
        renderDraftAttachments();
        persist();
    }));
}
function messageForAttachmentElement(element) {
    const messageId = element.closest('.cc-message')?.dataset.messageId;
    return messageId ? getConversationMessage(messageId) : null;
}
function removeMessageAttachment(button) {
    const message = messageForAttachmentElement(button);
    const index = Number(button.closest('.cc-image-attachment')?.dataset.attachmentIndex);
    if (!message || !Number.isInteger(index) || !message.attachments?.[index] || activeGenerationController) return;
    record();
    message.attachments.splice(index, 1);
    renderChat();
    persist();
}
function openAttachmentPicker(messageId = null) {
    if (!state || activeGenerationController || uploadingAttachments) return;
    attachmentTargetMessageId = messageId;
    $('#cc-editor-image-input')?.click();
}
async function uploadImageAttachments(files, messageId = null) {
    const images = Array.from(files || []).filter(file => file instanceof File && file.type.startsWith('image/'));
    if (!images.length || !state || uploadingAttachments) return;
    const workspace = state;
    const uploadOwner = currentCharacter()?.name || 'character-card-editor';
    const target = messageId ? getConversationMessage(messageId) : null;
    if (messageId && target?.role !== 'user') return;
    uploadingAttachments = true;
    renderChat();
    try {
        const existing = normalizeImageAttachments(target ? target.attachments : state.draftAttachments);
        const fingerprints = new Set(existing.map(attachmentFingerprint));
        const uniqueFiles = images.filter(file => !fingerprints.has(`${file.name}\0${file.size}\0${file.lastModified}`));
        if (!uniqueFiles.length) return;
        const uploaded = [];
        for (const file of uniqueFiles) {
            const dataUrl = await getBase64Async(file);
            const base64 = dataUrl.split(',')[1];
            const extension = getFileExtension(file);
            const prefix = `${Date.now()}_${getStringHash(file.name)}_${uploaded.length}`;
            const url = await saveBase64AsFile(base64, uploadOwner, prefix, extension);
            uploaded.push({ id: nextImageId(), url, title: file.name, size: file.size, lastModified: file.lastModified });
        }
        if (state !== workspace) return;
        const liveTarget = messageId ? getConversationMessage(messageId) : null;
        record();
        if (messageId && liveTarget?.role === 'user') {
            liveTarget.attachments = [...normalizeImageAttachments(liveTarget.attachments), ...uploaded];
        } else if (!messageId) {
            state.draftAttachments = [...normalizeImageAttachments(state.draftAttachments), ...uploaded];
        }
        renderChat();
        renderDraftAttachments();
        persist();
    } catch (error) {
        console.error('Character card editor: could not attach image.', error);
        toastr.error('One or more images could not be attached.', 'Character card editor');
    } finally {
        uploadingAttachments = false;
        const input = $('#cc-editor-image-input');
        if (input) input.value = '';
        if (state) renderChat();
    }
}
async function promptContentWithImages(message, text) {
    const attachments = normalizeImageAttachments(message?.attachments);
    if (!attachments.length || main_api !== 'openai' || !isImageInliningSupported()) return text;
    const prepared = await Message.createAsync(message.role, text, `character-card-editor-${message.id}`);
    for (const attachment of attachments) {
        const label = attachmentDisplayLabel(attachment);
        prepared.ensureContentIsArray().push({
            type: 'text',
            text: `\n\n[${label}]`,
        });
        await prepared.addImage(attachment.url);
    }
    return prepared.content;
}

function syncEditorViewportBounds() {
    const editor = $('#character-card-editor');
    const navigation = $('#top-settings-holder');
    if (!editor || !navigation) return;

    const rect = navigation.getBoundingClientRect();
    // Custom layouts turn the normal top toolbar into a narrow left sidebar.
    // Its rendered edge is the source of truth; --sheldWidth only describes chat.
    const isLeftSidebar = rect.left <= 2 && rect.height > rect.width && rect.right < window.innerWidth;
    const sidebarWidth = isLeftSidebar ? Math.max(0, rect.right) : 0;
    editor.style.setProperty('--cc-sidebar-width', `${sidebarWidth}px`);
}

function getPath(object, path) { return path.split('.').reduce((value, key) => value?.[key], object); }
function setPath(object, path, value) {
    const keys = path.split('.');
    const last = keys.pop();
    for (const key of keys) object = object[key] ||= {};
    object[last] = value;
}
function parseStoredWorkspace(raw) {
    if (!raw) return null;
    try {
        return typeof raw === 'string' ? JSON.parse(raw) : raw;
    } catch {
        return null;
    }
}
let prefetchedWorkspace = null;
const WORKSPACE_PREFETCH_MAX_AGE_MS = 2000;
// Pointer-down precedes the click by about a hundred milliseconds. Starting the fetch then
// hides most of the round trip behind the click itself.
function prefetchStoredWorkspace(avatarUrl) {
    if (!avatarUrl) return;
    const promise = loadStoredWorkspace(avatarUrl, { fresh: true });
    promise.catch(() => {});
    prefetchedWorkspace = { avatarUrl, promise, at: performance.now() };
}
function takePrefetchedWorkspace(avatarUrl) {
    const prefetched = prefetchedWorkspace;
    prefetchedWorkspace = null;
    return prefetched?.avatarUrl === avatarUrl && performance.now() - prefetched.at < WORKSPACE_PREFETCH_MAX_AGE_MS ? prefetched.promise : null;
}
async function loadStoredWorkspace(avatarUrl = currentCharacter()?.avatar, { fresh = false } = {}) {
    if (!avatarUrl) return null;
    if (!fresh) {
        const prefetched = takePrefetchedWorkspace(avatarUrl);
        if (prefetched) return prefetched;
    }

    const response = await fetch('/api/character-designer/load', {
        method: 'POST',
        headers: getRequestHeaders(),
        body: JSON.stringify({ avatar_url: avatarUrl }),
    });
    if (!response.ok) throw new Error(`Character Designer workspace load failed (${response.status})`);
    const data = await response.json();
    return parseStoredWorkspace(data.workspace);
}
function normalizeReasoningOpenOverride(value) {
    return value === REASONING_OPEN_OVERRIDE.OPEN || value === REASONING_OPEN_OVERRIDE.CLOSED ? value : null;
}
function resolveReasoningOpen(message) {
    if (message?.reasoningOpenOverride === REASONING_OPEN_OVERRIDE.OPEN) return true;
    if (message?.reasoningOpenOverride === REASONING_OPEN_OVERRIDE.CLOSED) return false;
    return true;
}
function getConversationMessage(messageId) {
    return activeConversation()?.messages.find(item => item.id === messageId) || null;
}
function bindReasoningToggle(details) {
    if (!(details instanceof HTMLDetailsElement) || details.dataset.reasoningToggleBound === 'true') return;
    details.dataset.reasoningToggleBound = 'true';
    details.addEventListener('toggle', () => {
        const suppressed = reasoningToggleSync.get(details) || 0;
        if (suppressed > 0) {
            if (suppressed === 1) reasoningToggleSync.delete(details);
            else reasoningToggleSync.set(details, suppressed - 1);
            return;
        }
        const messageId = details.closest('.cc-message')?.dataset.messageId;
        if (!messageId) return;
        const message = getConversationMessage(messageId);
        if (!message) return;
        message.reasoningOpenOverride = details.open ? REASONING_OPEN_OVERRIDE.OPEN : REASONING_OPEN_OVERRIDE.CLOSED;
        persist();
    });
    bindReasoningScroller(details.querySelector(':scope > .cc-message-reasoning-body'));
}
function setReasoningDetailsOpen(details, open) {
    if (!(details instanceof HTMLDetailsElement) || details.open === open) return;
    reasoningToggleSync.set(details, (reasoningToggleSync.get(details) || 0) + 1);
    details.open = open;
}
function reasoningLineHeight(scroller) {
    const styles = getComputedStyle(scroller);
    const lineHeight = Number.parseFloat(styles.lineHeight);
    if (Number.isFinite(lineHeight)) return lineHeight;
    return (Number.parseFloat(styles.fontSize) || 16) * 1.35;
}
function reasoningFollowTop(scroller, revealLatest = false) {
    const maxScrollTop = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
    return revealLatest ? maxScrollTop : Math.max(0, maxScrollTop - reasoningLineHeight(scroller));
}
function updateReasoningFades(scroller) {
    const maxScrollTop = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
    scroller.classList.toggle('cc-reasoning-fade-top', scroller.scrollTop > 1);
    scroller.classList.toggle('cc-reasoning-fade-bottom', scroller.scrollTop < maxScrollTop - 1);
}
function scrollReasoningIntoView(scroller, revealLatest = false) {
    scroller.scrollTo({ top: reasoningFollowTop(scroller, revealLatest), behavior: 'smooth' });
    requestAnimationFrame(() => updateReasoningFades(scroller));
}
function bindReasoningScroller(scroller) {
    if (!(scroller instanceof HTMLElement) || boundReasoningScrollers.has(scroller)) return;
    boundReasoningScrollers.add(scroller);
    reasoningAutoFollow.set(scroller, true);
    scroller.addEventListener('wheel', event => {
        if (event.deltaY < 0) reasoningAutoFollow.set(scroller, false);
    }, { passive: true });
    scroller.addEventListener('touchstart', () => reasoningAutoFollow.set(scroller, false), { passive: true });
    scroller.addEventListener('scroll', () => {
        const maxScrollTop = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
        if (scroller.scrollTop >= maxScrollTop - 1) reasoningAutoFollow.set(scroller, true);
        updateReasoningFades(scroller);
    }, { passive: true });
    requestAnimationFrame(() => updateReasoningFades(scroller));
}

function splitExamples(value) {
    const text = normalizeLineEndings(value);
    if (!text) return [];
    const parts = text.split(/(?:^|\r?\n)<START>(?:\r?\n|$)/);
    return (parts.length > 1 ? parts : [text]).filter((part, index) => part !== '' || (parts.length === 1 && index === 0));
}
function joinExamples(values) {
    return values.map(value => String(value)).filter(value => value.trim()).map(value => `<START>\n${value}`).join('\n');
}
function getValue(id) {
    const field = fieldById.get(id);
    if (id === 'greetings') return [normalizeLineEndings(data().first_mes), ...(Array.isArray(data().alternate_greetings) ? data().alternate_greetings.map(normalizeLineEndings) : [])];
    if (id === 'examples') return splitExamples(getPath(data(), field.path));
    const value = getPath(data(), field.path);
    if (id === 'depth') return normalizeFieldStateValue(id, value);
    return id === 'tags' ? (Array.isArray(value) ? value.join(', ') : String(value || '')) : normalizeLineEndings(value);
}
function setCardValue(id, value) {
    if (id === 'greetings') {
        const greetings = Array.isArray(value) && value.length ? value.map(String) : [''];
        data().first_mes = greetings[0] || '';
        data().alternate_greetings = greetings.slice(1);
        const input = editorOwnsCharacterForm() ? $('#firstmessage_textarea') : null;
        if (input) input.value = data().first_mes;
        return;
    }
    const field = fieldById.get(id);
    let stored = normalizeFieldStateValue(id, value);
    if (id === 'examples') stored = joinExamples(Array.isArray(value) ? value : [value]);
    if (id === 'tags') stored = String(value).split(',').map(tag => tag.trim()).filter(Boolean);
    setPath(data(), field.path, stored);
    const inputs = { description: '#description_textarea', systemPrompt: '#system_prompt_textarea', summary: '#personality_textarea', scenario: '#scenario_pole', characterNote: '#depth_prompt_prompt', postHistory: '#post_history_instructions_textarea', depth: '#depth_prompt_depth', examples: '#mes_example_textarea', createdBy: '#creator_textarea', creatorNotes: '#creator_notes_textarea', tags: '#tags_textarea', version: '#character_version_textarea' };
    const input = editorOwnsCharacterForm() ? $(inputs[id]) : null;
    if (input) input.value = id === 'tags' ? stored.join(', ') : String(stored ?? '');
}
function liveCharacterBook() {
    const value = data().character_book;
    return value && typeof value === 'object' && Array.isArray(value.entries) ? deepCopy(value) : null;
}
function syncLorebookToCharacterJson() {
    const character = currentCharacter();
    const input = editorOwnsCharacterForm() ? $('#character_json_data') : null;
    const raw = input?.value || character?.json_data;
    if (!raw) return;
    try {
        const card = typeof raw === 'string' ? JSON.parse(raw) : deepCopy(raw);
        const cardData = card?.data && typeof card.data === 'object' ? card.data : card;
        if (!cardData || typeof cardData !== 'object') return;
        if (state.lorebook) cardData.character_book = deepCopy(state.lorebook);
        else delete cardData.character_book;
        const serialized = JSON.stringify(card);
        if (input) input.value = serialized;
        if (character) character.json_data = serialized;
    } catch (error) {
        console.error('Character card editor: could not synchronize the Character Book with the card JSON.', error);
    }
}
function writeLorebookToCard() {
    if (state.lorebook) data().character_book = deepCopy(state.lorebook);
    else delete data().character_book;
    // Character saves submit the hidden full-card JSON rather than serializing the
    // live character object. Keep both representations in lockstep or the server
    // response restores the stale embedded book and invalidates pending proposals.
    syncLorebookToCharacterJson();
    saveEditorCharacterDebounced();
}
function normalizeLoreEntry(entry = {}) {
    return { ...deepCopy(LORE_ENTRY_DEFAULTS), ...deepCopy(entry), keys: Array.isArray(entry.keys) ? entry.keys.map(String) : [], secondary_keys: Array.isArray(entry.secondary_keys) ? entry.secondary_keys.map(String) : [], extensions: entry.extensions && typeof entry.extensions === 'object' ? deepCopy(entry.extensions) : {} };
}
function createLorebook() {
    return { entries: [], extensions: {} };
}
function loreEntryIndex(entryId) {
    return state.loreEntryIds.indexOf(String(entryId || ''));
}
function loreEntry(entryId) {
    const index = loreEntryIndex(entryId);
    return index < 0 ? null : state.lorebook?.entries?.[index] || null;
}
function loreEntryLabel(entry, index = 0) {
    return String(entry?.name || entry?.comment || `Entry ${index + 1}`);
}
function isLoreContentEditCall(block) {
    return TEXT_EDIT_TOOLS.has(block?.name) && typeof block?.args?.field === 'string' && Boolean(parseLorebookContentField(block.args.field));
}
function lorePropertyLabel(property) {
    return String(property || '').replaceAll('_', ' ').replace(/\b\w/g, letter => letter.toUpperCase());
}
function loreValueText(value) {
    if (Array.isArray(value)) return value.join(', ');
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    if (value === undefined || value === null || value === '') return '(blank)';
    return String(value);
}
const LORE_FIELD_HELP = Object.freeze({
    name: 'A label for organizing this entry. It does not affect matching.',
    keys: 'Comma-separated trigger phrases, for example: tavern, inn, The Rusty Tankard. If any key matches recent chat text within the configured World Info scan depth, this entry activates.',
    constant: 'Always activate this entry; no key match is required.',
    content: 'Text added to the prompt when this entry activates.',
});
function setLoreProperty(object, property, value) {
    if (['enabled', 'constant'].includes(property)) value = value === true || String(value).toLowerCase() === 'true';
    if (property === 'keys') value = Array.isArray(value) ? value.map(String).filter(Boolean) : String(value || '').split(',').map(item => item.trim()).filter(Boolean);
    object[property] = value;
}
function updateLorebookProposalAfter() {
    if (!state.lorebookProposal) return;
    state.lorebookProposal.after = deepCopy(state.lorebook);
    state.lorebookProposal.afterIds = deepCopy(state.loreEntryIds);
    if (
        JSON.stringify(state.lorebookProposal.before) === JSON.stringify(state.lorebookProposal.after) &&
        JSON.stringify(state.lorebookProposal.beforeIds) === JSON.stringify(state.lorebookProposal.afterIds)
    ) state.lorebookProposal = null;
}
function hasPersistentMessageContent(message) {
    return Boolean(
        message?.text ||
        message?.attachments?.length ||
        message?.reasoning ||
        message?.raw ||
        message?.toolXml ||
        message?.toolResult ||
        message?.toolResultDisplay ||
        message?.diffs?.length ||
        message?.errors?.length ||
        message?.error
    );
}
function normalizeConversationMessages(messages) {
    const normalized = [];
    for (const message of Array.isArray(messages) ? messages : []) {
        message.attachments = normalizeImageAttachments(message.attachments);
        message.reasoningOpenOverride = normalizeReasoningOpenOverride(message.reasoningOpenOverride);
        const hadTransientState = Boolean(message.streaming || message.isThinking || message.toolStream);
        delete message.streaming;
        delete message.isThinking;
        delete message.toolStream;
        if (!hadTransientState || hasPersistentMessageContent(message) || message.role === 'user' || message.role === 'system') {
            normalized.push(message);
        }
    }
    return normalized;
}
function cardValuesFromCharacter() {
    return copyFieldValues(getValue);
}
function copyFieldValues(getter = liveValue) {
    return Object.fromEntries(FIELDS.map(({ id }) => [id, deepCopy(getter(id))]));
}
function flattenCardValues(value, fallback) {
    return Object.fromEntries(FIELDS.map(({ id }) => {
        const candidate = Object.hasOwn(value?.values || {}, id)
            ? value.values[id]
            : Object.hasOwn(value || {}, id)
                ? value[id]
                : value?.fields?.[id];
        const resolved = candidate ?? fallback[id];
        if (isCollection(id)) {
            const items = Array.isArray(resolved) ? resolved : [];
            return [id, items.map(normalizeLineEndings)];
        }
        if (isNumberField(id)) return [id, Math.max(0, Number(resolved) || 0)];
        return [id, normalizeLineEndings(resolved)];
    }));
}
function hasMeaningfulCardValues(values) {
    return FIELDS.some(({ id }) => {
        // Alternate greetings can survive a partial form overwrite, so they
        // are not enough evidence that the live card is intact.
        if (id === 'greetings') return false;
        const value = values?.[id];
        if (isCollection(id)) return Array.isArray(value) && value.some(item => String(item ?? '').trim());
        return typeof value === 'string' && value.trim().length > 0;
    });
}
function withoutPendingRecords(pendingMap) {
    if (!pendingMap) return pendingMap;
    return Object.fromEntries(Object.entries(pendingMap).map(([id, pending]) => {
        if (!pending || typeof pending !== 'object') return [id, pending];
        const { records, ...rest } = pending;
        return [id, rest];
    }));
}
// The result is stringified immediately, so it only needs a shallow copy of the
// parts that differ from live state instead of a structured clone of everything.
const CHECKPOINTS_PLACEHOLDER = '__cc_checkpoints_placeholder__';
const checkpointJsonCache = new WeakMap();
// Checkpoints never change after they are created, so each is stringified once and the
// cached text is spliced into every later save instead of re-walking up to 24 snapshots.
function checkpointJson(checkpoint) {
    let json = checkpointJsonCache.get(checkpoint);
    if (json === undefined) {
        json = JSON.stringify(checkpoint.state
            ? { ...checkpoint, state: { ...checkpoint.state, pending: withoutPendingRecords(checkpoint.state.pending) } }
            : checkpoint);
        checkpointJsonCache.set(checkpoint, json);
    }
    return json;
}
function workspaceSaveBody(avatarUrl) {
    const body = JSON.stringify({ avatar_url: avatarUrl, workspace: serializeWorkspace() });
    const token = JSON.stringify(CHECKPOINTS_PLACEHOLDER);
    const at = body.indexOf(token);
    return body.slice(0, at) + '[' + (state.checkpoints || []).map(checkpointJson).join(',') + ']' + body.slice(at + token.length);
}
function serializeWorkspace() {
    return {
        ...state,
        pending: withoutPendingRecords(state.pending),
        checkpoints: CHECKPOINTS_PLACEHOLDER,
        conversations: (state.conversations || []).map(conversation => ({
            ...conversation,
            messages: normalizeConversationMessages(conversation.messages),
        })),
    };
}
function createState(saved = null) {
    const liveValues = cardValuesFromCharacter();
    const liveBook = liveCharacterBook();
    const liveFlat = flattenCardValues(liveValues, {});
    const savedValues = saved?.version >= 2 ? flattenCardValues(saved, liveFlat) : null;
    const initialValues = !hasMeaningfulCardValues(liveFlat) && hasMeaningfulCardValues(savedValues)
        ? savedValues
        : liveFlat;
    const next = saved?.version >= 2 ? saved : { pending: {}, conversations: [], activeConversation: null, checkpoints: [], draft: '', draftAttachments: [], heights: {}, cardWidth: 60 };
    next.version = 3;
    next.masks = saved?.masks && typeof saved.masks === 'object' ? saved.masks : {};
    next.maskedValues = Array.isArray(saved?.maskedValues) ? saved.maskedValues.map(String).filter(Boolean) : [];
    const storedLoreProposal = saved?.lorebookProposal;
    const storedProposalIsComplete = storedLoreProposal
        && Array.isArray(storedLoreProposal.beforeIds)
        && Array.isArray(storedLoreProposal.afterIds)
        && JSON.stringify(saved?.lorebook) === JSON.stringify(storedLoreProposal.after)
        && JSON.stringify(saved?.loreEntryIds) === JSON.stringify(storedLoreProposal.afterIds);
    // The card save is debounced, while proposal state is persisted immediately.
    // If a reload lands between those operations, the complete stored proposal is
    // the newer source of truth and must not be replaced by the stale server card.
    const restoredBook = storedProposalIsComplete ? deepCopy(storedLoreProposal.after) : liveBook;
    next.values = initialValues;
    delete next.fields;
    delete next.greetings;
    delete next.examples;
    next.lorebook = restoredBook;
    next.loreEntryIds = storedProposalIsComplete
        ? storedLoreProposal.afterIds.map(String)
        : Array.isArray(saved?.loreEntryIds) && saved.loreEntryIds.length === (liveBook?.entries?.length || 0)
        ? saved.loreEntryIds.map(String)
        : (liveBook?.entries || []).map(() => uuidv4());
    next.lorebookProposal = storedProposalIsComplete
        ? storedLoreProposal
        : null;
    delete next.lorebookPending;
    next.expandedLoreEntries = Array.isArray(saved?.expandedLoreEntries) ? saved.expandedLoreEntries.filter(id => next.loreEntryIds.includes(id)) : [];
    next.pending ||= {};
    for (const [id, pending] of Object.entries(next.pending)) {
        // `records` was an unused copy of every complete before/after value. Older
        // workspaces can contain megabytes of these copies in both live state and
        // every checkpoint, so discard them during migration.
        delete pending.records;
        if (isCollection(id) && pending?.operations?.some(operation => operation?.index === undefined || operation?.index === null)) {
            delete next.pending[id];
            continue;
        }
        const liveValue = next.values[id];
        const expected = pending.applied ? pending.after : pending.before;
        if (JSON.stringify(liveValue) !== JSON.stringify(expected)) delete next.pending[id];
    }
    next.conversations ||= [];
    for (const conversation of next.conversations) {
        conversation.messages = normalizeConversationMessages(conversation.messages);
        conversation.referenceCards = normalizeReferenceCardIds(conversation.referenceCards);
        // A conversation without its own snapshots starts from the live card.
        // Existing snapshots are canonicalized too, or CRLF saved by an older
        // workspace looks like an edit to every line when compared with a textarea.
        const savedBaseline = conversation.baseline;
        const savedKnownCard = conversation.knownCard;
        conversation.baseline = flattenCardValues(savedBaseline || liveFlat, liveFlat);
        conversation.knownCard = flattenCardValues(savedKnownCard || conversation.baseline, conversation.baseline);
        conversation.baseline.__lorebook = deepCopy(savedBaseline?.__lorebook ?? next.lorebook);
        conversation.baseline.__loreEntryIds = deepCopy(savedBaseline?.__loreEntryIds ?? next.loreEntryIds);
        conversation.knownCard.__lorebook = deepCopy(savedKnownCard?.__lorebook ?? next.lorebook);
        conversation.knownCard.__loreEntryIds = deepCopy(savedKnownCard?.__loreEntryIds ?? next.loreEntryIds);
        delete conversation.pendingCardState;
    }
    delete next.baseline;
    next.activeConversation ||= next.conversations[0]?.id || null;
    next.checkpoints = Array.isArray(next.checkpoints)
        ? next.checkpoints.slice(0, MAX_CHECKPOINTS).map(checkpoint => {
            const checkpointState = {
                ...checkpoint.state,
                values: flattenCardValues(checkpoint.state, liveFlat),
            };
            compactPendingMap(checkpointState.pending);
            delete checkpointState.fields;
            delete checkpointState.greetings;
            delete checkpointState.examples;
            return { ...checkpoint, state: checkpointState, signature: cardSignature(checkpointState) };
        })
        : [];
    trimCheckpoints(next.checkpoints);
    next.heights ||= {};
    next.cardWidth ||= 60;
    next.cardSection = normalizeCardSection(next.cardSection);
    next.cardSectionScrollTops = Object.fromEntries(CARD_SECTIONS.map(section => [
        section.id,
        Math.max(0, Number(next.cardSectionScrollTops?.[section.id]) || 0),
    ]));
    // Custom instructions are account-global, not part of an avatar-keyed workspace.
    // Deliberately discard the obsolete workspace property without migrating it.
    delete next.customInstructions;
    next.draftAttachments = normalizeImageAttachments(next.draftAttachments);
    return next;
}
function compactPendingMap(pendingMap) {
    for (const pending of Object.values(pendingMap || {})) delete pending?.records;
    return pendingMap;
}
function serializedSize(value) {
    try {
        // JavaScript strings are UTF-16; using two bytes per code unit is a safe
        // in-memory estimate and avoids allocating another full-size Uint8Array.
        return JSON.stringify(value).length * 2;
    } catch {
        return Number.POSITIVE_INFINITY;
    }
}
function trimCheckpoints(checkpoints) {
    checkpoints.splice(MAX_CHECKPOINTS);
    let bytes = 0;
    let keep = 0;
    for (const checkpoint of checkpoints) {
        const size = serializedSize(checkpoint);
        if (keep && bytes + size > MAX_CHECKPOINT_BYTES) break;
        bytes += size;
        keep++;
    }
    checkpoints.splice(keep);
}
let workspaceSavePromise = Promise.resolve();
let workspaceSaveRunning = false;
let pendingWorkspaceSave = null;
const WORKSPACE_SAVE_RETRY_DELAYS = Object.freeze([500, 1500, 5000, 15000, 30000]);
function workspaceSaveRetryDelay(failureCount) {
    return WORKSPACE_SAVE_RETRY_DELAYS[Math.min(failureCount - 1, WORKSPACE_SAVE_RETRY_DELAYS.length - 1)];
}
function waitForWorkspaceSaveRetry(milliseconds) {
    return new Promise(resolve => setTimeout(resolve, milliseconds));
}
async function saveWorkspaceWithRetry(initialSave) {
    let save = initialSave;
    let failureCount = 0;
    while (true) {
        try {
            const response = await fetch('/api/character-designer/save', {
                method: 'POST',
                headers: getRequestHeaders(),
                body: save.body,
            });
            if (!response.ok) {
                const error = new Error(`Character Designer workspace save failed (${response.status})`);
                // Validation and authorization failures will not heal with retries.
                error.retryable = response.status >= 500 || response.status === 408 || response.status === 429;
                throw error;
            }
            persistWarningShown = false;
            return;
        } catch (error) {
            if (error?.retryable === false) throw error;
            failureCount++;
            console.error('Character card editor: could not persist the workspace; retrying.', error);
            if (!persistWarningShown) {
                persistWarningShown = true;
                toastr.error('Editor changes could not be saved yet. The Character Designer will keep retrying.', 'Character card editor');
            }
            await waitForWorkspaceSaveRetry(workspaceSaveRetryDelay(failureCount));
            // A newer snapshot for the same character supersedes the failed one.
            // Saves for another character must remain queued until this one lands.
            if (pendingWorkspaceSave?.avatarUrl === save.avatarUrl) {
                save = pendingWorkspaceSave;
                pendingWorkspaceSave = null;
            }
        }
    }
}
function startWorkspaceSaveLoop() {
    if (workspaceSaveRunning || !pendingWorkspaceSave) return;
    workspaceSaveRunning = true;
    workspaceSavePromise = (async () => {
        while (pendingWorkspaceSave) {
            const save = pendingWorkspaceSave;
            pendingWorkspaceSave = null;
            await saveWorkspaceWithRetry(save);
        }
    })().catch(error => {
        console.error('Character card editor: could not persist the workspace.', error);
        if (!persistWarningShown) {
            persistWarningShown = true;
            toastr.error('Editor changes could not be saved to the Character Designer workspace file.', 'Character card editor');
        }
    }).finally(() => {
        workspaceSaveRunning = false;
        startWorkspaceSaveLoop();
    });
}
function persistWorkspace() {
    if (!state || !workspaceAvatarUrl) return workspaceSavePromise;
    renderCardChangeNotice();
    // Capture state and its owning avatar together. The user may switch characters
    // before an older request completes, but that must never retarget this payload.
    pendingWorkspaceSave = {
        avatarUrl: workspaceAvatarUrl,
        body: workspaceSaveBody(workspaceAvatarUrl),
    };
    startWorkspaceSaveLoop();
    return workspaceSavePromise;
}
const persist = debounce(persistWorkspace, 500);
function snapshot() { return deepCopy({ values: state.values, lorebook: state.lorebook, loreEntryIds: state.loreEntryIds, lorebookProposal: state.lorebookProposal, expandedLoreEntries: state.expandedLoreEntries, pending: state.pending, masks: state.masks, maskedValues: state.maskedValues, conversations: state.conversations, activeConversation: state.activeConversation, draft: state.draft, draftAttachments: state.draftAttachments, heights: state.heights, cardWidth: state.cardWidth }); }
function snapshotSize(value) {
    if (!value || typeof value !== 'object') return 0;
    if (!historySizeCache.has(value)) historySizeCache.set(value, serializedSize(value));
    return historySizeCache.get(value);
}
function pushHistory(stack, value) {
    stack.push(value);
    let bytes = stack.reduce((total, entry) => total + snapshotSize(entry), 0);
    while (stack.length > MAX_HISTORY || (stack.length > 1 && bytes > MAX_HISTORY_BYTES)) {
        bytes -= snapshotSize(stack.shift());
    }
}
function record(value = snapshot()) {
    pushHistory(undo, value);
    redo = [];
    return value;
}
function compactSignature(value) { return String(getStringHash(JSON.stringify(value))); }
// A checkpoint only ever restores card state, so it deliberately drops the conversation
// history. Keeping it would store MAX_CHECKPOINTS copies of every message and reasoning
// trace beside the live workspace file.
function cardSnapshot(value) { return { values: value?.values, lorebook: value?.lorebook, loreEntryIds: value?.loreEntryIds, lorebookProposal: value?.lorebookProposal, expandedLoreEntries: value?.expandedLoreEntries, pending: value?.pending, masks: value?.masks, maskedValues: value?.maskedValues }; }
function cardSignature(value) { return compactSignature([value.values, value.lorebook, value.loreEntryIds, value.lorebookProposal, value.pending]); }
/** @param {{signature?: string}} [options] `signature` must come from cardSignature, not snapshotSignature. */
function checkpoint(label, value = snapshot(), content = '', { signature = null } = {}) {
    // Always copied, never aliased: `value` is usually the caller's undo entry, and a
    // checkpoint has to keep reading the card as it was even after that entry is restored.
    const saved = deepCopy(cardSnapshot(value));
    const savedSignature = signature ?? cardSignature(saved);
    if (state.checkpoints[0]?.signature === savedSignature) return;
    state.checkpoints.unshift({ id: uuidv4(), created: Date.now(), label, content: String(content || ''), signature: savedSignature, state: saved });
    trimCheckpoints(state.checkpoints);
    // Destructive boundaries are deliberately persisted immediately so a crash
    // after the following mutation still leaves a recovery point.
    persistWorkspace();
}
function changeContent(removed, added) {
    const sections = [];
    if (removed) sections.push(`Removed:\n${removed}`);
    if (added) sections.push(`Added:\n${added}`);
    return sections.join('\n\n') || '(blank)';
}
function backupContentHtml(content) {
    const chunks = String(content || '').split(/\n\n(?=(?:Removed|Added):\n)/);
    return chunks.map(chunk => {
        if (chunk.startsWith('Removed:\n')) return `<span class="cc-backup-remove">\u2212 ${escapeHtml(chunk.slice(9))}</span>`;
        if (chunk.startsWith('Added:\n')) return `<span class="cc-backup-add">+ ${escapeHtml(chunk.slice(7))}</span>`;
        return `<span>${escapeHtml(chunk)}</span>`;
    }).join('');
}
function writeWorkspaceToCard() {
    for (const { id } of FIELDS) setCardValue(id, state.values[id]);
    writeLorebookToCard();
    saveEditorCharacterDebounced();
}
function workspaceMatchesCard() {
    return FIELDS.every(({ id }) => JSON.stringify(state.values[id]) === JSON.stringify(getValue(id)))
        && JSON.stringify(state.lorebook) === JSON.stringify(liveCharacterBook());
}
function restoreSnapshot(next) { collectionDrafts.clear(); Object.assign(state, deepCopy(next)); writeWorkspaceToCard(); render(); persist(); }
function customInstructionsValue() { return accountStorage.getItem(CHARACTER_DESIGNER_INSTRUCTIONS_KEY) || ''; }
function isCustomInstructionsOpen() { return Boolean(activeCustomInstructionsPopup); }
async function closeCustomInstructionsPopup({ restoreFocus = false } = {}) {
    const button = $('#cc-editor-custom-instructions-button');
    const popup = activeCustomInstructionsPopup;
    if (!popup || !button) return;
    activeCustomInstructionsPopup = null;
    await popup.completeCancelled();
    if (restoreFocus) button.focus();
}
async function openCustomInstructionsPopup() {
    if (!state) return;
    const button = $('#cc-editor-custom-instructions-button');
    if (!button) return;
    const content = document.createElement('div');
    content.className = 'cc-editor-custom-instructions-popup';
    content.innerHTML = `<h3>Custom Instructions</h3><p>Applied to every editor reply. Use this for rules like "don't make edits until I say so."</p><textarea id="cc-editor-custom-instructions-input" class="text_pole" rows="12" placeholder="Optional instructions for the editor model..."></textarea>`;
    const input = content.querySelector('#cc-editor-custom-instructions-input');
    input.value = customInstructionsValue();
    input.addEventListener('input', event => commitCustomInstructions(event.target.value));
    let popup;
    const closeOnOutsidePointer = event => {
        const bounds = popup.dlg.getBoundingClientRect();
        const outside = event.clientX < bounds.left
            || event.clientX > bounds.right
            || event.clientY < bounds.top
            || event.clientY > bounds.bottom;
        if (outside) void closeCustomInstructionsPopup();
    };
    popup = new Popup(content, POPUP_TYPE.DISPLAY, '', {
        wider: true,
        leftAlign: true,
        allowVerticalScrolling: true,
        animation: 'fast',
        onOpen: () => {
            button.setAttribute('aria-expanded', 'true');
            requestAnimationFrame(() => {
                input.focus();
                input.setSelectionRange(input.value.length, input.value.length);
            });
        },
        onClose: () => {
            document.removeEventListener('pointerdown', closeOnOutsidePointer, true);
            button.setAttribute('aria-expanded', 'false');
            activeCustomInstructionsPopup = null;
            renderCustomInstructions();
        },
    });
    activeCustomInstructionsPopup = popup;
    const popupResult = popup.show();
    document.addEventListener('pointerdown', closeOnOutsidePointer, true);
    try {
        await popupResult;
    } finally {
        document.removeEventListener('pointerdown', closeOnOutsidePointer, true);
    }
}
async function toggleCustomInstructionsPopup() {
    if (isCustomInstructionsOpen()) await closeCustomInstructionsPopup({ restoreFocus: true });
    else await openCustomInstructionsPopup();
}
function renderCustomInstructions() {
    const button = $('#cc-editor-custom-instructions-button');
    if (!button) return;
    const active = Boolean(customInstructionsValue().trim());
    button.disabled = !state;
    button.classList.toggle('active', active);
    button.title = `${active ? 'Edit' : 'Add'} editor custom instructions`;
}
function commitCustomInstructions(value) {
    if (!state) return;
    accountStorage.setItem(CHARACTER_DESIGNER_INSTRUCTIONS_KEY, String(value ?? ''));
    renderCustomInstructions();
}
function referenceCardDescription(character) {
    const description = String(libraryCharacterValue(character, 'description') || '').replace(/\s+/g, ' ').trim();
    return description.slice(0, 560).trimEnd() || 'No description.';
}
function renderReferenceOptions() {
    const container = $('#cc-editor-reference-options');
    const query = $('#cc-editor-reference-search').value.trim().toLowerCase();
    const activeId = cardId(currentCharacter());
    const available = characters
        .filter(character => cardId(character) && cardId(character) !== activeId)
        .filter(character => !query || String(character?.name || '').toLowerCase().includes(query) || referenceCardDescription(character).toLowerCase().includes(query));
    container.innerHTML = available.map(character => {
        const id = cardId(character);
        const avatar = character.avatar && character.avatar !== 'none' ? getThumbnailUrl('avatar', character.avatar) : default_avatar;
        return `<label class="cc-reference-option" data-card-id="${escapeHtml(id)}">
            <input type="checkbox" ${referencePickerSelection.has(id) ? 'checked' : ''}>
            <span class="avatar"><img src="${escapeHtml(avatar)}" alt="${escapeHtml(character.name || 'Character')}"></span>
            <span class="cc-reference-option-copy"><strong>${escapeHtml(character.name || 'Character')}</strong><small>${escapeHtml(referenceCardDescription(character))}</small></span>
        </label>`;
    }).join('') || '<div class="cc-reference-empty">No matching characters.</div>';
    container.querySelectorAll('.cc-reference-option input').forEach(input => input.addEventListener('change', () => {
        const id = input.closest('.cc-reference-option').dataset.cardId;
        if (input.checked) referencePickerSelection.add(id);
        else referencePickerSelection.delete(id);
    }));
}
function renderReferencePicker() {
    const button = $('#cc-editor-add-references');
    const count = $('#cc-editor-reference-count');
    const references = normalizeReferenceCardIds(activeConversation()?.referenceCards);
    button.disabled = Boolean(activeGenerationController);
    button.title = references.length ? `Manage ${references.length} reference card${references.length === 1 ? '' : 's'}` : 'Add reference cards';
    count.textContent = String(references.length);
    count.hidden = !references.length;
    if (!$('#cc-editor-reference-menu').hidden) renderReferenceOptions();
}
function closeReferencePicker({ restoreFocus = false } = {}) {
    const menu = $('#cc-editor-reference-menu');
    const button = $('#cc-editor-add-references');
    menu.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    referencePickerSelection = null;
    if (restoreFocus) button.focus();
}
function openReferencePicker() {
    const menu = $('#cc-editor-reference-menu');
    const button = $('#cc-editor-add-references');
    const search = $('#cc-editor-reference-search');
    referencePickerSelection = new Set(normalizeReferenceCardIds(activeConversation()?.referenceCards));
    search.value = '';
    menu.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    renderReferenceOptions();
    search.focus({ preventScroll: true });
}
function commitReferencePicker() {
    const references = normalizeReferenceCardIds([...referencePickerSelection]);
    if (JSON.stringify(activeConversation()?.referenceCards || []) !== JSON.stringify(references)) {
        record();
        ensureConversation().referenceCards = references;
        persist();
    }
    closeReferencePicker({ restoreFocus: true });
    renderReferencePicker();
}
function fieldLabel(id, index = null) {
    const label = fieldById.get(id)?.label || id;
    if (!isCollection(id) || index === null) return label;
    return `${id === 'examples' ? 'Example' : 'Greeting'} ${Number(index) + 1}`;
}
function collectionItemValue(values, index) {
    return String(Array.isArray(values) ? values[Number(index)] ?? '' : '');
}
function activeConversation() { return state.conversations.find(conversation => conversation.id === state.activeConversation) || null; }
function currentCardValues() {
    return { ...copyFieldValues(), __lorebook: deepCopy(state.lorebook), __loreEntryIds: deepCopy(state.loreEntryIds) };
}
function initializeConversationCardState(conversation) {
    const current = currentCardValues();
    conversation.baseline = deepCopy(current);
    conversation.knownCard = deepCopy(current);
    delete conversation.pendingCardState;
    return conversation;
}
function ensureConversation() {
    let conversation = activeConversation();
    if (!conversation) {
        conversation = initializeConversationCardState({ id: uuidv4(), created: Date.now(), messages: [] });
        state.conversations.unshift(conversation);
        state.activeConversation = conversation.id;
    }
    return conversation;
}
function effectiveValue(id) { return state.pending[id]?.after ?? state.values[id]; }
function liveValue(id) { return state.values[id]; }
function autoSize(element, manual = false, shrink = true) {
    if (!(element instanceof HTMLTextAreaElement)) return;
    const pending = pendingAutoSizes.get(element);
    pendingAutoSizes.set(element, {
        manual: manual || pending?.manual || false,
        shrink: shrink || pending?.shrink || false,
    });
    if (autoSizeFrame) return;
    autoSizeFrame = requestAnimationFrame(() => {
        autoSizeFrame = 0;
        const queued = [...pendingAutoSizes]
            .filter(([textarea]) => textarea.isConnected)
            .map(([textarea, options]) => {
                const width = textarea.clientWidth;
                const key = `${textarea.value}\0${width}\0${options.manual}\0${window.innerHeight}`;
                const cached = autoSizeCache.get(textarea);
                // morphdom keeps the textarea node but removes its runtime inline
                // height when the freshly rendered markup has no style attribute.
                // A value/width-only cache hit would then leave it at the CSS
                // one-line minimum until the user types or changes sections.
                const changed = cached?.key !== key
                    || cached.height !== textarea.style.height
                    || cached.overflowY !== textarea.style.overflowY;
                return changed ? { textarea, ...options, key } : null;
            })
            .filter(Boolean);
        pendingAutoSizes.clear();
        if (!queued.length) return;
        const scrollers = new Map();
        for (const { textarea } of queued) {
            // A card textarea can have two independently scrolling ancestors: its
            // capped code-field wrapper and the complete card pane. Resizing after a
            // newline briefly collapses the textarea and can reset either ancestor.
            for (const scroller of [
                textarea.closest('.cc-code-field'),
                textarea.closest('.cc-editor-card, .cc-editor-messages'),
            ]) {
                if (scroller && !scrollers.has(scroller)) scrollers.set(scroller, scroller.scrollTop);
            }
        }
        // A full measurement is needed on render, resize, and blur so a field can
        // shrink. While typing, keep the existing height and only grow when content
        // actually overflows it; most keystrokes then perform no style writes.
        queued.filter(({ shrink }) => shrink).forEach(({ textarea }) => {
            textarea.style.height = 'auto';
            textarea.style.overflowY = 'hidden';
        });
        const measurements = queued.map(({ textarea, manual, shrink, key }) => {
            // The field wrapper caps and scrolls the complete editor (gutter and
            // text together). Keep the textarea itself at its full content height.
            const logicalCap = textarea.classList.contains('cc-field-input')
                ? Number.POSITIVE_INFINITY
                : manual ? Math.floor(window.innerHeight * .95) : MAX_FIELD_HEIGHT();
            // Some controls (notably the composer) have a smaller CSS max-height
            // than the general editor cap. Use the rendered cap so overflow is
            // enabled as soon as CSS stops the textarea from growing.
            const cssCap = textarea.classList.contains('cc-field-input')
                ? Number.POSITIVE_INFINITY
                : Number.parseFloat(getComputedStyle(textarea).maxHeight);
            const cap = Number.isFinite(cssCap) ? Math.min(logicalCap, cssCap) : logicalCap;
            return { textarea, cap, key, shrink, scrollHeight: textarea.scrollHeight, currentHeight: textarea.clientHeight };
        });
        measurements.forEach(({ textarea, cap, key, shrink, scrollHeight, currentHeight }) => {
            // Preserve the composer's intended one-line height.
            const minimumHeight = textarea.id === 'cc-editor-composer' ? 36 : 28;
            const measuredHeight = Math.min(Math.max(scrollHeight, minimumHeight), cap);
            const height = shrink ? measuredHeight : Math.max(currentHeight, measuredHeight);
            const overflowY = scrollHeight > cap ? 'auto' : 'hidden';
            const heightStyle = `${height}px`;
            if (textarea.style.height !== heightStyle) textarea.style.height = heightStyle;
            if (textarea.style.overflowY !== overflowY) textarea.style.overflowY = overflowY;
            autoSizeCache.set(textarea, {
                key,
                height: textarea.style.height,
                overflowY: textarea.style.overflowY,
            });
        });
        // Measuring a long textarea briefly changes its layout height. Firefox may
        // otherwise move the pane's scroll anchor during that read/write cycle.
        for (const [scroller, scrollTop] of scrollers) scroller.scrollTop = scrollTop;
        // A freshly rendered tab sizes its textareas on this frame. Measure wrapped
        // line geometry only after those heights are final; otherwise the initial
        // timer and ResizeObserver race and the gutter visibly corrects itself later.
        for (const { textarea } of measurements) {
            if (textarea.classList.contains('cc-field-input') && textarea.dataset.lineNumbersReady !== 'true') {
                pendingLineNumberUpdates.add(textarea);
                syncLineNumberCount(textarea);
                textarea.dataset.lineNumbersReady = 'true';
            }
        }
        if (pendingLineNumberUpdates.size) {
            clearTimeout(lineNumberTimer);
            flushLineNumberUpdates();
        }
    });
}
function asText(value) { return Array.isArray(value) ? value.join('\n\n') : String(value ?? ''); }
function lineNumberGutter(value) {
    const lineCount = Math.max(1, normalizeLineEndings(value).split('\n').length);
    const numbers = Array.from({ length: lineCount }, (_, index) => `<span>${index + 1}</span>`).join('');
    return `<div class="cc-line-numbers" aria-hidden="true">${numbers}</div>`;
}
function fieldEditorValue(input) {
    return input instanceof HTMLTextAreaElement ? input.value : input.innerText.replaceAll('\r\n', '\n');
}
const wrappedLineHeightCaches = new Map();
function measureWrappedLineHeights(input, lines) {
    if (!input.clientWidth) return null;
    const style = getComputedStyle(input);
    const lineHeight = Number.parseFloat(style.lineHeight) || Number.parseFloat(style.fontSize) * 1.6;
    // Use the browser's textarea wrapping algorithm instead of estimating glyph
    // widths. Markdown punctuation, tabs, whitespace, and word-boundary wrapping
    // can all produce a different row count than a canvas-width approximation.
    // Wrapped height depends only on the line text and the textarea's width and
    // typography, so unchanged lines reuse their last measurement.
    const signature = [input.clientWidth, style.paddingLeft, style.paddingRight, style.whiteSpace, style.overflowWrap, style.wordBreak, style.font, style.letterSpacing, style.lineHeight, style.tabSize].join('|');
    let wrappedLineHeightCache = wrappedLineHeightCaches.get(signature);
    if (!wrappedLineHeightCache || wrappedLineHeightCache.size > 5000) wrappedLineHeightCaches.set(signature, wrappedLineHeightCache = new Map());
    if (wrappedLineHeightCaches.size > 12) wrappedLineHeightCaches.delete(wrappedLineHeightCaches.keys().next().value);
    const missing = [...new Set(lines.filter(line => !wrappedLineHeightCache.has(line)))];
    if (!missing.length) return lines.map(line => wrappedLineHeightCache.get(line));
    const measurementRoot = document.createElement('div');
    measurementRoot.setAttribute('aria-hidden', 'true');
    Object.assign(measurementRoot.style, {
        position: 'fixed',
        left: '-100000px',
        top: '0',
        width: '0',
        height: '0',
        overflow: 'hidden',
        visibility: 'hidden',
        pointerEvents: 'none',
    });
    const mirrors = missing.map(line => {
        const mirror = document.createElement('textarea');
        mirror.wrap = 'soft';
        mirror.tabIndex = -1;
        mirror.value = line || ' ';
        Object.assign(mirror.style, {
            boxSizing: 'border-box',
            display: 'block',
            width: `${input.clientWidth}px`,
            height: '0',
            minHeight: '0',
            maxHeight: 'none',
            margin: '0',
            padding: `0 ${style.paddingRight} 0 ${style.paddingLeft}`,
            border: '0',
            overflow: 'hidden',
            resize: 'none',
            whiteSpace: style.whiteSpace,
            overflowWrap: style.overflowWrap,
            wordBreak: style.wordBreak,
            font: style.font,
            letterSpacing: style.letterSpacing,
            lineHeight: style.lineHeight,
            tabSize: style.tabSize,
        });
        measurementRoot.append(mirror);
        return mirror;
    });
    document.body.append(measurementRoot);
    const heights = mirrors.map(mirror => Math.max(lineHeight, mirror.scrollHeight));
    measurementRoot.remove();
    return heights;
}
function syncLineNumberCount(input) {
    const gutter = input.closest('.cc-field-body')?.querySelector('.cc-line-numbers');
    if (!gutter) return null;
    const lines = normalizeLineEndings(fieldEditorValue(input)).split('\n');
    const lineCount = Math.max(1, lines.length);
    if (gutter.childElementCount !== lineCount) {
        const scroller = input.closest('.cc-code-field');
        const scrollTop = scroller?.scrollTop;
        while (gutter.childElementCount < lineCount) {
            const number = document.createElement('span');
            number.textContent = String(gutter.childElementCount + 1);
            gutter.append(number);
        }
        while (gutter.childElementCount > lineCount) gutter.lastElementChild.remove();
        // Updating the grid sibling changes its intrinsic height. Keep the viewport
        // stable instead of letting that reflow move a long field back to its start.
        if (scroller) scroller.scrollTop = scrollTop;
    }
    return { input, gutter, lines };
}
function flushLineNumberUpdates() {
    lineNumberTimer = 0;
    const entries = [...pendingLineNumberUpdates]
        .filter(input => input.isConnected)
        .map(syncLineNumberCount)
        .filter(Boolean)
        .map(entry => ({ ...entry, heights: measureWrappedLineHeights(entry.input, entry.lines) }))
        // A mobile pane or preparing drawer can be connected but have zero width.
        // Keep the last good geometry until the pane becomes visible and explicitly
        // schedules another measurement instead of resetting every row to 1.6em.
        .filter(entry => entry.heights !== null);
    pendingLineNumberUpdates.clear();
    const scrollers = new Map();
    for (const { input } of entries) {
        const scroller = input.closest('.cc-code-field');
        if (scroller && !scrollers.has(scroller)) scrollers.set(scroller, scroller.scrollTop);
    }
    for (const { gutter, heights } of entries) {
        [...gutter.children].forEach((number, index) => {
            number.style.height = heights[index] ? `${heights[index]}px` : '';
        });
    }
    for (const [scroller, scrollTop] of scrollers) scroller.scrollTop = scrollTop;
}
function scheduleLineNumberUpdate(input, { immediate = false } = {}) {
    if (!(input instanceof HTMLElement)) return;
    // Pending diffs mix two revisions in one inline flow, so their gutters are
    // deliberately hidden until resolution and do not need wrapped-line work.
    if (input.classList.contains('cc-pending-field')) return;
    pendingLineNumberUpdates.add(input);
    // Keep the inexpensive logical line count current while typing. Wrapped-line
    // geometry waits for a short pause, avoiding a full DOM measurement per key.
    syncLineNumberCount(input);
    clearTimeout(lineNumberTimer);
    lineNumberTimer = setTimeout(flushLineNumberUpdates, immediate ? 0 : 80);
}
function indexPendingChanges(parts) {
    // Transcript messages may each contain many historical diffs. Index the live
    // changes once so rendering their pending state is linear rather than quadratic.
    const index = new Map();
    for (const change of parts.filter(part => part.type === 'hunk').flatMap(hunkChanges)) {
        let additions = index.get(change.removed);
        if (!additions) index.set(change.removed, additions = new Set());
        additions.add(change.added);
    }
    return index;
}
function diffIsPending(diff) {
    const current = state.pending[diff.field];
    if (!current) return false;
    const beforeText = asText(current.before);
    const afterText = asText(current.after);
    const cached = pendingChangeIndexCache.get(current);
    const unresolved = cached?.before === beforeText && cached?.after === afterText
        ? cached.index
        : indexPendingChanges(pendingDiffParts(current));
    if (unresolved !== cached?.index) pendingChangeIndexCache.set(current, { before: beforeText, after: afterText, index: unresolved });
    return pendingDiffParts(diff)
        .filter(part => part.type === 'hunk')
        .flatMap(hunkChanges)
        .some(proposed => unresolved.get(proposed.removed)?.has(proposed.added));
}
function lorebookDiffIsPending(diff) {
    const proposal = state.lorebookProposal;
    if (!proposal) return false;
    if (diff.proposalId) return diff.proposalId === proposal.id;
    // Legacy saved messages predate proposal IDs. Only keep the most recent exact
    // snapshot active; an unrelated later lorebook proposal must not reactivate it.
    return JSON.stringify(diff.after) === JSON.stringify(proposal.after)
        && JSON.stringify(diff.afterIds) === JSON.stringify(proposal.afterIds);
}
function lorebookDiffOperations(diff) {
    const operations = [];
    const beforeIds = diff?.beforeIds || [];
    const afterIds = diff?.afterIds || [];
    const beforeEntries = diff?.before?.entries || [];
    const afterEntries = diff?.after?.entries || [];
    for (const entryId of new Set([...beforeIds, ...afterIds])) {
        const beforeIndex = beforeIds.indexOf(entryId);
        const afterIndex = afterIds.indexOf(entryId);
        const beforeEntry = beforeEntries[beforeIndex];
        const afterEntry = afterEntries[afterIndex];
        if (beforeIndex < 0) {
            operations.push({ operation: 'insert', content: `Entry: ${loreEntryLabel(afterEntry, afterIndex)}` });
            continue;
        }
        if (afterIndex < 0) {
            operations.push({ find: `Entry: ${loreEntryLabel(beforeEntry, beforeIndex)}`, replace: '' });
            continue;
        }
        for (const property of ['name', 'keys', 'constant', 'content']) {
            const before = lorePropertyText(property, beforeEntry?.[property]);
            const after = lorePropertyText(property, afterEntry?.[property]);
            if (before === after) continue;
            const prefix = `${loreEntryLabel(afterEntry, afterIndex)} ${lorePropertyLabel(property)}`;
            operations.push({ find: `${prefix}: ${before}`, replace: `${prefix}: ${after}` });
        }
    }
    return operations;
}
function diffHtml(pending) {
    if (pending.lorebook) {
        const operations = lorebookDiffOperations(pending);
        const content = operations.length
            ? operations.map(proposalDiffHtml).join('')
            : `<span>${escapeHtml(lorebookChangeSummary(pending))}</span>`;
        if (!lorebookDiffIsPending(pending)) return `<div class="cc-diff-jump cc-diff-resolved">${content}</div>`;
        return `<button class="cc-diff-jump" data-lorebook type="button">${content}</button>`;
    }
    const proposals = pending.operations?.length ? pending.operations : [{ label: fieldById.get(pending.field)?.label || pending.field, find: asText(pending.before), replace: asText(pending.after) }];
    const content = proposals.map(proposalDiffHtml).join('');
    if (!diffIsPending(pending)) return `<div class="cc-diff-jump cc-diff-resolved">${content}</div>`;
    return `<button class="cc-diff-jump" data-field="${pending.field}" type="button">${content}</button>`;
}
function compactToolText(value, emptyText) {
    const text = String(value ?? '');
    if (!text) return emptyText;
    const firstLine = text.split('\n')[0];
    return firstLine + (text.includes('\n') ? '…' : '');
}
function proposalDiffHtml(proposal) {
    if (proposal?.operation === 'insert') return `<span class="cc-add">+ ${escapeHtml(compactToolText(proposal.content, 'empty'))}</span>`;
    if (proposal?.operation === 'delete-span') {
        const from = compactToolText(proposal.from, 'empty');
        const until = compactToolText(proposal.until, 'empty');
        return `<span class="cc-remove">- ${escapeHtml(`${from} … before ${until}`)}</span>`;
    }
    const replace = compactToolText(proposal?.replace, 'empty');
    const find = compactToolText(proposal?.find, 'empty');
    return `<span class="cc-remove">- ${escapeHtml(find)}</span><span class="cc-add">+ ${escapeHtml(replace)}</span>`;
}
function failedEditHtml(error) {
    const hasVisibleProposal = error?.proposal && (
        error.proposal.operation === 'insert' ||
        error.proposal.operation === 'delete-span' ||
        Object.hasOwn(error.proposal, 'find') ||
        Object.hasOwn(error.proposal, 'replace')
    );
    const proposal = hasVisibleProposal ? `<div class="cc-failed-diff">${proposalDiffHtml(error.proposal)}</div>` : '';
    return `${proposal}<div class="cc-tool-error-text">${escapeHtml(error?.detail || error?.message || 'The tool call could not be validated.')}</div>`;
}
function joinedLabels(labels) {
    const unique = [...new Set(labels.map(label => String(label || '').trim()).filter(Boolean))];
    if (unique.length < 2) return unique[0] || '';
    if (unique.length === 2) return `${unique[0]} and ${unique[1]}`;
    return `${unique.slice(0, -1).join(', ')}, and ${unique.at(-1)}`;
}
function toolCallActionText(call) {
    const name = String(call?.name || call?.tool_call?.tool || '').trim();
    if (!name) return '';
    if (name === 'random_keywords') return 'Selected random keywords';
    if (name === 'set_avatar_from_attachment') return 'Set the avatar';
    if (name === 'set_name') return 'Set the name';
    const args = call?.args || call?.tool_call?.args || {};
    const rawLabel = String(args.field || '').trim();
    const label = name.includes('lorebook') ? 'Character Book' : resolveToolField(rawLabel)?.label || rawLabel || 'an unknown section';
    return `${name.startsWith('read_') ? 'Read' : 'Edited'} ${label}`;
}
function toolCallSummaryText(text) {
    const actions = parseCharacterDesignerToolCalls(text).calls
        .filter(call => !call.error)
        .map(toolCallActionText)
        .filter(Boolean);
    if (!actions.length) return 'Using card tools\u2026';
    return `${actions.join('; ')}.`;
}
function toolCallSummaryHtml(call, className = 'cc-tool-call-summary') {
    const summary = toolCallActionText(call) || 'Using card tools\u2026';
    return `<div class="${className}"><i class="fa-solid fa-wrench" aria-hidden="true"></i><span>${escapeHtml(summary)}</span></div>`;
}
function streamingToolHtml(text) {
    return `<div class="cc-tool-stream"><i class="fa-solid fa-wrench" aria-hidden="true"></i><span>${escapeHtml(toolCallSummaryText(text))}</span></div>`;
}
// Keep tool indicators in the same order as the model's response. Rendering from
// the raw response is important here: message.text intentionally removes XML and
// therefore cannot tell whether a call was in the middle of, or after, the prose.
function messageTextContentsHtml(message) {
    const fallbackText = message.text || '';
    if (message.role !== 'assistant') return formattedMessageText(fallbackText, message.role);

    const source = rawMessageText(message);
    const parsed = parseCharacterDesignerToolCalls(source);
    const toolSegments = parsed.parsed.segments.filter(segment => segment.type === 'tool');
    const validToolSegments = toolSegments.filter(segment => segment.tool_call && !segment.parse_error);
    if (!validToolSegments.length) {
        return `${formattedMessageText(fallbackText, message.role)}${message.streaming && message.toolStream ? streamingToolHtml(message.toolStream) : ''}`;
    }
    const contents = parsed.parsed.segments.map(segment => {
        if (segment.type === 'text') return formattedMessageText(segment.text, message.role);
        if (!segment.tool_call || segment.parse_error) return '';
        const toolSummary = toolCallSummaryHtml({
            name: segment.tool_call.tool,
            args: segment.tool_call.args,
            continue: segment.tool_call.continue,
            xml: segment.raw_xml,
        }, message.streaming ? 'cc-tool-stream' : 'cc-tool-call-summary');
        return toolSummary;
    });
    const incomplete = toolSegments.find(segment => !segment.tool_call || segment.parse_error);
    if (message.streaming && incomplete) {
        const name = incomplete.detected_tool_name || incomplete.tool_call?.tool;
        contents.push(`<div class="cc-tool-stream"><i class="fa-solid fa-wrench" aria-hidden="true"></i><span>${escapeHtml(name ? `Calling ${name}\u2026` : 'Using card tools\u2026')}</span></div>`);
    }
    return contents.join('');
}
function streamedToolText(text, toolParse = null) {
    const source = String(text || '');
    const firstCall = (toolParse || parseCharacterDesignerToolCalls(source)).calls[0];
    return firstCall ? source.slice(firstCall.start) : '';
}
function streamedProse(text, toolParse = null) {
    const source = String(text || '');
    const scopedTools = toolParse || parseCharacterDesignerToolCalls(source);
    return scopedTools.parsed.segments
        .filter(segment => segment.type === 'text')
        .map(segment => segment.text)
        .join('')
        .trim();
}
function collectionControl(id) {
    const pending = state.pending[id];
    const values = Array.isArray(effectiveValue(id)) ? effectiveValue(id) : [];
    const beforeValues = Array.isArray(pending?.before) ? pending.before : [];
    const singular = id === 'examples' ? 'Example' : 'Greeting';
    const storedCount = Math.max(values.length, beforeValues.length, id === 'greetings' ? 1 : 0);
    const count = storedCount + (collectionDrafts.has(id) ? 1 : 0);
    return `<div class="cc-collection">${Array.from({ length: count }, (_, index) => {
        const value = collectionItemValue(values, index);
        const beforeValue = collectionItemValue(beforeValues, index);
        const body = pending && beforeValue !== value
            ? `<div class="cc-field-body cc-code-field has-pending" data-field="${id}" data-index="${index}">${lineNumberGutter(value)}${pendingFieldControl({ field: id, before: beforeValue, after: value }, { index, parts: collectionPendingDiffParts(pending, index) })}</div>`
            : `<div class="cc-field-body cc-code-field">${lineNumberGutter(value)}<textarea class="text_pole cc-field-input" data-field="${id}" data-index="${index}" rows="1" wrap="soft">${escapeHtml(value)}</textarea></div>`;
        return `<div class="cc-collection-row"><div class="cc-collection-row-header"><span>${fieldLabel(id, index)}</span><div class="cc-collection-controls"><button class="cc-delete menu_button menu_button_icon" data-collection-action="delete" title="Delete ${singular.toLowerCase()}" type="button"><i class="fa-solid fa-trash-can"></i></button>${fieldTokenCounterHtml(id, index)}</div></div>${body}</div>`;
    }).join('')}</div>`;
}
function valueFromText(id, text) {
    if (!isCollection(id)) return text;
    return id === 'examples' ? splitExamples(text) : [text];
}
function pendingDiffParts(pending) {
    const beforeText = asText(pending.before);
    const afterText = asText(pending.after);
    const cached = pending && typeof pending === 'object' ? pendingDiffCache.get(pending) : null;
    if (cached?.before === beforeText && cached?.after === afterText) return cached.parts;
    const parts = computeCharacterCardDiff(beforeText, afterText);
    if (pending && typeof pending === 'object') pendingDiffCache.set(pending, { before: beforeText, after: afterText, parts });
    return parts;
}
function collectionPendingDiffParts(pending, index) {
    const before = collectionItemValue(pending.before, index);
    const after = collectionItemValue(pending.after, index);
    let entries = collectionPendingDiffCache.get(pending);
    if (!entries) {
        entries = new Map();
        collectionPendingDiffCache.set(pending, entries);
    }
    const cached = entries.get(index);
    if (cached?.before === before && cached?.after === after) return cached.parts;
    const parts = computeCharacterCardDiff(before, after);
    entries.set(index, { before, after, parts });
    return parts;
}
function lineAt(text, position) {
    return String(text).slice(0, position).split('\n').length - 1;
}
function changedCardSections(before = {}, after = {}) {
    const sections = [];
    for (const { id } of FIELDS) {
        const beforeValue = before[id];
        const afterValue = after[id];
        if (JSON.stringify(beforeValue) === JSON.stringify(afterValue)) continue;
        if (!isCollection(id)) {
            sections.push({ id, label: fieldLabel(id), before: asText(beforeValue), after: asText(afterValue) });
            continue;
        }
        const oldItems = Array.isArray(beforeValue) ? beforeValue : [];
        const newItems = Array.isArray(afterValue) ? afterValue : [];
        const count = Math.max(oldItems.length, newItems.length);
        for (let index = 0; index < count; index++) {
            const oldItem = String(oldItems[index] ?? '');
            const newItem = String(newItems[index] ?? '');
            if (oldItem === newItem && index < oldItems.length && index < newItems.length) continue;
            const operation = index >= oldItems.length ? 'added' : index >= newItems.length ? 'removed' : 'changed';
            sections.push({ id, index, label: fieldLabel(id, index), before: oldItem, after: newItem, operation });
        }
    }
    return sections;
}
function whitespaceSummary(text) {
    const names = new Map([[' ', 'space'], ['\t', 'tab'], ['\r', 'carriage return'], ['\n', 'line feed']]);
    const counts = new Map();
    for (const character of text) counts.set(character, (counts.get(character) || 0) + 1);
    return [...counts].map(([character, count]) => `${count} ${names.get(character) || 'whitespace character'}${count === 1 ? '' : 's'}`).join(', ');
}
function changeValueXml(tag, value) {
    const text = String(value ?? '');
    if (!text) return '';
    const whitespace = /^\s+$/.test(text)
        ? ` whitespace="${xmlText(whitespaceSummary(text))}"`
        : '';
    return `<${tag} characters="${characterCount(text)}"${whitespace}>${xmlText(text)}</${tag}>`;
}
function cardChangesText(sections) {
    const details = sections.flatMap(section => {
        const hunks = pendingDiffParts(section).filter(part => part.type === 'hunk');
        const changes = hunks.length
            ? hunks.flatMap(hunk => hunkChanges(hunk).map(change => changeContent(change.removed, change.added)))
            : [changeContent(section.before, section.after)];
        return changes.filter(Boolean).map(change => `**${section.label}**\n${change}`);
    });
    return [`Card changed outside this conversation: ${joinedLabels(sections.map(section => section.label))}.`, ...details].join('\n\n');
}
function cardChangesContext(sections) {
    const changeXml = (section, beforeLine, afterLine, removed, added) => [
        '<change>',
        `<field>${xmlText(section.label)}</field>`,
        section.operation ? `<operation>${section.operation}</operation>` : '',
        `<before_line>${beforeLine}</before_line>`,
        `<after_line>${afterLine}</after_line>`,
        changeValueXml('removed', removed),
        changeValueXml('added', added),
        '</change>',
    ].filter(Boolean).join('\n');
    const changes = sections.flatMap(section => {
        const hunks = pendingDiffParts(section).filter(part => part.type === 'hunk');
        if (!hunks.length) {
            return [changeXml(section, 0, 0, section.before, section.after)];
        }
        return hunks.flatMap(hunk => hunkChanges(hunk).map(change => changeXml(
            section,
            lineAt(section.before, change.beforeStart),
            lineAt(section.after, change.afterStart),
            change.removed,
            change.added,
        )));
    });
    return truncateCardChangeContext(`<card_changes>\n${changes.join('\n')}\n</card_changes>`);
}
function truncateCardChangeContext(context) {
    const characters = Array.from(String(context || ''));
    if (characters.length <= MAX_CARD_CHANGE_CONTEXT_LENGTH) return characters.join('');
    const suffix = Array.from(CARD_CHANGE_TRUNCATION_SUFFIX);
    return `${characters.slice(0, MAX_CARD_CHANGE_CONTEXT_LENGTH - suffix.length).join('')}${CARD_CHANGE_TRUNCATION_SUFFIX}`;
}
function hunkChanges(hunk) {
    return (hunk?.segments || []).filter(segment => segment.type === 'change');
}
function hunkChangeContent(hunk) {
    return hunkChanges(hunk).map(change => changeContent(change.removed, change.added)).join('\n\n');
}
function pendingChangeHtml(change) {
    const removed = change.removed ? ` data-removed="${escapeHtml(change.removed)}"` : '';
    return `<span class="cc-pending-change"${removed}><span class="cc-add cc-pending-add">${escapeHtml(change.added)}</span></span>`;
}
function pendingDiffContentHtml(pending, parts = pendingDiffParts(pending)) {
    return parts.map(part => {
        if (part.type === 'equal') return escapeHtml(part.text);
        const content = part.segments.map(segment => segment.type === 'equal' ? escapeHtml(segment.text) : pendingChangeHtml(segment)).join('');
        return `<span class="cc-pending-hunk" data-hunk="${part.index}">${content}</span>`;
    }).join('');
}
function appendCardChangeNoticeForSend(conversation) {
    if (!conversation?.knownCard) return false;
    const current = currentCardValues();
    // With no transcript there is no prior model context to correct. Treat the
    // card at the first send as the conversation's starting point instead.
    if (!conversation.messages.length) {
        conversation.baseline = deepCopy(current);
        conversation.knownCard = deepCopy(current);
        return false;
    }
    const changed = changedCardSections(conversation.knownCard, current);
    const sections = changed.filter(section => !isCardChangeSkipped(conversation, section));
    skippedCardChanges.delete(conversation);
    // Skipped sections are acknowledged without telling the model, so they do not
    // come back as a notice on the next send.
    conversation.knownCard = deepCopy(current);
    if (!sections.length) return false;
    conversation.messages.push({
        id: uuidv4(),
        role: 'system',
        type: 'card-change',
        text: cardChangesText(sections),
        cardChangeContext: cardChangesContext(sections),
    });
    return true;
}
const skippedCardChanges = new WeakMap();
function cardChangeKey(section) {
    return `${section.id}:${section.index ?? ''}:${getStringHash(String(section.after ?? ''))}`;
}
function isCardChangeSkipped(conversation, section) {
    return Boolean(skippedCardChanges.get(conversation)?.has(cardChangeKey(section)));
}
function renderCardChangeNotice() {
    const container = $('#cc-editor-card-changes');
    if (!container) return;
    const conversation = state ? activeConversation() : null;
    const sections = conversation?.knownCard && conversation.messages.length
        ? changedCardSections(conversation.knownCard, currentCardValues())
        : [];
    const signature = sections.map(section => `${cardChangeKey(section)}${isCardChangeSkipped(conversation, section) ? '!' : ''}`).join('|');
    if (container.dataset.signature === signature) return;
    container.dataset.signature = signature;
    container.hidden = !sections.length;
    if (!sections.length) {
        container.innerHTML = '';
        return;
    }
    const wasOpen = container.querySelector('details')?.open ?? false;
    const included = sections.filter(section => !isCardChangeSkipped(conversation, section)).length;
    const preview = section => {
        const text = `${section.before || '(empty)'} → ${section.after || '(empty)'}`;
        return text.length > 300 ? `${text.slice(0, 300)}…` : text;
    };
    container.innerHTML = `<details${wasOpen ? ' open' : ''}><summary><i class="fa-solid fa-code-compare"></i> Card changed outside this conversation — ${included} of ${sections.length} will be sent to the model</summary><div class="cc-card-changes-list">${sections.map((section, index) => `<label title="${escapeHtml(preview(section))}"><input type="checkbox" data-change="${index}"${isCardChangeSkipped(conversation, section) ? '' : ' checked'}> ${escapeHtml(section.label)}${section.operation ? ` (${section.operation})` : ''}</label>`).join('')}</div></details>`;
    container.querySelectorAll('input[data-change]').forEach(input => input.addEventListener('change', () => {
        const section = sections[Number(input.dataset.change)];
        if (!section) return;
        const skipped = skippedCardChanges.get(conversation) || new Set();
        skippedCardChanges.set(conversation, skipped);
        skipped[input.checked ? 'delete' : 'add'](cardChangeKey(section));
        renderCardChangeNotice();
    }));
}
function updateKnownCardFields(conversation, fields) {
    if (!conversation?.knownCard) return;
    for (const id of new Set(fields.filter(id => fieldById.has(id)))) {
        conversation.knownCard[id] = deepCopy(liveValue(id));
    }
}
function pendingFieldControl(pending, { index = null, parts = null } = {}) {
    const dataIndex = index === null ? '' : ` data-index="${index}"`;
    const content = pendingDiffContentHtml(pending, parts || pendingDiffParts(pending));
    return `<div class="text_pole cc-field-input cc-pending-field" data-field="${pending.field}"${dataIndex} contenteditable="plaintext-only" spellcheck="true">${content}</div>`;
}
function lorePropertyText(property, value) {
    if (property === 'keys') return Array.isArray(value) ? value.join(', ') : String(value ?? '');
    if (property === 'constant') return value ? 'Yes' : 'No';
    return String(value ?? '');
}
function lorePendingChange(entryId, property) {
    const proposal = state.lorebookProposal;
    if (!proposal) return null;
    const beforeIndex = proposal.beforeIds?.indexOf(entryId) ?? -1;
    const afterIndex = state.loreEntryIds.indexOf(entryId);
    if (beforeIndex < 0 || afterIndex < 0) return null;
    const before = lorePropertyText(property, proposal.before?.entries?.[beforeIndex]?.[property]);
    const after = lorePropertyText(property, state.lorebook?.entries?.[afterIndex]?.[property]);
    return before === after ? null : { field: property, before, after };
}
function lorePendingControl(entryId, property, pending, { editable = true, className = '', tag = 'div' } = {}) {
    const content = pendingDiffContentHtml(pending);
    const editableAttributes = editable ? ' contenteditable="plaintext-only" spellcheck="true"' : '';
    return `<${tag} class="text_pole cc-pending-field cc-lore-pending-field ${className}" data-lore-entry="${escapeHtml(entryId)}" data-lore-property="${property}"${editableAttributes}>${content}</${tag}>`;
}
function removeFloatingHunkControls() {
    cancelAnimationFrame(controlsPositionFrame);
    controlsPositionFrame = 0;
    cancelHunkControlsHide();
    activeHunk = null;
    snappedHunk = null;
    pinnedHunk = false;
    document.querySelectorAll('.cc-floating-hunk-controls').forEach(element => element.remove());
}
function visibleHunkRect(hunk, cardRect) {
    for (const element of [hunk, ...hunk.querySelectorAll('.cc-remove, .cc-add')]) {
        // The union of an element's line boxes rules out all of its fragments at the
        // cost of one rect, so hunks scrolled out of view never enumerate them.
        const bounds = element.getBoundingClientRect();
        if (bounds.bottom <= cardRect.top || bounds.top >= cardRect.bottom) continue;
        for (const rect of element.getClientRects()) {
            if (rect.width > 1 && rect.bottom > cardRect.top && rect.top < cardRect.bottom) return rect;
        }
    }
    return null;
}
function performPendingControlsPosition() {
    controlsPositionFrame = 0;
    const controls = document.querySelector('.cc-floating-hunk-controls');
    if (!controls) return;
    // The editor can be closed by any drawer the app opens, not just its own toggle,
    // so the open state is checked here rather than trusted from a close handler.
    const open = $('#character-card-editor')?.classList.contains('openDrawer');
    const cardRect = open ? $('#cc-editor-card')?.getBoundingClientRect() : null;
    const hunkRect = cardRect?.width && activeHunk?.isConnected ? visibleHunkRect(activeHunk, cardRect) : null;
    // Writing an unchanged value still dirties style, so only touch what moved.
    if (controls.hidden !== !hunkRect) controls.hidden = !hunkRect;
    if (!hunkRect) return;
    // A hidden element has no box, so its width can only be read once it is shown.
    if (!controls._ccWidth) controls._ccWidth = controls.getBoundingClientRect().width;
    const width = controls._ccWidth;
    // Sit to the left of the hunk, but fall back to its right edge when the card is
    // too narrow for that — on a phone most hunks start near the left margin.
    let left = hunkRect.left - width - 4;
    if (left < cardRect.left + 4) left = Math.min(hunkRect.right + 4, cardRect.right - width - 4);
    const transform = `translate3d(${Math.max(4, left)}px, ${Math.max(cardRect.top, hunkRect.top)}px, 0)`;
    if (controls.style.transform !== transform) controls.style.transform = transform;
}
function positionPendingControls() {
    if (!controlsPositionFrame) controlsPositionFrame = requestAnimationFrame(performPendingControlsPosition);
}
function hunkControlsElement() {
    const existing = document.querySelector('.cc-floating-hunk-controls');
    if (existing) return existing;
    const controls = document.createElement('div');
    controls.className = 'cc-hunk-controls cc-floating-hunk-controls';
    controls.hidden = true;
    controls.innerHTML = '<button data-action="accept" title="Accept" type="button"><i class="fa-solid fa-check"></i></button><button data-action="reject" title="Reject" type="button"><i class="fa-solid fa-xmark"></i></button>';
    // These controls are attached to document.body so they can float over the
    // field without affecting its layout. Keep their events from reaching the
    // app-wide "click outside an open drawer" handler.
    for (const type of ['pointerdown', 'mousedown', 'touchstart']) {
        controls.addEventListener(type, event => event.stopPropagation());
    }
    controls.addEventListener('pointerenter', cancelHunkControlsHide);
    controls.addEventListener('pointerleave', scheduleHunkControlsHide);
    controls.querySelectorAll('[data-action]').forEach(button => {
        // Do not move focus out of an edited pending field on press. Its blur handler
        // rebuilds the card (and removes these floating buttons) before click fires.
        button.addEventListener('pointerdown', event => {
            if (event.button === 0) event.preventDefault();
        });
        button.addEventListener('click', event => {
            event.preventDefault();
            event.stopPropagation();
            const field = activeHunk?.isConnected ? activeHunk.closest('.cc-pending-field') : null;
            if (field?.classList.contains('cc-lore-pending-field')) {
                resolveLorePending(field.dataset.loreEntry, field.dataset.loreProperty, Number(activeHunk.dataset.hunk), button.dataset.action);
            } else if (field) {
                resolvePending(field.dataset.field, Number(activeHunk.dataset.hunk), button.dataset.action, field.dataset.index === undefined ? null : Number(field.dataset.index));
            }
        });
    });
    document.body.append(controls);
    return controls;
}
function showHunkControls(hunk) {
    cancelHunkControlsHide();
    if (!hunk || hunk === activeHunk) return;
    activeHunk = hunk;
    hunkControlsElement();
    positionPendingControls();
}
function cancelHunkControlsHide() {
    clearTimeout(hideControlsTimer);
    hideControlsTimer = 0;
}
function hideHunkControls() {
    cancelHunkControlsHide();
    pinnedHunk = false;
    activeHunk = null;
    positionPendingControls();
}
function scheduleHunkControlsHide() {
    if (!activeHunk || pinnedHunk || hideControlsTimer) return;
    // The controls sit beside their hunk rather than inside it, so the pointer crosses
    // ordinary text on the way over. Wait a moment before dismissing them.
    hideControlsTimer = setTimeout(() => {
        hideControlsTimer = 0;
        if (pinnedHunk || activeHunk?.contains(document.activeElement)) return;
        activeHunk = null;
        positionPendingControls();
    }, HIDE_CONTROLS_DELAY);
}
function refreshHunkUnderPointer() {
    if (!cardPointer) return;
    // Resolving a hunk rebuilds the card, so re-target whatever now sits under the
    // pointer instead of making the user jiggle the mouse between edits.
    const hunk = document.elementFromPoint(cardPointer.x, cardPointer.y)?.closest?.('.cc-pending-hunk');
    if (hunk) showHunkControls(hunk);
}
function fieldControl(id, value, type = '') {
    if (isCollection(id)) return collectionControl(id);
    const pending = state.pending[id];
    if (pending) {
        return `<div class="cc-field-body cc-code-field has-pending" data-field="${id}">${lineNumberGutter(pending.after)}${pendingFieldControl(pending)}</div>`;
    }
    if (type === 'number') {
        return `<div class="cc-field-body" data-field="${id}"><input class="text_pole cc-field-number" data-field="${id}" type="number" min="0" inputmode="numeric" value="${escapeHtml(value)}"></div>`;
    }
    return `<div class="cc-field-body cc-code-field" data-field="${id}">${lineNumberGutter(value)}<textarea class="text_pole cc-field-input" data-field="${id}" rows="1" wrap="soft">${escapeHtml(value)}</textarea></div>`;
}
function loreInput(entryId, property, value, type = 'text') {
    const placeholder = property === 'keys' ? 'e.g. tavern, inn, The Rusty Tankard' : '';
    const ariaLabel = property === 'keys' ? ' aria-label="Entry keys"' : '';
    const common = `data-lore-entry="${escapeHtml(entryId)}" data-lore-property="${property}" title="${escapeHtml(LORE_FIELD_HELP[property] || '')}"${placeholder ? ` placeholder="${escapeHtml(placeholder)}"` : ''}${ariaLabel}`;
    if (type === 'checkbox') return `<input ${common} type="checkbox" ${value ? 'checked' : ''}>`;
    return `<input class="text_pole" ${common} type="${type}" value="${escapeHtml(Array.isArray(value) ? value.join(', ') : value ?? '')}">`;
}
function lorebookTokenSource() {
    return (state.lorebook?.entries || []).map(entry => String(entry.content || '')).filter(Boolean).join('\n');
}
function tokenCountText(count) {
    return `${count.toLocaleString()} ${count === 1 ? 'token' : 'tokens'}`;
}
function fieldTokenCounterHtml(id, index = null) {
    const indexAttribute = index === null ? '' : ` data-token-index="${index}"`;
    return `<small class="cc-token-count cc-field-token-count" data-token-field="${id}"${indexAttribute} title="Token count using the current tokenizer.">… tokens</small>`;
}
function fieldTokenSources() {
    return FIELDS.flatMap(field => {
        if (field.section === 'metadata' || field.type === 'number') return [];
        const value = effectiveValue(field.id);
        if (!isCollection(field.id)) return [{ id: field.id, index: null, section: field.section, source: asText(value) }];
        const values = Array.isArray(value) ? value : [];
        const beforeValues = Array.isArray(state.pending[field.id]?.before) ? state.pending[field.id].before : [];
        const count = Math.max(values.length, beforeValues.length, field.id === 'greetings' ? 1 : 0);
        return Array.from({ length: count }, (_, index) => ({
            id: field.id,
            index,
            section: field.section,
            source: collectionItemValue(values, index),
        }));
    });
}
function cardTokenCountSignature(sources, loreSource) {
    return String(getStringHash(JSON.stringify([sources.map(item => [item.id, item.index, item.source]), loreSource])));
}
function setTokenCountText(selector, count) {
    document.querySelectorAll(selector).forEach(counter => { counter.textContent = tokenCountText(count); });
}
async function updateCardTokenCounts() {
    if (!state) return;
    const sources = fieldTokenSources();
    const loreSource = lorebookTokenSource();
    const signature = cardTokenCountSignature(sources, loreSource);
    const counts = await Promise.all(sources.map(item => item.source ? getTokenCountAsync(item.source) : 0));
    const loreCount = loreSource ? await getTokenCountAsync(loreSource) : 0;
    if (!state || cardTokenCountSignature(fieldTokenSources(), lorebookTokenSource()) !== signature) return;
    const sectionCounts = { permanent: 0, temporary: 0, lorebook: loreCount };
    sources.forEach((item, sourceIndex) => {
        const count = counts[sourceIndex];
        sectionCounts[item.section] += count;
        const indexSelector = item.index === null ? ':not([data-token-index])' : `[data-token-index="${item.index}"]`;
        setTokenCountText(`[data-token-field="${item.id}"]${indexSelector}`, count);
    });
    for (const section of ['permanent', 'temporary', 'lorebook']) {
        setTokenCountText(`[data-token-section="${section}"]`, sectionCounts[section]);
    }
    setTokenCountText('#cc-lore-token-count', loreCount);
}
const updateCardTokenCountsDebounced = debounce(() => void updateCardTokenCounts(), 300);
function lorebookSectionHtml() {
    if (!state.lorebook) return `<section class="cc-field cc-lorebook" id="cc-field-lorebook">
        <div class="cc-field-label"><span title="Character Book entries add context to the prompt when their keys match recent chat text.">Character Book</span></div>
        <button class="cc-add-collection-footer menu_button menu_button_icon" data-lore-action="create" type="button" title="Embed a Character Book in this card and open its first entry."><i class="fa-solid fa-book-medical"></i><span>Create Book</span></button>
    </section>`;
    const entries = state.lorebook.entries || [];
    return `<section class="cc-field cc-lorebook" id="cc-field-lorebook">
        <div class="cc-field-label"><span class="cc-lore-heading" title="Character Book entries add context to the prompt when their keys match recent chat text.">Character Book <small id="cc-lore-token-count" class="cc-token-count" title="Combined token count for all entry content using the current tokenizer.">… tokens</small></span><div class="cc-lore-header-actions">
            <button class="menu_button menu_button_icon" data-lore-action="add" type="button" title="Add another matching rule to this Character Book."><i class="fa-solid fa-plus"></i><span>Add Entry</span></button>
            <button class="menu_button menu_button_icon cc-lore-delete-book" data-lore-action="delete-book" type="button" title="Remove this Character Book and all of its entries from the card." aria-label="Remove Character Book"><i class="fa-solid fa-trash-can"></i></button>
        </div></div>
        <div class="cc-lore-entries">${entries.length ? entries.map((entry, index) => loreEntryHtml(entry, index, state.loreEntryIds[index])).join('') : '<div class="cc-lore-empty">No entries</div>'}</div>
    </section>`;
}
function loreEntryHtml(entry, index, entryId) {
    const expanded = state.expandedLoreEntries.includes(entryId);
    const title = loreEntryLabel(entry, index);
    const isAiAdded = Boolean(state.lorebookProposal && !state.lorebookProposal.beforeIds?.includes(entryId));
    const namePending = lorePendingChange(entryId, 'name');
    const keysPending = lorePendingChange(entryId, 'keys');
    const constantPending = lorePendingChange(entryId, 'constant');
    const contentPending = lorePendingChange(entryId, 'content');
    const nameControl = namePending
        ? lorePendingControl(entryId, 'name', namePending, { className: 'cc-lore-inline-pending cc-lore-name' })
        : `<input class="text_pole cc-lore-name" data-lore-entry="${escapeHtml(entryId)}" data-lore-property="name" type="text" value="${escapeHtml(title)}" title="${escapeHtml(LORE_FIELD_HELP.name)}" aria-label="Entry name">`;
    const keysControl = keysPending
        ? lorePendingControl(entryId, 'keys', keysPending, { className: 'cc-lore-inline-pending' })
        : loreInput(entryId, 'keys', entry.keys);
    const constantControl = constantPending
        ? lorePendingControl(entryId, 'constant', constantPending, { editable: false, className: 'cc-lore-constant-pending', tag: 'span' })
        : loreInput(entryId, 'constant', entry.constant, 'checkbox');
    const contentControl = contentPending
        ? `${lineNumberGutter(contentPending.after)}${lorePendingControl(entryId, 'content', contentPending, { className: 'cc-field-input cc-lore-content' })}`
        : `${lineNumberGutter(entry.content || '')}<textarea class="text_pole cc-field-input cc-lore-content" data-lore-entry="${escapeHtml(entryId)}" data-lore-property="content" title="${escapeHtml(LORE_FIELD_HELP.content)}" rows="1" wrap="soft">${escapeHtml(entry.content || '')}</textarea>`;
    return `<article class="cc-lore-entry${isAiAdded ? ' cc-lore-entry-ai-added' : ''}" id="cc-lore-entry-${escapeHtml(entryId)}" data-entry-id="${escapeHtml(entryId)}">
        <div class="cc-lore-entry-header">
            <div class="cc-lore-header-fields">
                ${nameControl}
                <div class="cc-lore-keys" title="${escapeHtml(LORE_FIELD_HELP.keys)}"><span>Keys</span>${keysControl}</div>
            </div>
            <button class="cc-lore-toggle" data-lore-action="toggle" type="button" aria-expanded="${expanded}" title="${expanded ? 'Collapse entry' : 'Edit entry content'}" aria-label="${expanded ? 'Collapse' : 'Expand'} ${escapeHtml(title)}">
                <i class="fa-solid fa-chevron-${expanded ? 'up' : 'down'}"></i>
            </button>
            <button class="cc-lore-delete" data-lore-action="delete" title="Delete entry" aria-label="Delete ${escapeHtml(title)}" type="button"><i class="fa-solid fa-trash-can"></i></button>
        </div>
        ${expanded ? `<div class="cc-lore-editor">
            <label class="cc-lore-check" title="${escapeHtml(LORE_FIELD_HELP.constant)}">${constantControl} Constant</label>
            <label class="cc-lore-content-label" title="${escapeHtml(LORE_FIELD_HELP.content)}">Content</label>
            <div class="cc-field-body cc-code-field${contentPending ? ' has-pending' : ''}" data-lore-target="${escapeHtml(entryId)}:content">${contentControl}</div>
        </div>` : ''}
    </article>`;
}
function bindLorebookControls(card) {
    card.querySelectorAll('[data-lore-action]').forEach(button => {
        if (button.dataset.loreActionBound === 'true') return;
        button.dataset.loreActionBound = 'true';
        button.addEventListener('click', () => void lorebookAction(button));
    });
    card.querySelectorAll('[data-lore-entry][data-lore-property]').forEach(input => {
        if (input.classList.contains('cc-lore-content')) {
            autoSize(input);
            scheduleLineNumberUpdate(input, { immediate: true });
        }
        if (input.dataset.loreInputBound === 'true') return;
        input.dataset.loreInputBound = 'true';
        input.addEventListener('focus', () => {
            input._loreEditSnapshot = deepCopy(cardSnapshot(state));
            input._loreEditBefore = deepCopy(loreEntry(input.dataset.loreEntry)?.[input.dataset.loreProperty]);
        });
        if (input.classList.contains('cc-lore-inline-pending')) input.addEventListener('keydown', event => {
            if (event.key === 'Enter') { event.preventDefault(); input.blur(); }
        });
        input.addEventListener('input', () => {
            const entry = loreEntry(input.dataset.loreEntry); if (!entry) return;
            const previousValue = entry[input.dataset.loreProperty];
            const value = input instanceof HTMLInputElement
                ? (input.type === 'checkbox' ? input.checked : input.value)
                : fieldEditorValue(input);
            if (input.dataset.loreProperty === 'content') {
                const key = loreMaskKey(input.dataset.loreEntry);
                setMaskRanges(key, value, rebaseCharacterCardMaskRanges(previousValue, value, maskRanges(key, previousValue)));
            }
            setLoreProperty(entry, input.dataset.loreProperty, value);
            updateLorebookProposalAfter();
            writeLorebookToCard(); persist();
            if (input.classList.contains('cc-lore-content')) {
                autoSize(input, false, String(value).length < String(previousValue ?? '').length);
                scheduleLineNumberUpdate(input);
                updateCardTokenCountsDebounced();
            }
        });
        input.addEventListener('blur', () => {
            const after = loreEntry(input.dataset.loreEntry)?.[input.dataset.loreProperty];
            if (input._loreEditSnapshot && JSON.stringify(input._loreEditBefore) !== JSON.stringify(after)) {
                pushHistory(undo, input._loreEditSnapshot); redo = [];
                checkpoint(`${loreEntryLabel(loreEntry(input.dataset.loreEntry), loreEntryIndex(input.dataset.loreEntry))} ${lorePropertyLabel(input.dataset.loreProperty)} manual edit`, input._loreEditSnapshot, changeContent(loreValueText(input._loreEditBefore), loreValueText(after)));
            }
            if (input.classList.contains('cc-lore-pending-field') || input.classList.contains('cc-lore-content')) {
                renderCard(); renderChat(); renderPendingActions();
            }
        });
        input.addEventListener('change', () => { if (!input.classList.contains('cc-lore-content')) renderCard(); });
    });
}
function resolveLorebookProposal(action, { renderAfter = true } = {}) {
    const proposal = state.lorebookProposal;
    if (!proposal) return;
    if (action === 'reject') {
        state.lorebook = deepCopy(proposal.before);
        state.loreEntryIds = deepCopy(proposal.beforeIds);
        state.expandedLoreEntries = state.expandedLoreEntries.filter(id => state.loreEntryIds.includes(id));
        addCardNotice('Character Book');
    }
    state.lorebookProposal = null;
    writeLorebookToCard();
    persistWorkspace();
    if (renderAfter) { renderCard(); renderChat(); renderPendingActions(); }
}
function resolveLorePending(entryId, property, hunkIndex, action) {
    const proposal = state.lorebookProposal;
    const pending = lorePendingChange(entryId, property);
    if (!proposal || !pending) return;
    const hunk = pendingDiffParts(pending).find(part => part.type === 'hunk' && part.index === hunkIndex);
    if (!hunk) return;
    const beforeIndex = proposal.beforeIds.indexOf(entryId);
    const afterIndex = state.loreEntryIds.indexOf(entryId);
    if (beforeIndex < 0 || afterIndex < 0) return;
    const before = record();
    const removed = property === 'constant' ? pending.before : hunk.removed;
    const added = property === 'constant' ? pending.after : hunk.added;
    checkpoint(`${loreEntryLabel(state.lorebook.entries[afterIndex], afterIndex)} ${lorePropertyLabel(property)} AI proposal`, before, property === 'constant' ? changeContent(removed, added) : hunkChangeContent(hunk));
    const applyText = (entry, text) => {
        if (property === 'constant') entry[property] = /^(?:yes|true)$/i.test(text.trim());
        else setLoreProperty(entry, property, text);
    };
    // A checkbox has one semantic value even if the text differ happens to split
    // "Yes" and "No" into multiple character hunks. Resolve it atomically so a
    // rejected toggle cannot immediately reappear as another pending fragment.
    if (property === 'constant') {
        if (action === 'accept') proposal.before.entries[beforeIndex].constant = state.lorebook.entries[afterIndex].constant;
        else {
            state.lorebook.entries[afterIndex].constant = Boolean(proposal.before.entries[beforeIndex].constant);
            addCardNotice('Character Book');
        }
    } else if (action === 'accept') {
        const next = `${pending.before.slice(0, hunk.beforeStart)}${hunk.added}${pending.before.slice(hunk.beforeEnd)}`;
        applyText(proposal.before.entries[beforeIndex], next);
    } else {
        const next = `${pending.after.slice(0, hunk.afterStart)}${hunk.removed}${pending.after.slice(hunk.afterEnd)}`;
        applyText(state.lorebook.entries[afterIndex], next);
        addCardNotice('Character Book');
    }
    updateLorebookProposalAfter();
    writeLorebookToCard();
    renderCard();
    renderChat();
    renderPendingActions();
    persistWorkspace();
    return true;
}
async function lorebookAction(button) {
    const action = button.dataset.loreAction;
    if (action === 'create') {
        record();
        const entryId = uuidv4();
        state.lorebook = createLorebook();
        state.lorebook.entries.push(normalizeLoreEntry({ name: 'Entry 1' }));
        state.loreEntryIds = [entryId];
        state.expandedLoreEntries = [entryId];
        updateLorebookProposalAfter();
        writeLorebookToCard(); renderCard(); persist(); return;
    }
    if (action === 'add') {
        record(); const entryId = uuidv4(); state.lorebook.entries.push(normalizeLoreEntry({ name: `Entry ${state.lorebook.entries.length + 1}` })); state.loreEntryIds.push(entryId); state.expandedLoreEntries.push(entryId); updateLorebookProposalAfter(); writeLorebookToCard(); renderCard(); persist(); return;
    }
    if (action === 'delete-book') {
        const entryCount = state.lorebook?.entries?.length || 0;
        const entriesText = entryCount ? ` and ${entryCount === 1 ? 'its entry' : `all ${entryCount} entries`}` : '';
        const linkedWorld = editorOwnsCharacterForm() ? String($('#character_world')?.value || '') : '';
        const linkedText = linkedWorld
            ? ` This will also unlink the primary lorebook “${escapeHtml(linkedWorld)}” from this character; the World Info file will remain in your library.`
            : '';
        const undoText = linkedWorld
            ? ' Ctrl+Z restores the card book; re-link the World Info file separately if needed.'
            : ' You can undo this with Ctrl+Z.';
        const confirmed = await Popup.show.confirm('Remove Character Book?', `Remove the embedded Character Book${entriesText} from this card?${linkedText}${undoText}`, { okButton: 'Remove', cancelButton: 'Cancel' });
        if (confirmed !== POPUP_RESULT.AFFIRMATIVE) return;
        record();
        state.lorebook = null;
        state.loreEntryIds = [];
        state.expandedLoreEntries = [];
        state.lorebookProposal = null;
        for (const key of Object.keys(state.masks || {})) if (key.startsWith('lore:')) deleteMaskKey(key);
        writeLorebookToCard(); renderCard(); renderPendingActions(); persist();
        if (linkedWorld) await charUpdatePrimaryWorld('');
        return;
    }
    const row = button.closest('.cc-lore-entry'); const entryId = row?.dataset.entryId; const index = loreEntryIndex(entryId); if (index < 0) return;
    if (action === 'toggle') {
        if (state.expandedLoreEntries.includes(entryId)) state.expandedLoreEntries = state.expandedLoreEntries.filter(id => id !== entryId); else state.expandedLoreEntries.push(entryId);
        renderCard(); persist(); return;
    }
    if (action === 'delete') {
        const confirmed = await Popup.show.confirm('Delete lorebook entry?', `Delete “${loreEntryLabel(state.lorebook.entries[index], index)}”? You can undo this with Ctrl+Z.`, { okButton: 'Delete', cancelButton: 'Cancel' });
        if (confirmed !== POPUP_RESULT.AFFIRMATIVE) return;
    }
    record();
    if (action === 'delete') {
        state.lorebook.entries.splice(index, 1); state.loreEntryIds.splice(index, 1); state.expandedLoreEntries = state.expandedLoreEntries.filter(id => id !== entryId);
        deleteMaskKey(loreMaskKey(entryId));
    }
    updateLorebookProposalAfter();
    writeLorebookToCard(); renderCard(); persist();
}
function cardFieldHtml(id) {
    const { label, type, section } = fieldById.get(id);
    if (id === 'depth') return '';
    if (id === 'characterNote') {
        return `<div class="cc-field" id="cc-field-${id}"><div class="cc-field-label"><span>${label}</span><div class="cc-field-label-actions"><label class="cc-character-note-depth" id="cc-field-depth"><span>Depth</span>${fieldControl('depth', effectiveValue('depth'), 'number')}</label>${fieldTokenCounterHtml(id)}</div></div>${fieldControl(id, effectiveValue(id), type)}</div>`;
    }
    if (isCollection(id)) {
        const singular = id === 'examples' ? 'example' : 'greeting';
        return `<div class="cc-field cc-collection-field" id="cc-field-${id}">${fieldControl(id, effectiveValue(id), type)}<button class="cc-add-collection cc-add-collection-footer menu_button menu_button_icon" data-add-collection="${id}" type="button" title="Add ${singular}"><i class="fa-solid fa-plus"></i><span>Add ${singular}</span></button></div>`;
    }
    const counter = section === 'metadata' ? '' : fieldTokenCounterHtml(id);
    return `<div class="cc-field" id="cc-field-${id}"><div class="cc-field-label"><span>${label}</span>${counter}</div>${fieldControl(id, effectiveValue(id), type)}</div>`;
}
function cardSectionTabsHtml(activeSection) {
    return `<div class="cc-card-section-tabs" role="tablist" aria-label="Character card sections">${CARD_SECTIONS.map(section => {
        const counter = section.id === 'metadata' ? '' : `<small class="cc-token-count cc-tab-token-count" data-token-section="${section.id}">… tokens</small>`;
        return `<button id="cc-card-tab-${section.id}" role="tab" type="button" data-card-section="${section.id}" aria-selected="${section.id === activeSection}" aria-controls="cc-card-panel-${section.id}" tabindex="${section.id === activeSection ? '0' : '-1'}" title="${section.label} card fields"><span>${section.shortLabel}<span class="cc-card-section-frequency"> (${section.frequencyLabel})</span></span>${counter}</button>`;
    }).join('')}</div>`;
}
function cardSectionPanelHtml(activeSection) {
    return CARD_SECTIONS.map(section => {
        const active = section.id === activeSection;
        const content = !active
            ? ''
            : section.id === 'lorebook'
                ? lorebookSectionHtml()
                : section.fields.map(cardFieldHtml).join('');
        return `<div id="cc-card-panel-${section.id}" class="cc-card-section" data-card-section-panel="${section.id}" role="tabpanel" aria-labelledby="cc-card-tab-${section.id}"${active ? '' : ' hidden'}>${content}</div>`;
    }).join('');
}
function rememberCardSectionScroll() {
    const card = $('#cc-editor-card');
    const renderedSection = card?.querySelector('[data-card-section-panel]:not([hidden])')?.dataset.cardSectionPanel;
    if (!card || !state || !renderedSection) return;
    state.cardSectionScrollTops[renderedSection] = card.scrollTop;
}
function switchCardSection(section, { focusTab = false } = {}) {
    if (!state) return;
    const nextSection = normalizeCardSection(section);
    rememberCardSectionScroll();
    if (state.cardSection !== nextSection) {
        state.cardSection = nextSection;
        renderCard();
        persist();
    }
    if (focusTab) $(`#cc-card-tab-${nextSection}`)?.focus();
}
function bindCardSectionTabs(card) {
    const tabs = [...card.querySelectorAll('[role="tab"][data-card-section]')];
    for (const tab of tabs) {
        if (tab.dataset.cardTabBound === 'true') continue;
        tab.dataset.cardTabBound = 'true';
        tab.addEventListener('click', () => switchCardSection(tab.dataset.cardSection, { focusTab: true }));
        tab.addEventListener('keydown', event => {
            const index = tabs.indexOf(tab);
            let nextIndex = null;
            if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
            if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
            if (event.key === 'Home') nextIndex = 0;
            if (event.key === 'End') nextIndex = tabs.length - 1;
            if (nextIndex === null) return;
            event.preventDefault();
            switchCardSection(tabs[nextIndex].dataset.cardSection, { focusTab: true });
        });
    }
}
function preserveRuntimeBindingAttributes(fromElement, toElement) {
    for (const attribute of fromElement.attributes || []) {
        if (attribute.name.endsWith('-bound')) toElement.setAttribute(attribute.name, attribute.value);
    }
    return true;
}
function cardNodeKey(node) {
    if (!(node instanceof HTMLElement)) return undefined;
    if (node.id) return node.id;
    if (node.dataset.loreEntry && node.dataset.loreProperty) return `lore-input:${node.dataset.loreEntry}:${node.dataset.loreProperty}`;
    if (node.dataset.entryId) return `lore-entry:${node.dataset.entryId}`;
    if (node.dataset.field && node.matches('textarea, input, [contenteditable]')) return `field:${node.dataset.field}:${node.dataset.index ?? 'main'}:${node.tagName}`;
    return undefined;
}
function renderCard() {
    const card = $('#cc-editor-card');
    rememberCardSectionScroll();
    const activeSection = normalizeCardSection(state.cardSection);
    state.cardSection = activeSection;
    const scrollTop = state.cardSectionScrollTops[activeSection] || 0;
    const fieldScrollTops = new Map();
    card.querySelectorAll('.cc-code-field').forEach(field => {
        const input = field.querySelector('[data-field]');
        if (!input) return;
        const key = `${input.dataset.field}:${input.dataset.index ?? 'main'}`;
        fieldScrollTops.set(key, field.scrollTop);
    });
    const restoreScrollPositions = () => {
        card.scrollTop = scrollTop;
        card.querySelectorAll('.cc-code-field').forEach(field => {
            const input = field.querySelector('[data-field]');
            if (!input) return;
            const key = `${input.dataset.field}:${input.dataset.index ?? 'main'}`;
            if (fieldScrollTops.has(key)) field.scrollTop = fieldScrollTops.get(key);
        });
    };
    removeFloatingHunkControls();
    fieldLineNumberObserver?.disconnect();
    fieldLineNumberObserver ||= new ResizeObserver(entries => {
        for (const entry of entries) {
            const width = entry.contentRect.width;
            const previousWidth = observedFieldWidths.get(entry.target);
            observedFieldWidths.set(entry.target, width);
            // Autosizing changes height. Only width changes affect wrapping, line
            // geometry, and scrollHeight, so ignore our own resize notification.
            // The first observer notification may be the first nonzero width after a
            // hidden mobile pane is revealed, so it must not be discarded.
            if (!width || previousWidth === width) continue;
            scheduleLineNumberUpdate(entry.target);
            if (entry.target instanceof HTMLTextAreaElement) autoSize(entry.target);
        }
    });
    const target = card.cloneNode(false);
    target.innerHTML = `${cardSectionTabsHtml(activeSection)}${cardSectionPanelHtml(activeSection)}`;
    morphdom(card, target, { childrenOnly: true, getNodeKey: cardNodeKey, onBeforeElUpdated: preserveRuntimeBindingAttributes });
    bindCardSectionTabs(card);
    card.querySelectorAll('.cc-field-input[data-field], .cc-field-number[data-field]').forEach(input => {
        const heightKey = `${input.dataset.field}:${input.dataset.index ?? 'main'}`;
        input.dataset.heightKey = heightKey;
        if (input instanceof HTMLTextAreaElement) {
            autoSize(input);
        }
        if (input.classList.contains('cc-field-input')) {
            if (!input.classList.contains('cc-pending-field')) {
                // Incremental DOM updates can replace the gutter while preserving
                // the textarea, so refresh every visible stable field on render.
                scheduleLineNumberUpdate(input, { immediate: true });
                fieldLineNumberObserver.observe(input);
            }
        }
        if (input.dataset.cardFieldBound === 'true') return;
        input.dataset.cardFieldBound = 'true';
        input.addEventListener('focus', () => {
            const id = input.dataset.field;
            const index = input.dataset.index ?? null;
            focusedEdit = {
                id,
                index,
                beforeValue: index === null ? asText(effectiveValue(id)) : String(effectiveValue(id)?.[Number(index)] ?? ''),
                snapshot: null,
            };
        });
        input.addEventListener('input', () => onFieldInput(input));
        input.addEventListener('blur', () => {
            const wasPendingControl = input.classList.contains('cc-pending-field');
            if (focusedEdit) {
                const edit = focusedEdit;
                focusedEdit = null;
                const currentValue = edit.index === null
                    ? asText(effectiveValue(edit.id))
                    : String(effectiveValue(edit.id)?.[Number(edit.index)] ?? '');
                if (edit.snapshot && edit.beforeValue !== currentValue) {
                    const before = edit.snapshot;
                    pushHistory(undo, before); redo = [];
                    checkpoint(`${fieldLabel(edit.id, edit.index)} manual edit`, before, changeContent(edit.beforeValue, currentValue));
                }
            }
            if (input instanceof HTMLTextAreaElement) autoSize(input);
            persist();
            if (wasPendingControl) renderCard();
            renderPendingActions();
        });
    });
    card.querySelectorAll('[data-collection-action]').forEach(button => {
        if (button.dataset.collectionActionBound === 'true') return;
        button.dataset.collectionActionBound = 'true';
        button.addEventListener('click', () => void collectionAction(button));
    });
    card.querySelectorAll('[data-add-collection]').forEach(button => {
        if (button.dataset.addCollectionBound === 'true') return;
        button.dataset.addCollectionBound = 'true';
        button.addEventListener('click', () => addCollectionDraft(button.dataset.addCollection));
    });
    bindLorebookControls(card);
    void updateCardTokenCounts();
    restoreScrollPositions();
    requestAnimationFrame(() => {
        if (card.isConnected) restoreScrollPositions();
    });
    refreshHunkUnderPointer();
}
function onFieldInput(input) {
    const id = input.dataset.field;
    // Manual card undo does not restore conversation or layout state. Copying only
    // the card keeps this path independent of an arbitrarily long editor history.
    if (focusedEdit && !focusedEdit.snapshot) focusedEdit.snapshot = deepCopy(cardSnapshot(state));
    let inputValue = input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement
        ? input.value
        : input.innerText.replaceAll('\r\n', '\n');
    inputValue = normalizeFieldStateValue(id, inputValue);
    const previousValue = isCollection(id)
        ? collectionItemValue(effectiveValue(id), input.dataset.index)
        : asText(effectiveValue(id));
    const maskKey = fieldMaskKey(id, isCollection(id) ? Number(input.dataset.index) : null);
    setMaskRanges(maskKey, inputValue, rebaseCharacterCardMaskRanges(previousValue, inputValue, maskRanges(maskKey, previousValue)));
    if (isCollection(id)) {
        const index = Number(input.dataset.index);
        const values = [...effectiveValue(id)];
        if (collectionDrafts.has(id) && index === values.length) collectionDrafts.delete(id);
        values[index] = inputValue;
        state.values[id] = values; setCardValue(id, values); saveEditorCharacterDebounced();
        if (state.pending[id]) updatePendingAfter(id, values);
    } else if (state.pending[id]) {
        state.values[id] = inputValue; setCardValue(id, inputValue); saveEditorCharacterDebounced();
        updatePendingAfter(id, inputValue);
    }
    else { state.values[id] = inputValue; setCardValue(id, inputValue); saveEditorCharacterDebounced(); }
    scheduleLineNumberUpdate(input);
    autoSize(input, false, String(inputValue).length < previousValue.length);
    updateCardTokenCountsDebounced();
    persist();
}
function updatePendingAfter(id, value) {
    const pending = state.pending[id];
    if (!pending) return false;
    const unresolved = setPendingCardValue(pending, value);
    syncToolCall(pending);
    if (unresolved) return true;
    // A manual edit that exactly restores the committed base has resolved the
    // proposal. Do not leave an empty green pending field with no actionable hunk.
    delete state.pending[id];
    return false;
}
function focusCollectionRow(id, index) {
    requestAnimationFrame(() => {
        const input = document.querySelector(`#cc-field-${CSS.escape(id)} [data-field="${CSS.escape(id)}"][data-index="${index}"]`);
        input?.scrollIntoView({ block: 'nearest' });
        input?.focus({ preventScroll: true });
    });
}
function addCollectionDraft(id) {
    const values = Array.isArray(effectiveValue(id)) ? effectiveValue(id) : [];
    const index = Math.max(values.length, id === 'greetings' ? 1 : 0);
    if (!collectionDrafts.has(id)) {
        collectionDrafts.add(id);
        renderCard();
    }
    focusCollectionRow(id, index);
}
async function collectionAction(button) {
    const row = button.closest('.cc-collection-row');
    const id = row.querySelector('[data-field]').dataset.field;
    const index = Number(row.querySelector('[data-index]').dataset.index);
    const values = Array.isArray(effectiveValue(id)) ? effectiveValue(id) : [];
    if (collectionDrafts.has(id) && index === values.length) {
        collectionDrafts.delete(id);
        renderCard();
        return;
    }
    if (button.dataset.collectionAction === 'delete') {
        const confirmed = await Popup.show.confirm(
            `Delete ${fieldLabel(id, index)}?`,
            'This removes it from the character card. You can undo this with Ctrl+Z.',
            { okButton: 'Delete', cancelButton: 'Cancel' },
        );
        if (confirmed !== POPUP_RESULT.AFFIRMATIVE) return;
    }
    record();
    checkpoint(fieldLabel(id, index), snapshot(), changeContent(String(values[index] ?? ''), ''));
    const nextValues = [...values];
    if (button.dataset.collectionAction === 'delete') nextValues.splice(index, 1);
    if (id === 'greetings' && nextValues.length === 0) nextValues.push('');
    if (button.dataset.collectionAction === 'delete') {
        const shifted = {};
        for (let itemIndex = 0; itemIndex < values.length; itemIndex++) {
            const key = fieldMaskKey(id, itemIndex);
            if (!state.masks[key]) continue;
            if (itemIndex === index) { deleteMaskKey(key); continue; }
            shifted[fieldMaskKey(id, itemIndex > index ? itemIndex - 1 : itemIndex)] = state.masks[key];
            delete state.masks[key];
        }
        Object.assign(state.masks, shifted);
    }
    state.values[id] = nextValues;
    setCardValue(id, nextValues);
    if (state.pending[id]) updatePendingAfter(id, nextValues);
    saveEditorCharacterDebounced();
    renderCard();
    renderChat();
    renderPendingActions();
    persist();
}
function resolvePending(id, hunkIndex, action, index = null) {
    const pending = state.pending[id]; if (!pending) return;
    const target = index === null ? pending : { field: id, before: collectionItemValue(pending.before, index), after: collectionItemValue(pending.after, index) };
    const parts = index === null ? pendingDiffParts(target) : collectionPendingDiffParts(pending, index);
    const hunk = parts.find(part => part.type === 'hunk' && part.index === hunkIndex);
    if (!hunk) return;
    // The displayed hunk is calculated from the committed base and the current live
    // value, so its ranges are already the authoritative inverse. A hunk can contain
    // pieces from several tool records after semantic cleanup or overlapping edits;
    // requiring it to match exactly one historical record makes a valid revert fail.
    const before = record();
    checkpoint(`${fieldLabel(id, index)} AI proposal`, before, hunkChangeContent(hunk));
    if (index === null) {
        if (action === 'accept') {
            const before = asText(pending.before);
            pending.before = valueFromText(id, `${before.slice(0, hunk.beforeStart)}${hunk.added}${before.slice(hunk.beforeEnd)}`);
        } else {
            const after = asText(pending.after);
            pending.after = valueFromText(id, `${after.slice(0, hunk.afterStart)}${hunk.removed}${after.slice(hunk.afterEnd)}`);
            state.values[id] = deepCopy(pending.after);
            setCardValue(id, pending.after);
            saveEditorCharacterDebounced();
        }
    } else {
        if (action === 'accept') {
            const before = collectionItemValue(pending.before, index);
            pending.before = [...pending.before];
            pending.before[index] = `${before.slice(0, hunk.beforeStart)}${hunk.added}${before.slice(hunk.beforeEnd)}`;
        } else {
            const after = collectionItemValue(pending.after, index);
            pending.after = [...pending.after];
            pending.after[index] = `${after.slice(0, hunk.afterStart)}${hunk.removed}${after.slice(hunk.afterEnd)}`;
            state.values[id] = [...pending.after];
            setCardValue(id, state.values[id]);
            saveEditorCharacterDebounced();
        }
    }
    if (!pendingDiffParts(pending).some(part => part.type === 'hunk')) delete state.pending[id];
    if (action === 'reject') addCardNotice(fieldLabel(id, index), contextResult(fieldLabel(id, index), index === null ? asText(pending.after) : collectionItemValue(pending.after, index)));
    // Changes are applied when proposed. Accepting only clears the reversible marker;
    // rejecting applies the targeted inverse hunk to the live card.
    renderCard();
    renderChat();
    renderPendingActions();
    persist();
    return true;
}
function resolveAllPending(action) {
    const pendingEntries = Object.entries(state.pending);
    const hasLoreProposal = Boolean(state.lorebookProposal);
    if (!pendingEntries.length && !hasLoreProposal) return;
    const before = record();
    // A global decision is a field-level operation. Building and resolving every
    // character hunk separately makes revert-all quadratic in practice because each
    // hunk re-diffs, re-renders, checkpoints, and persists the entire editor.
    const content = pendingEntries
        .map(([id, pending]) => `${fieldLabel(id)}\n${changeContent(asText(pending.before), asText(pending.after))}`)
        .join('\n\n');
    checkpoint('All AI proposals', before, content);
    if (action === 'reject') {
        const conversation = activeConversation();
        const labels = [];
        for (const [id, pending] of pendingEntries) {
            const restored = deepCopy(pending.before);
            state.values[id] = restored;
            setCardValue(id, restored);
            const label = fieldLabel(id);
            labels.push(label);
            if (conversation) {
                conversation.messages.push({
                    id: uuidv4(),
                    role: 'system',
                    text: `Card change rejected: ${label}.\n${contextResult(label, asText(restored))}`,
                });
            }
        }
        state.pending = {};
        if (hasLoreProposal) resolveLorebookProposal('reject', { renderAfter: false });
        saveEditorCharacterDebounced();
        if (hasLoreProposal) labels.push('Character Book');
        toastr.info(`Card changes reverted: ${labels.join(', ')}`, 'Character card editor');
    }
    if (action === 'accept') { state.pending = {}; state.lorebookProposal = null; }
    renderCard();
    renderChat();
    renderPendingActions();
    persistWorkspace();
}
function addCardNotice(label, context = '') {
    toastr.info(`Card change rejected: ${label}`, 'Character card editor');
    const conversation = activeConversation();
    if (!conversation) return;
    conversation.messages.push({ id: uuidv4(), role: 'system', text: `Card change rejected: ${label}.${context ? `\n${context}` : ''}` });
    renderChat();
}
function toToolXml(pending) {
    const label = fieldById.get(pending.field)?.label || pending.field;
    const proposalText = (proposal, value) => proposal?.index === null || proposal?.index === undefined ? asText(value) : collectionItemValue(value, proposal.index);
    const proposals = pending.operations?.length ? pending.operations : [{ rewrite: true }];
    return proposals.map(proposal => {
        const proposalLabel = proposal.label || label;
        if (proposal.rewrite) return `<rewrite_card_field><field>${xmlText(proposalLabel)}</field><content>${xmlText(proposalText(proposal, pending.after))}</content></rewrite_card_field>`;
        if (proposal.operation === 'delete-span') {
            return `<delete_card_span><field>${xmlText(proposalLabel)}</field><from>${xmlText(proposal.from)}</from><until>${xmlText(proposal.until)}</until></delete_card_span>`;
        }
        if (proposal.operation === 'insert') {
            const anchor = proposal.anchor ? `<anchor>${xmlText(proposal.anchor)}</anchor>` : '';
            return `<insert_card_text><field>${xmlText(proposalLabel)}</field><content>${xmlText(proposal.content)}</content><position>${xmlText(proposal.position)}</position>${anchor}</insert_card_text>`;
        }
        return `<replace_card_text><field>${xmlText(proposalLabel)}</field><find>${xmlText(proposal.find)}</find><replace>${xmlText(proposal.replace)}</replace></replace_card_text>`;
    }).join('\n');
}
function syncToolCall(pending) {
    const message = state.conversations.flatMap(conversation => conversation.messages).find(item => item.id === pending.messageId);
    if (!message) return;
    const index = message.diffs?.findIndex(diff => diff.field === pending.field) ?? -1;
    if (index >= 0) message.diffs[index] = pending;
    message.toolXml = (message.diffs || [pending]).map(toToolXml).join('\n');
    message.raw = `${message.text || ''}${message.text && message.toolXml ? '\n' : ''}${message.toolXml}`;
}
function applyLiveEdit(edit) {
    const value = deepCopy(edit.after);
    state.values[edit.field] = value;
    for (const [key, ranges] of Object.entries(edit.maskUpdates || {})) {
        const index = key.endsWith(':main') ? null : Number(key.split(':').at(-1));
        setMaskRanges(key, index === null ? value : value[index], ranges);
    }
    setCardValue(edit.field, value);
    saveEditorCharacterDebounced();
}
function addPendingEdit(edit) {
    const existing = state.pending[edit.field];
    if (!existing) {
        state.pending[edit.field] = { ...edit, applied: true };
        return;
    }
    // The new edit was resolved against the existing combined proposal. Keep the
    // committed base so separated earlier hunks remain independently actionable;
    // diffing base to the new result also coalesces changes that now touch.
    // Do not mutate `existing`: the assistant message that introduced it keeps
    // the same object in its `diffs` array and must remain immutable in history.
    state.pending[edit.field] = {
        ...deepCopy(existing),
        after: deepCopy(edit.after),
        messageId: edit.messageId,
        operations: deepCopy(edit.operations),
        applied: true,
    };
}
function rawMessageText(message) {
    if (typeof message.raw === 'string') return message.raw;
    return `${message.text || ''}${message.text && message.toolXml ? '\n' : ''}${message.toolXml || ''}`;
}
function characterCount(value) {
    return Array.from(String(value ?? '')).length;
}
function lorebookChangeCounts(diff) {
    const beforeIds = diff?.beforeIds || [];
    const afterIds = diff?.afterIds || [];
    const beforeEntries = diff?.before?.entries || [];
    const afterEntries = diff?.after?.entries || [];
    const added = afterIds.filter(id => !beforeIds.includes(id)).length;
    const removed = beforeIds.filter(id => !afterIds.includes(id)).length;
    let updated = 0;
    for (const id of afterIds) {
        const beforeIndex = beforeIds.indexOf(id);
        if (beforeIndex < 0) continue;
        const afterIndex = afterIds.indexOf(id);
        if (JSON.stringify(beforeEntries[beforeIndex]) !== JSON.stringify(afterEntries[afterIndex])) updated++;
    }
    return { added, removed, updated };
}
function lorebookChangeSummary(diff) {
    const { added, removed, updated } = lorebookChangeCounts(diff);
    const parts = [];
    if (added) parts.push(`added ${added} ${added === 1 ? 'entry' : 'entries'}`);
    if (updated) parts.push(`updated ${updated} ${updated === 1 ? 'entry' : 'entries'}`);
    if (removed) parts.push(`removed ${removed} ${removed === 1 ? 'entry' : 'entries'}`);
    if (!parts.length) return 'Character Book unchanged';
    const summary = parts.join(', ');
    return `${summary[0].toUpperCase()}${summary.slice(1)}.`;
}
function editResultSummary(diffs) {
    if (Array.isArray(diffs) && editSummaryCache.has(diffs)) return editSummaryCache.get(diffs);
    let added = 0;
    let removed = 0;
    const loreSummaries = [];
    for (const diff of diffs || []) {
        if (diff.lorebook) {
            loreSummaries.push(lorebookChangeSummary(diff));
            continue;
        }
        const changes = pendingDiffParts(diff).filter(part => part.type === 'hunk').flatMap(hunkChanges);
        for (const change of changes) {
            added += characterCount(change.added);
            removed += characterCount(change.removed);
        }
    }
    const parts = [];
    if (added) parts.push(`Added ${added} ${added === 1 ? 'character' : 'characters'}`);
    if (removed) parts.push(`removed ${removed} ${removed === 1 ? 'character' : 'characters'}`);
    if (!parts.length) {
        const summary = loreSummaries.join(' ');
        if (Array.isArray(diffs)) editSummaryCache.set(diffs, summary);
        return summary;
    }
    const summary = parts.join(', ');
    const result = [`${summary[0].toUpperCase()}${summary.slice(1)}.`, ...loreSummaries].join(' ');
    if (Array.isArray(diffs)) editSummaryCache.set(diffs, result);
    return result;
}
function contextReadoutText(contextXml) {
    const match = String(contextXml || '').match(/<context\b[^>]*>([\s\S]*?)<\/context>/i);
    if (!match) return '';
    const document = new DOMParser().parseFromString(`<context>${match[1]}</context>`, 'application/xml');
    return (document.querySelector('parsererror') ? match[1] : document.documentElement.textContent || '').trim();
}
function lorebookReadoutText(resultXml) {
    const match = String(resultXml || '').match(/<character_book\b[^>]*>([\s\S]*?)<\/character_book>/i);
    if (!match) return '';
    const document = new DOMParser().parseFromString(`<character_book>${match[1]}</character_book>`, 'application/xml');
    const value = (document.querySelector('parsererror') ? match[1] : document.documentElement.textContent || '').trim();
    try {
        const entries = JSON.parse(value)?.entries || [];
        const names = entries.map((entry, index) => String(entry?.name || `Entry ${index + 1}`));
        const count = entries.length;
        return `${count} ${count === 1 ? 'entry' : 'entries'}${names.length ? `: ${names.join(', ')}` : ''}`;
    } catch {
        return value;
    }
}
function unchangedReadoutText(result) {
    const text = String(result || '').trim();
    return text.endsWith(UNCHANGED_READ_RESULT_SUFFIX) ? text : '';
}
function readResultReadouts(message) {
    if (message.readResults?.length) return message.readResults.map(result => contextReadoutText(result) || lorebookReadoutText(result) || unchangedReadoutText(result)).filter(Boolean);
    if (!message.toolXml) return [];
    const calls = parseCharacterDesignerToolCalls(message.toolXml || '').calls.filter(call => !call.error);
    const labels = new Set(parseReadRequests(calls).reads.map(read => read.contextLabel || read.label));
    const contextReadouts = [...String(message.toolResult || '').matchAll(/<context\b[^>]*>[\s\S]*?<\/context>/gi)]
        .map(match => contextReadoutText(match[0]))
        .filter(text => [...labels].some(label => text === `${label}:` || text.startsWith(`${label}:\n`)));
    const lorebookReadouts = [...String(message.toolResult || '').matchAll(/<character_book\b[^>]*>[\s\S]*?<\/character_book>/gi)]
        .map(match => lorebookReadoutText(match[0]))
        .filter(Boolean);
    const unchangedReadouts = String(message.toolResult || '').split('\n').map(unchangedReadoutText).filter(Boolean);
    return [...contextReadouts, ...lorebookReadouts, ...unchangedReadouts];
}
function contextToolResultText(result) {
    const target = String(result?.target || 'Tool');
    const output = String(result?.output || '').trim();
    const error = String(result?.error || '').trim();
    if (result?.status === 'error') return `${target} failed: ${error || 'The tool call could not be completed.'}`;
    if (result?.tool === 'random_keywords') return `Selected random keywords: ${output || '(none)'}`;
    return output || `${target} completed.`;
}
function contextToolResultReadouts(message) {
    let results = Array.isArray(message.contextToolResults) ? message.contextToolResults : [];
    // Workspaces saved before context results became first-class UI data still
    // contain the canonical XML sent back to the model. Recover those records so
    // an old avatar/keyword result also becomes visible after upgrading.
    if (!results.length && message.toolResult) {
        const document = new DOMParser().parseFromString(`<results>${String(message.toolResult)}</results>`, 'application/xml');
        if (!document.querySelector('parsererror')) {
            results = [...document.querySelectorAll('result')].map(node => ({
                tool: node.querySelector('tool')?.textContent || '',
                status: node.querySelector('status')?.textContent || '',
                target: node.querySelector('target')?.textContent || '',
                output: node.querySelector('output')?.textContent || '',
                error: node.querySelector('error')?.textContent || '',
            })).filter(result => ['random_keywords', 'set_avatar_from_attachment', 'set_name'].includes(result.tool));
        }
    }
    return results
        .filter(result => result && ['success', 'error'].includes(result.status))
        .map(result => ({ status: result.status, text: contextToolResultText(result), image: result.status === 'success' && typeof result.image === 'string' ? result.image : '' }));
}
function isUnchangedReadFailure(error) {
    const detail = error?.detail || error?.message || '';
    return error?.code === 'unchanged-card-section' || /byte-identical to the original card, so this read was refused\./.test(detail);
}
function groupToolFailures(errors) {
    const unchangedReads = errors.filter(isUnchangedReadFailure);
    if (unchangedReads.length < 2) return errors;
    const labels = [...new Set(unchangedReads.map(error => error?.proposal?.label).filter(Boolean))];
    const labelList = joinedLabels(labels);
    const sections = labels.length === 1 ? 'that section' : 'those sections';
    const grouped = {
        ...unchangedReads[0],
        code: 'unchanged-card-section',
        detail: `The current ${labelList} ${labels.length === 1 ? 'is' : 'are'} byte-identical to the original card, so these reads were refused. Read them only after ${sections} change or choose different sections.`,
        message: `${labelList} ${labels.length === 1 ? 'is' : 'are'} unchanged from the original card.`,
        proposal: { label: labelList },
        rawTool: unchangedReads.map(error => error?.rawTool).filter(Boolean).join('\n'),
        retryable: true,
    };
    const firstIndex = errors.indexOf(unchangedReads[0]);
    const result = errors.filter(error => !unchangedReads.includes(error));
    result.splice(firstIndex, 0, grouped);
    return result;
}
function toolResultBubbleHtml(message) {
    const errors = groupToolFailures([...(message.errors || []), ...(message.error ? [message.error] : [])]);
    const summary = editResultSummary(message.diffs);
    const readouts = readResultReadouts(message);
    const contextReadouts = contextToolResultReadouts(message);
    if (!summary && !readouts.length && !contextReadouts.length && !errors.length && !message.toolResultOverride) return '';
    if (messageEdit.toolResultId === message.id) {
        return `<article class="cc-message cc-message-editing cc-tool-result-message" data-tool-result-for="${escapeHtml(message.id)}"><div class="cc-message-edit-actions"><button class="cc-tool-result-edit-save menu_button" type="button" title="Confirm"><i class="fa-solid fa-check"></i></button><button class="cc-tool-result-edit-cancel menu_button" type="button" title="Cancel"><i class="fa-solid fa-xmark"></i></button></div><label class="cc-message-edit-label">Tool result<textarea class="text_pole cc-message-edit-input" rows="1" spellcheck="false">${escapeHtml(messageEdit.toolResultDraft)}</textarea></label></article>`;
    }
    if (message.toolResultOverride) {
        return `<article class="cc-message cc-message-has-edit cc-tool-result-message${message.outOfContext ? ' cc-out-of-context' : ''}" data-tool-result-for="${escapeHtml(message.id)}"><button class="cc-tool-result-edit cc-message-edit menu_button" type="button" title="Edit"><i class="fa-solid fa-pencil"></i></button><div class="cc-message-text">${formattedMessageText(message.toolResultOverride, 'system')}</div></article>`;
    }
    const summaryHtml = summary ? `<div class="cc-tool-result-summary">${escapeHtml(summary)}</div>` : '';
    const readoutsHtml = readouts.map(readout => `<div class="cc-tool-result-content">${escapeHtml(readout)}</div>`).join('');
    const contextHtml = contextReadouts.map(result => result.status === 'error'
        ? `<div class="cc-tool-error-text">${escapeHtml(result.text)}</div>`
        : `<div class="cc-tool-result-content">${escapeHtml(result.text)}${result.image ? `<img class="cc-tool-result-image" src="${escapeHtml(result.image)}" alt="Avatar">` : ''}</div>`).join('');
    const errorsHtml = errors.map(failedEditHtml).join('');
    return `<article class="cc-message cc-message-has-edit cc-tool-result-message${message.outOfContext ? ' cc-out-of-context' : ''}" data-tool-result-for="${escapeHtml(message.id)}"><button class="cc-tool-result-edit cc-message-edit menu_button" type="button" title="Edit"><i class="fa-solid fa-pencil"></i></button><div class="cc-tool-result-readout">${summaryHtml}${readoutsHtml}${contextHtml}${errorsHtml}</div></article>`;
}
function toolResultPlainText(message) {
    if (message.toolResultOverride !== undefined) return String(message.toolResultOverride);
    const errors = groupToolFailures([...(message.errors || []), ...(message.error ? [message.error] : [])]);
    return [
        editResultSummary(message.diffs),
        ...readResultReadouts(message),
        ...contextToolResultReadouts(message).map(result => result.text),
        ...errors.map(error => error?.detail || error?.message || 'The tool call could not be validated.'),
    ].filter(Boolean).join('\n\n');
}
function formattedMessageText(text, role, reasoning = false) {
    return messageFormatting(String(text || ''), role === 'user' ? '' : (currentCharacter()?.name || 'Assistant'), false, role === 'user', -1, {}, reasoning);
}
function resetMessageEdit() {
    Object.assign(messageEdit, { id: null, draft: '', reasoning: '', error: '' });
}
function resetToolResultEdit() {
    Object.assign(messageEdit, { toolResultId: null, toolResultDraft: '' });
}
function beginMessageEdit(messageId) {
    const message = activeConversation()?.messages.find(item => item.id === messageId);
    if (!message || message.streaming) return;
    resetToolResultEdit();
    Object.assign(messageEdit, {
        id: messageId,
        draft: message.role === 'assistant' ? rawMessageText(message) : message.text || '',
        reasoning: message.role === 'assistant' ? message.reasoning || '' : '',
        error: '',
    });
    renderChat();
    requestAnimationFrame(() => {
        const editor = document.querySelector(`.cc-message[data-message-id="${CSS.escape(messageId)}"]`);
        editor?.querySelectorAll('.cc-message-edit-input').forEach(textarea => autoSize(textarea));
        const textarea = editor?.querySelector('[data-edit-part="response"]');
        textarea?.focus();
        if (textarea instanceof HTMLTextAreaElement) {
            textarea.selectionStart = textarea.selectionEnd = textarea.value.length;
        }
    });
}
function cancelMessageEdit() {
    resetMessageEdit();
    renderChat();
}
function beginToolResultEdit(messageId) {
    const message = getConversationMessage(messageId);
    if (!message) return;
    resetMessageEdit();
    messageEdit.toolResultId = messageId;
    messageEdit.toolResultDraft = toolResultPlainText(message);
    renderChat();
    const textarea = $('#cc-editor-messages')?.querySelector(`[data-tool-result-for="${CSS.escape(messageId)}"] .cc-message-edit-input`);
    if (textarea) autoSize(textarea);
    textarea?.focus();
}
function cancelToolResultEdit() {
    resetToolResultEdit();
    renderChat();
}
function saveToolResultEdit(messageId) {
    const message = getConversationMessage(messageId);
    if (!message) return;
    message.toolResultOverride = messageEdit.toolResultDraft.trim();
    message.toolResultDisplay = message.toolResultOverride;
    resetToolResultEdit();
    renderChat();
    persist();
}
function saveMessageEdit(messageId) {
    const message = activeConversation()?.messages.find(item => item.id === messageId);
    if (!message) return;
    if (message.role !== 'assistant') {
        message.text = messageEdit.draft.trim();
        resetMessageEdit();
        renderChat();
        persist();
        return;
    }
    try {
        const sourceValues = copyFieldValues();
        const editedToolParse = parseCharacterDesignerToolCalls(messageEdit.draft);
        const editedTools = editedToolParse.calls.filter(call => !call.error);
        const parseFailures = editedToolParse.calls.filter(call => call.error).map(call => Object.assign(new Error(call.error.message), { detail: call.error.message }));
        const parsed = parseEdits(editedTools, sourceValues);
        const parsedLore = parseLorebookTools(editedTools, state.lorebook, state.loreEntryIds);
        // Report every bad call at once. Surfacing only the first turns fixing a
        // multi-call edit into one round trip per mistake.
        if (parseFailures.length || parsed.failures.length || parsedLore.failures.length) {
            const details = [...parseFailures, ...parsed.failures, ...parsedLore.failures].map(failure => failure?.detail || failure?.message || String(failure));
            throw Object.assign(new Error(details.join('\n')), { detail: [...new Set(details)].join('\n') });
        }
        const edits = parsed.edits;
        const before = snapshot();
        record(before);
        for (const edit of edits) {
            edit.messageId = messageId;
            applyLiveEdit(edit);
            addPendingEdit(edit);
        }
        const loreDiff = applyLorebookProposal(parsedLore, state.lorebook, state.loreEntryIds);
        const currentValues = copyFieldValues(getValue);
        const parsedReads = parseReadRequests(editedTools);
        const readResults = evaluateReadRequests(parsedReads.reads, currentValues, activeConversation()?.baseline);
        const loreReadResults = parsedLore.reads.map(read => loreReadResult(read, state.lorebook, state.loreEntryIds));
        const failures = [...parsedReads.failures, ...readResults.failures];
        message.raw = messageEdit.draft;
        message.text = stripXml(messageEdit.draft);
        message.reasoning = messageEdit.reasoning;
        message.diffs = [...edits, ...(loreDiff ? [loreDiff] : [])];
        message.toolXml = editedTools.map(block => block.xml).join('\n');
        message.toolResult = [edits.map(editContextResult).join('\n'), loreDiff ? loreSuccessResults(parsedLore) : '', readResults.results.join('\n'), loreReadResults.join('\n'), failures.map(toolFailureResult).join('\n')].filter(Boolean).join('\n');
        message.toolResultDisplay = message.toolResult;
        delete message.toolResultOverride;
        message.readResults = [...readResults.results, ...loreReadResults];
        if (failures.length) message.errors = failures.map(serializeToolFailure);
        else delete message.errors;
        delete message.error;
        updateKnownCardFields(activeConversation(), [
            ...edits.map(edit => edit.field),
            ...parsedReads.reads.map(read => read.id),
            ...failures.map(failure => failure?.proposal?.field),
        ]);
        resetMessageEdit();
        render();
        persist();
    } catch (error) {
        messageEdit.error = error?.detail || error?.message || String(error);
        renderChat();
    }
}
function messageBubbleHtml(message) {
    const reasoning = message.reasoning ? `<details class="cc-message-reasoning" ${resolveReasoningOpen(message) ? 'open' : ''}><summary>Reasoning</summary><div class="cc-message-reasoning-body">${formattedMessageText(message.reasoning, message.role, true)}</div></details>` : '';
    const displayText = message.text || '';
    const canEdit = !message.streaming;
    const canEditAttachments = message.role === 'user' && !message.streaming;
    const canFork = canEditAttachments && !activeGenerationController;
    const editButton = canEdit ? '<button class="cc-message-edit menu_button" type="button" title="Edit"><i class="fa-solid fa-pencil"></i></button>' : '';
    const forkButton = canFork ? '<button class="cc-message-fork menu_button" type="button" title="Fork conversation from here" aria-label="Fork conversation from here"><i class="fa-solid fa-code-branch"></i></button>' : '';
    const attachments = imageAttachmentsHtml(message.attachments, { editable: canEditAttachments });
    const addAttachment = canEditAttachments ? '<button class="cc-message-attachment-add menu_button" type="button" title="Add images" aria-label="Add images"><i class="fa-solid fa-paperclip"></i></button>' : '';
    const actions = canEdit ? `<div class="cc-message-actions">${forkButton}${addAttachment}${editButton}</div>` : '';
    const errors = [...(message.errors || []), ...(message.error ? [message.error] : [])];
    if (!(message.streaming || displayText || message.attachments?.length || canEditAttachments || message.reasoning || message.toolStream || message.toolXml || message.diffs?.length || errors.length)) return '';
    return `<article class="cc-message ${message.role === 'user' ? 'cc-user-message' : ''} ${message.outOfContext ? 'cc-out-of-context' : ''} ${canEdit ? 'cc-message-has-edit' : ''} ${canEditAttachments ? 'cc-message-has-attachment-action' : ''} ${canFork ? 'cc-message-has-fork-action' : ''}" data-message-id="${message.id}">${actions}${reasoning}<div class="cc-message-text">${messageTextContentsHtml(message)}</div>${attachments}${(message.diffs || []).map(diffHtml).join('')}</article>`;
}
function messageHtml(message) {
    if (messageEdit.id === message.id) {
        const editedMessage = getConversationMessage(messageEdit.id);
        const reasoning = editedMessage?.role === 'assistant'
            ? `<label class="cc-message-edit-label">Reasoning<textarea class="text_pole cc-message-edit-input cc-message-edit-reasoning-input" data-edit-part="reasoning" rows="1" spellcheck="false">${escapeHtml(messageEdit.reasoning)}</textarea></label>`
            : '';
        const label = editedMessage?.role === 'assistant' ? 'Response and tool calls' : 'Message';
        const roleClass = editedMessage?.role === 'user' ? ' cc-user-message' : '';
        const attachments = editedMessage?.role === 'user' ? imageAttachmentsHtml(editedMessage.attachments, { editable: true }) : '';
        const addAttachment = editedMessage?.role === 'user' ? '<button class="cc-message-attachment-add menu_button" type="button" title="Add images" aria-label="Add images"><i class="fa-solid fa-paperclip"></i></button>' : '';
        return `<article class="cc-message cc-message-editing${roleClass}" data-message-id="${editedMessage.id}"><div class="cc-message-edit-actions">${addAttachment}<button class="cc-message-edit-save menu_button" type="button" title="Confirm"><i class="fa-solid fa-check"></i></button><button class="cc-message-edit-cancel menu_button" type="button" title="Cancel"><i class="fa-solid fa-xmark"></i></button></div>${reasoning}<label class="cc-message-edit-label">${label}<textarea class="text_pole cc-message-edit-input" data-edit-part="response" rows="1" spellcheck="false">${escapeHtml(messageEdit.draft)}</textarea></label>${attachments}${messageEdit.error ? `<div class="cc-message-edit-error">${escapeHtml(messageEdit.error)}</div>` : ''}</article>`;
    }
    return `${messageBubbleHtml(message)}${toolResultBubbleHtml(message)}`;
}
// Only the shape messageHtml() emits while streaming can be updated in place. Once an
// edit button, diffs or errors are due, the article has to be rebuilt instead.
function canPatchStreamingMessage(message) {
    return Boolean(message.streaming) && messageEdit.id !== message.id
        && !message.diffs?.length && !message.errors?.length && !message.error;
}
function patchReasoning(article, anchor, message, reasoning, changed) {
    let details = article.querySelector(':scope > .cc-message-reasoning');
    if (!reasoning) { details?.remove(); return; }
    if (!details) {
        details = document.createElement('details');
        details.className = 'cc-message-reasoning';
        details.innerHTML = '<summary>Reasoning</summary><div class="cc-message-reasoning-body"></div>';
        anchor.before(details);
        changed = true;
    }
    bindReasoningToggle(details);
    const body = details.querySelector(':scope > .cc-message-reasoning-body');
    const shouldFollow = reasoningAutoFollow.get(body) !== false;
    if (changed) {
        if (body) body.innerHTML = formattedMessageText(reasoning, message.role, true);
    }
    // Streaming may continue after the user explicitly opens or closes reasoning, so
    // always resolve the open state from the message model instead of the live DOM.
    setReasoningDetailsOpen(details, resolveReasoningOpen(message));
    // The assistant message remains "streaming" while its main response is being
    // written. Only move the reasoning scroller when reasoning itself changed;
    // otherwise every response repaint overrides the user's reading position.
    if (body && changed && message.streaming && shouldFollow && details.open) {
        requestAnimationFrame(() => scrollReasoningIntoView(body));
    } else if (body) {
        requestAnimationFrame(() => updateReasoningFades(body));
    }
}
// Compared against what this message last rendered rather than against the DOM, so an
// unchanged part is skipped outright instead of being formatted and written identically.
function patchStreamingMessage(article, message) {
    if (!canPatchStreamingMessage(message)) return false;
    const textNode = article.querySelector(':scope > .cc-message-text');
    if (!textNode) return false;
    const rendered = streamRenderCache.get(message) ?? { reasoning: '', text: '', raw: '', toolStream: '' };
    const reasoning = message.reasoning || '';
    const text = message.text || '';
    const raw = message.raw || '';
    const toolStream = message.toolStream || '';
    patchReasoning(article, textNode, message, reasoning, reasoning !== rendered.reasoning);
    if (text !== rendered.text || raw !== rendered.raw || toolStream !== rendered.toolStream) textNode.innerHTML = messageTextContentsHtml(message);
    streamRenderCache.set(message, { reasoning, text, raw, toolStream });
    return true;
}
// Streaming repaints only touch the message being written, and within it only the parts
// that actually changed, so a selection, a caret or an open <details> elsewhere in the
// transcript survives the response instead of being rebuilt ten times a second.
function renderStreamingMessage(message) {
    const messages = $('#cc-editor-messages');
    const existing = messages.querySelector(`.cc-message[data-message-id="${CSS.escape(message.id)}"]`);
    if (!existing) { renderChat(); return; }
    if (messages.scrollHeight - messages.scrollTop - messages.clientHeight >= 48) {
        streamMessageAutoFollow.set(message, false);
    }
    if (!patchStreamingMessage(existing, message)) {
        const html = messageHtml(message);
        if (html) existing.outerHTML = html; else existing.remove();
    }
    followStreamingMessage(messages, message);
}
function updateStreamingMessage(message, response, streamedReasoning = '') {
    const parsedReasoning = parseReasoningStream(response);
    const visibleResponse = parsedReasoning?.content ?? response;
    // The same growing response previously went through the XML parser twice per
    // streaming tick. Parse it once, without retaining every transient prefix.
    const toolParse = parseCharacterDesignerToolCalls(visibleResponse, { cache: false });
    message.raw = visibleResponse;
    message.text = streamedProse(visibleResponse, toolParse);
    message.toolStream = streamedToolText(visibleResponse, toolParse);
    message.reasoning = streamedReasoning || parsedReasoning?.reasoning || '';
    message.isThinking = Boolean(parsedReasoning?.isThinking);
}
function scheduleStreamRender(message, updateMessage) {
    if (streamRenderTimer) return;
    const wait = Math.max(0, STREAM_RENDER_INTERVAL - (performance.now() - lastStreamRender));
    streamRenderTimer = setTimeout(() => {
        streamRenderTimer = 0;
        lastStreamRender = performance.now();
        updateMessage();
        renderStreamingMessage(message);
    }, wait);
}
function conversationNavigationAnchors(messages) {
    // A response can be emitted in several assistant messages while tools run. Treat
    // that contiguous run as one turn, so navigation remains user, assistant, user.
    let previousRole = null;
    return [...messages.children].filter(message => {
        if (!message.matches('.cc-message[data-message-id]')) return false;
        const role = message.classList.contains('cc-user-message') ? 'user' : 'assistant';
        const isNewTurn = role !== previousRole;
        previousRole = role;
        return isNewTurn;
    });
}
function messageScrollTop(messages, message) {
    return messages.scrollTop + message.getBoundingClientRect().top - messages.getBoundingClientRect().top;
}
function followStreamingMessage(messages, message) {
    if (streamMessageAutoFollow.get(message) !== true) return;
    const article = messages.querySelector(`.cc-message[data-message-id="${CSS.escape(message.id)}"]`);
    if (!article) return;
    const messageTop = Math.max(0, messageScrollTop(messages, article));
    const maxScrollTop = Math.max(0, messages.scrollHeight - messages.clientHeight);
    messages.scrollTop = Math.min(maxScrollTop, messageTop);
    // Once the response fills the viewport, pin its beginning at the top. Further
    // streaming may grow below the viewport, but never pushes that beginning away.
    if (maxScrollTop >= messageTop - 1) streamMessageAutoFollow.set(message, false);
}
function updateMessageNavigationButtons() {
    const messages = $('#cc-editor-messages');
    const previous = $('#cc-editor-previous-message');
    const next = $('#cc-editor-next-message');
    if (!messages || !previous || !next) return;
    const maxScrollTop = Math.max(0, messages.scrollHeight - messages.clientHeight);
    previous.disabled = messages.scrollTop <= 1;
    next.disabled = maxScrollTop <= 1 || messages.scrollTop >= maxScrollTop - 1;
}
function fastScrollToConversationMessage(messages, top) {
    cancelAnimationFrame(messageNavigationScrollFrame);
    const start = messages.scrollTop;
    const distance = top - start;
    if (Math.abs(distance) < 1) return;
    const startedAt = performance.now();
    const duration = 120;
    const step = now => {
        const progress = Math.min((now - startedAt) / duration, 1);
        // Ease out: it moves quickly, then settles cleanly on the message.
        messages.scrollTop = start + distance * (1 - (1 - progress) ** 3);
        if (progress < 1) messageNavigationScrollFrame = requestAnimationFrame(step);
        else updateMessageNavigationButtons();
    };
    messageNavigationScrollFrame = requestAnimationFrame(step);
}
function scrollToConversationMessage(direction) {
    const messages = $('#cc-editor-messages');
    if (!messages) return;
    const anchors = conversationNavigationAnchors(messages);
    const currentIndex = anchors.reduce((index, message, candidateIndex) => (
        messageScrollTop(messages, message) <= messages.scrollTop + MESSAGE_NAVIGATION_TOLERANCE ? candidateIndex : index
    ), 0);
    const target = anchors[currentIndex + direction];
    if (!target) return;
    fastScrollToConversationMessage(messages, Math.max(0, messageScrollTop(messages, target) - MESSAGE_NAVIGATION_OFFSET));
}
function bindChatEvents(messages) {
    if (boundChatContainers.has(messages)) return;
    boundChatContainers.add(messages);
    messages.addEventListener('click', event => {
        const button = event.target instanceof Element ? event.target.closest('button') : null;
        if (!button || !messages.contains(button)) return;
        const message = button.closest('.cc-message');
        if (button.matches('.cc-diff-jump')) {
            if (button.dataset.lorebook !== undefined) snapToLoreEdit();
            else snapToFieldEdit(button.dataset.field);
        } else if (button.matches('.cc-tool-result-edit-save')) {
            saveToolResultEdit(button.closest('.cc-tool-result-message')?.dataset.toolResultFor);
        } else if (button.matches('.cc-tool-result-edit-cancel')) {
            cancelToolResultEdit();
        } else if (button.matches('.cc-tool-result-edit')) {
            beginToolResultEdit(button.closest('.cc-tool-result-message')?.dataset.toolResultFor);
        } else if (button.matches('.cc-message-edit-save')) {
            saveMessageEdit(message?.dataset.messageId);
        } else if (button.matches('.cc-message-edit-cancel')) {
            cancelMessageEdit();
        } else if (button.matches('.cc-message-edit')) {
            beginMessageEdit(message?.dataset.messageId);
        } else if (button.matches('.cc-message-fork')) {
            forkConversationAtMessage(message?.dataset.messageId);
        } else if (button.matches('.cc-image-attachment-delete')) {
            removeMessageAttachment(button);
        } else if (button.matches('.cc-message-attachment-add')) {
            openAttachmentPicker(message?.dataset.messageId);
        }
    });
    messages.addEventListener('input', event => {
        const textarea = event.target instanceof Element ? event.target.closest('.cc-message-edit-input') : null;
        if (!(textarea instanceof HTMLTextAreaElement)) return;
        if (textarea.closest('.cc-tool-result-message')) messageEdit.toolResultDraft = textarea.value;
        else if (textarea.dataset.editPart === 'reasoning') messageEdit.reasoning = textarea.value;
        else messageEdit.draft = textarea.value;
        messageEdit.error = '';
        autoSize(textarea);
    });
    messages.addEventListener('paste', event => {
        const textarea = event.target instanceof Element ? event.target.closest('.cc-user-message .cc-message-edit-input[data-edit-part="response"]') : null;
        if (!(textarea instanceof HTMLTextAreaElement)) return;
        const files = Array.from(event.clipboardData?.files || []).filter(file => file.type.startsWith('image/'));
        if (!files.length) return;
        event.preventDefault();
        void uploadImageAttachments(files, textarea.closest('.cc-message')?.dataset.messageId);
    });
}
function chatNodeKey(node) {
    if (!(node instanceof HTMLElement)) return undefined;
    if (node.id) return node.id;
    if (node.dataset.messageId) return `message:${node.dataset.messageId}`;
    if (node.dataset.toolResultFor) return `result:${node.dataset.toolResultFor}`;
    return undefined;
}
function renderChat() {
    const messages = $('#cc-editor-messages'); const conversation = activeConversation();
    const scrollTop = messages.scrollTop;
    const keepAtBottom = messages.scrollHeight - messages.scrollTop - messages.clientHeight < 48;
    const streamScrollMessage = (conversation?.messages || []).findLast(message => streamMessageAutoFollow.has(message));
    if (streamScrollMessage && !keepAtBottom) streamMessageAutoFollow.set(streamScrollMessage, false);
    const target = messages.cloneNode(false);
    target.innerHTML = (conversation?.messages || []).map(message => messageHtml(message)).join('');
    morphdom(messages, target, { childrenOnly: true, getNodeKey: chatNodeKey, onBeforeElUpdated: preserveRuntimeBindingAttributes });
    bindChatEvents(messages);
    messages.querySelectorAll('.cc-message-reasoning').forEach(details => {
        bindReasoningToggle(details);
        const messageId = details.closest('.cc-message')?.dataset.messageId;
        const message = messageId ? getConversationMessage(messageId) : null;
        if (!message?.streaming && streamRenderCache.has(message)) {
            const body = details.querySelector(':scope > .cc-message-reasoning-body');
            if (body && reasoningAutoFollow.get(body) !== false) requestAnimationFrame(() => scrollReasoningIntoView(body, true));
            streamRenderCache.delete(message);
        }
    });
    if (streamScrollMessage) {
        if (streamMessageAutoFollow.get(streamScrollMessage) === true) {
            followStreamingMessage(messages, streamScrollMessage);
        } else {
            // Finishing a response replaces its streaming-only markup with actions,
            // tool results and diffs. Those changes can make the browser choose a
            // different scroll anchor, so preserve the reading position explicitly.
            messages.scrollTop = scrollTop;
        }
        if (!streamScrollMessage.streaming) streamMessageAutoFollow.delete(streamScrollMessage);
    } else if (keepAtBottom) {
        messages.scrollTop = messages.scrollHeight;
    } else {
        messages.scrollTop = scrollTop;
    }
    updateMessageNavigationButtons();
    $('#cc-editor-composer').disabled = false;
    $('#cc-editor-attach').disabled = Boolean(activeGenerationController) || uploadingAttachments;
    $('#cc-editor-send').disabled = uploadingAttachments && !activeGenerationController;
    const send = $('#cc-editor-send');
    const icon = send.querySelector('i');
    send.classList.toggle('cc-generating', Boolean(activeGenerationController));
    icon.className = activeGenerationController ? 'fa-solid fa-circle-stop' : 'fa-solid fa-paper-plane';
    send.title = activeGenerationController ? 'Stop generating' : 'Send';
    renderDraftAttachments();
    renderCardChangeNotice();
    renderReferencePicker();
}
function pendingHunks() {
    return [...($('#cc-editor-card')?.querySelectorAll('.cc-pending-hunk') || [])];
}
function pendingEditTargets() {
    const targets = [];
    for (const section of CARD_SECTIONS) {
        if (section.id === 'lorebook') {
            if (state.lorebookProposal) {
                const beforeIds = state.lorebookProposal.beforeIds || [];
                const currentIds = state.loreEntryIds || [];
                for (const entryId of currentIds) {
                    if (!beforeIds.includes(entryId)) {
                        targets.push({ key: `lorebook:new:${entryId}`, section: section.id, lorebook: true, entryId, added: true });
                        continue;
                    }
                    for (const property of ['name', 'keys', 'constant', 'content']) {
                        const pending = lorePendingChange(entryId, property);
                        if (!pending) continue;
                        for (const part of pendingDiffParts(pending).filter(item => item.type === 'hunk')) {
                            targets.push({ key: `lorebook:${entryId}:${property}:${part.index}`, section: section.id, lorebook: true, entryId, property, hunk: part.index });
                        }
                    }
                }
                const hasRemovedEntries = beforeIds.some(entryId => !currentIds.includes(entryId));
                if (!targets.some(target => target.lorebook) && hasRemovedEntries) targets.push({ key: 'lorebook:removed', section: section.id, lorebook: true });
            }
            continue;
        }
        for (const field of section.fields) {
            const pending = state.pending[field];
            if (!pending) continue;
            if (isCollection(field)) {
                const before = Array.isArray(pending.before) ? pending.before : [];
                const after = Array.isArray(pending.after) ? pending.after : [];
                for (let index = 0; index < Math.max(before.length, after.length); index++) {
                    const parts = collectionPendingDiffParts(pending, index);
                    for (const part of parts.filter(item => item.type === 'hunk')) {
                        targets.push({ key: `field:${field}:${index}:${part.index}`, section: section.id, field, index, hunk: part.index });
                    }
                }
                continue;
            }
            for (const part of pendingDiffParts(pending).filter(item => item.type === 'hunk')) {
                targets.push({ key: `field:${field}:main:${part.index}`, section: section.id, field, index: null, hunk: part.index });
            }
        }
    }
    return targets;
}
function pendingTargetElement(target) {
    if (target.lorebook && target.entryId && target.property !== undefined) {
        return pendingHunks().find(hunk => {
            const field = hunk.closest('.cc-lore-pending-field');
            return field?.dataset.loreEntry === target.entryId
                && field?.dataset.loreProperty === target.property
                && Number(hunk.dataset.hunk) === target.hunk;
        }) || null;
    }
    return pendingHunks().find(hunk => {
        const field = hunk.closest('.cc-pending-field');
        const index = field?.dataset.index === undefined ? null : Number(field.dataset.index);
        return field?.dataset.field === target.field && index === target.index && Number(hunk.dataset.hunk) === target.hunk;
    }) || null;
}
function showCardPane() {
    const editor = $('#character-card-editor');
    if (!editor) return;
    editor.dataset.mobilePane = 'card';
    document.querySelectorAll('.cc-editor-mobile-tabs button').forEach(button => button.classList.toggle('selected', button.dataset.pane === 'card'));
    requestAnimationFrame(refreshFieldLayoutAfterResize);
}
function scrollToPendingHunk(hunk) {
    const card = $('#cc-editor-card');
    if (!card || !hunk?.isConnected) return;
    showCardPane();
    requestAnimationFrame(() => {
        if (!hunk.isConnected) return;
        snappedHunk?.classList.remove('cc-pending-hunk-current');
        snappedHunk = hunk;
        snappedHunk.classList.add('cc-pending-hunk-current');
        const cardRect = card.getBoundingClientRect();
        const hunkRect = hunk.getBoundingClientRect();
        const field = hunk.closest('.cc-code-field');
        let projectedHunkTop = hunkRect.top;
        let projectedHunkHeight = hunkRect.height;

        // Long fields have their own capped scroll area. Moving only the card pane
        // cannot reveal a hunk clipped inside that field; it merely drives the pane
        // to its bottom. Scroll the nested field first and use the hunk's projected
        // position there when centering the outer pane.
        if (field && field.scrollHeight > field.clientHeight) {
            const fieldRect = field.getBoundingClientRect();
            const fieldCenterOffset = Math.max(8, (field.clientHeight - Math.min(hunkRect.height, field.clientHeight)) / 2);
            const unclampedFieldTop = field.scrollTop + hunkRect.top - fieldRect.top - fieldCenterOffset;
            const fieldTop = Math.min(Math.max(0, unclampedFieldTop), field.scrollHeight - field.clientHeight);
            projectedHunkTop -= fieldTop - field.scrollTop;
            projectedHunkHeight = Math.min(projectedHunkHeight, field.clientHeight);
            field.scrollTo({ top: fieldTop, behavior: 'smooth' });
        }

        const cardCenterOffset = Math.max(8, (card.clientHeight - Math.min(projectedHunkHeight, card.clientHeight)) / 2);
        const unclampedCardTop = card.scrollTop + projectedHunkTop - cardRect.top - cardCenterOffset;
        const cardTop = Math.min(Math.max(0, unclampedCardTop), Math.max(0, card.scrollHeight - card.clientHeight));
        card.scrollTo({ top: cardTop, behavior: 'smooth' });
        showHunkControls(hunk);
        positionPendingControls();
    });
}
function snapToFieldEdit(id) {
    switchCardSection(cardSectionByField.get(id));
    const target = pendingHunks().find(hunk => hunk.closest('.cc-pending-field')?.dataset.field === id);
    if (target) {
        const field = target.closest('.cc-pending-field');
        snappedEditKey = `field:${id}:${field?.dataset.index ?? 'main'}:${target.dataset.hunk}`;
        scrollToPendingHunk(target);
    }
}
function snapToLoreEdit(target = null) {
    showCardPane();
    switchCardSection('lorebook');
    if (state.lorebookProposal && !target) snappedEditKey = 'lorebook';
    const hunk = target ? pendingTargetElement(target) : null;
    if (hunk) {
        scrollToPendingHunk(hunk);
        return;
    }
    const element = target?.entryId
        ? document.getElementById(`cc-lore-entry-${target.entryId}`)
        : $('#cc-field-lorebook');
    element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    element?.focus?.({ preventScroll: true });
}
function snapToPendingEdit(direction) {
    const targets = pendingEditTargets();
    if (!targets.length) return;
    const currentIndex = targets.findIndex(target => target.key === snappedEditKey);
    const nextIndex = currentIndex < 0
        ? (direction > 0 ? 0 : targets.length - 1)
        : (currentIndex + direction + targets.length) % targets.length;
    const target = targets[nextIndex];
    snappedEditKey = target.key;
    if (target.lorebook) {
        snapToLoreEdit(target);
        return;
    }
    showCardPane();
    switchCardSection(target.section);
    const hunk = pendingTargetElement(target);
    if (hunk) scrollToPendingHunk(hunk);
}
function renderPendingActions() {
    const pendingCount = Object.keys(state.pending).length + (state.lorebookProposal ? 1 : 0);
    const proposedEditCount = pendingEditTargets().length;
    const acceptAll = $('#cc-editor-accept-all');
    const rejectAll = $('#cc-editor-reject-all');
    const previousEdit = $('#cc-editor-previous-edit');
    const nextEdit = $('#cc-editor-next-edit');
    // AI changes are applied immediately, but remain pending so the user can
    // either keep all of them or revert all of them in one action.
    acceptAll.hidden = false;
    acceptAll.disabled = rejectAll.disabled = pendingCount === 0;
    previousEdit.disabled = nextEdit.disabled = proposedEditCount === 0;
    acceptAll.title = pendingCount ? `Accept changes in ${pendingCount} field${pendingCount === 1 ? '' : 's'}` : 'No changes to accept';
    rejectAll.title = pendingCount ? `Revert changes in ${pendingCount} field${pendingCount === 1 ? '' : 's'}` : 'No changes to revert';
    previousEdit.title = proposedEditCount ? `Previous applied edit (${proposedEditCount})` : 'No applied edits';
    nextEdit.title = proposedEditCount ? `Next applied edit (${proposedEditCount})` : 'No applied edits';
}
// The shared drawer handler opens this panel whether or not a character is selected,
// so there has to be something coherent to show when there is no card to edit.
function renderNoCharacter() {
    collectionDrafts.clear();
    void closeCustomInstructionsPopup();
    closeReferencePicker();
    $('#cc-editor-name').textContent = 'No character selected';
    $('#cc-editor-card').innerHTML = '<div class="cc-editor-empty">Select a character to edit its card.</div>';
    $('#cc-editor-messages').innerHTML = '';
    for (const selector of ['#cc-editor-add-references', '#cc-editor-previous-edit', '#cc-editor-next-edit', '#cc-editor-previous-message', '#cc-editor-next-message', '#cc-editor-mask-selection', '#cc-editor-clear-masks', '#cc-editor-custom-instructions-button', '#cc-editor-accept-all', '#cc-editor-reject-all', '#cc-editor-history', '#cc-editor-new-chat', '#cc-editor-attach', '#cc-editor-send']) {
        $(selector).disabled = true;
    }
    $('#cc-editor-questioning-mode').disabled = false;
    $('#cc-editor-questioning-mode').value = getQuestioningMode();
    const composer = $('#cc-editor-composer');
    composer.value = '';
    composer.disabled = true;
    $('#cc-editor-draft-attachments').innerHTML = '';
    $('#cc-editor-draft-attachments').hidden = true;
    $('#cc-editor-reference-count').hidden = true;
    updateMessageNavigationButtons();
}
function render() {
    $('#cc-editor-name').textContent = currentCharacter()?.name || data().name || 'Character';
    $('#character-card-editor').style.setProperty('--cc-card-width', `${state.cardWidth}%`);
    // Undone by renderNoCharacter, which disables the whole header.
    $('#cc-editor-custom-instructions-button').disabled = $('#cc-editor-history').disabled = $('#cc-editor-new-chat').disabled = false;
    $('#cc-editor-questioning-mode').value = getQuestioningMode();
    renderCard(); renderChat();
    renderPendingActions();
    renderCustomInstructions();
    updateCardMaskActions();
    const composer = $('#cc-editor-composer');
    composer.value = state.draft || '';
    composer.style.height = '';
}
function snapshotSection(label, value) {
    const text = String(value ?? '');
    return `${label}:\n${text}`;
}
function snapshotText(values = {}) {
    const sections = [];
    for (const { id, label } of FIELDS) {
        const value = Object.hasOwn(values, id) ? values[id] : liveValue(id);
        if (isCollection(id)) {
            const items = Array.isArray(value) ? value : [];
            if (!items.length) sections.push(`${label}:\n`);
            items.forEach((item, index) => sections.push(snapshotSection(fieldLabel(id, index), item)));
            continue;
        }
        sections.push(snapshotSection(label, value));
    }
    const book = Object.hasOwn(values, '__lorebook') ? values.__lorebook : state.lorebook;
    const ids = Object.hasOwn(values, '__loreEntryIds') ? values.__loreEntryIds : state.loreEntryIds;
    if (!book) sections.push('Character Book:\n(none)');
    else {
        sections.push(`Character Book:\n${JSON.stringify({ entries: book.entries.map((entry, index) => ({ entry_id: ids[index], field: formatLorebookContentField(ids[index]), name: loreEntryLabel(entry, index), enabled: entry.enabled, constant: entry.constant, keys: entry.keys, content: String(entry.content || '') })) }, null, 2)}`);
    }
    return sections.join('\n\n');
}
function getQuestioningMode() {
    const value = accountStorage.getItem(CHARACTER_DESIGNER_MODE_KEY);
    return ['Adaptive', 'Interview', 'Autonomous'].includes(value) ? value : 'Adaptive';
}
async function selectRandomKeywords(parameters, signal) {
    const count = parameters.count;
    if (!Number.isInteger(count) || count < 1 || count > 100) throw new Error('count must be an integer from 1 through 100.');
    const response = await fetch('/api/character-designer/random-keywords', {
        method: 'POST', headers: getRequestHeaders(), body: JSON.stringify({ count }), signal,
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result?.error || 'Could not select keywords.');
    return result.keywords;
}
async function setAvatarFromAttachment(parameters, signal) {
    if (typeof parameters.image_id !== 'string' || !parameters.image_id.trim()) throw new Error('image_id must be a non-empty string.');
    const attachment = findImageAttachment(parameters.image_id.trim());
    if (!attachment) throw new Error(`No image ${parameters.image_id} exists in this editor conversation.`);
    const image = await fetch(attachment.url, { signal });
    if (!image.ok) throw new Error(`Could not fetch the requested attachment (HTTP ${image.status}).`);
    const blob = await image.blob();
    if (!blob.type.startsWith('image/')) throw new Error('The requested attachment is not a supported image.');
    const form = new FormData();
    form.append('avatar', blob, attachment.title || 'avatar.png');
    form.append('avatar_url', currentCharacter()?.avatar || '');
    const upload = await fetch('/api/characters/edit-avatar', { method: 'POST', headers: getRequestHeaders({ omitContentType: true }), body: form, signal });
    if (!upload.ok) throw new Error(await upload.text() || 'Could not save the character avatar.');
    saveEditorCharacterDebounced();
    toastr.success('Avatar updated from editor attachment.', 'Character Designer');
    return 'Avatar updated.';
}
async function setCharacterName(parameters) {
    const name = typeof parameters.name === 'string' ? parameters.name.trim() : '';
    if (!name || name === '.') throw new Error('name must be a non-empty string.');
    const character = currentCharacter();
    if (!character?.avatar) throw new Error('No character is open in the editor.');
    if (character.name === name) return `Name is already ${name}.`;
    if (selectedCharacter()?.avatar !== character.avatar) throw new Error('Select this character before renaming it.');
    // The server moves the avatar file, chats and this avatar-keyed workspace, so
    // flush the workspace first and follow the new avatar key in place. That keeps
    // the live conversation instead of reloading it from disk mid-response.
    cancelDebounce(persist);
    persistWorkspace();
    await workspaceSavePromise;
    const oldAvatar = character.avatar;
    const follow = (from, to) => { if (from === oldAvatar && workspaceAvatarUrl === from) workspaceAvatarUrl = to; };
    eventSource.on(event_types.CHARACTER_RENAMED, follow);
    try {
        if (!await renameCharacter(name, { silent: true, renameChats: true })) throw new Error('The character could not be renamed.');
    } finally {
        eventSource.removeListener(event_types.CHARACTER_RENAMED, follow);
    }
    $('#cc-editor-name').textContent = currentCharacter()?.name || name;
    return `Name set to ${name}.`;
}
function registerCharacterDesignerTools() {
    if (ToolManager.getXmlScopeDefinitions(CHARACTER_DESIGNER_XML_SCOPE).length) return;
    for (const tool of CHARACTER_DESIGNER_TOOL_SPECS) {
        ToolManager.registerXmlScopeTool(CHARACTER_DESIGNER_XML_SCOPE, {
            name: tool.name,
            displayName: tool.name.replaceAll('_', ' '),
            description: tool.description,
            parameters: { type: 'object', properties: tool.properties, required: tool.required || [], additionalProperties: false },
            action: tool.action || (parameters => parameters),
        });
    }
}
function parseCharacterDesignerToolCalls(text, { cache = true } = {}) {
    const source = String(text || '');
    if (cache && toolParseCache.has(source)) {
        const cached = toolParseCache.get(source);
        // Refresh insertion order to keep frequently rendered messages resident.
        toolParseCache.delete(source);
        toolParseCache.set(source, cached);
        return cached;
    }
    const parsed = ToolManager.findAndParseXmlScopeCalls(CHARACTER_DESIGNER_XML_SCOPE, source);
    for (const segment of parsed.segments.filter(segment => segment.type === 'tool')) {
        const root = String(segment.raw_xml || '').trim().match(/^<([A-Za-z_][\w:.-]*)\b/);
        if (!root || String(segment.raw_xml || '').trim().toLowerCase().endsWith(`</${root[1].toLowerCase()}>`)) continue;
        segment.parse_error = {
            code: 'incomplete_tool_call',
            tool_name: segment.tool_call?.tool || segment.detected_tool_name,
            message: 'The XML tool call ended before its closing tag.',
        };
        segment.tool_call = null;
        parsed.hasErrors = true;
        parsed.shouldContinue = false;
    }
    const result = {
        parsed,
        calls: parsed.segments.filter(segment => segment.type === 'tool').map(segment => ({
            name: segment.tool_call?.tool || segment.detected_tool_name,
            xml: segment.raw_xml,
            args: segment.tool_call?.args || {},
            continue: segment.tool_call?.continue === true,
            error: segment.parse_error || null,
            start: segment.startIndex,
            end: segment.endIndex,
        })),
    };
    if (cache) {
        toolParseCache.set(source, result);
        while (toolParseCache.size > TOOL_PARSE_CACHE_LIMIT) toolParseCache.delete(toolParseCache.keys().next().value);
    }
    return result;
}
function referenceDescriptionReads(conversation) {
    return new Set(conversation.messages.flatMap(message => message.readReferenceDescriptionCardIds || []));
}
function rememberReferenceDescriptionReads(message, parsedReads) {
    const ids = [...new Set(parsedReads.reads
        .filter(read => !read.target.writable && read.id === 'description')
        .map(read => read.target.id))];
    if (ids.length) message.readReferenceDescriptionCardIds = ids;
}
async function characterDesignerMetadata(conversation) {
    const referenceIds = normalizeReferenceCardIds(conversation.referenceCards);
    await Promise.all(referenceIds.map(id => unshallowCharacter(characters.findIndex(character => cardId(character) === id))));
    const references = referenceIds.map(characterByCardId);
    const descriptionsRead = referenceDescriptionReads(conversation);
    const cardWorkspace = {
        current_card: {
            card_id: cardId(currentCharacter()),
            name: String(currentCharacter()?.name || 'Character'),
            writable: true,
        },
        reference_cards: await Promise.all(references.map(character => compactReferenceCard(character, !descriptionsRead.has(cardId(character))))),
    };
    const attachments = conversation.messages.flatMap(message => normalizeImageAttachments(message.attachments).map(attachment => ({
        image_id: attachmentDisplayLabel(attachment),
        playable_media_url: attachment.url,
    })));
    const metadata = { card_workspace: cardWorkspace };
    if (attachments.length) metadata.attachments = attachments;
    return metadata;
}
function buildCharacterDesignerPrompt({ questioningMode = getQuestioningMode(), customInstructions = '', originalCard = {}, metadata = {} } = {}) {
    const hidden = hiddenCardValues();
    return renderCharacterDesignerPrompt({
        questioningMode,
        customInstructions: redactCharacterCardValues(customInstructions, hidden),
        originalCard: redactCharacterCardValues(snapshotText(modelVisibleCardValues(originalCard)), hidden),
        toolDefinitions: ToolManager.getXmlScopePrompt(CHARACTER_DESIGNER_XML_SCOPE),
        metadata: redactModelPayload(metadata, hidden),
        promptResource: characterDesignerPromptResource,
    });
}
function resolveToolField(label) {
    const normalized = normalizeCharacterDesignerFieldLabel(label);
    const alias = resolveCharacterDesignerFieldAlias(normalized);
    if (alias) {
        const field = fieldById.get(alias.id);
        return { field, id: alias.id, index: alias.index, label: fieldLabel(alias.id, alias.index) };
    }
    const field = FIELDS.find(item => item.label.toLowerCase() === normalized || item.id.toLowerCase() === normalized);
    if (field) return { field, id: field.id, index: null, label: field.label };
    return null;
}
function toolValue(block, name) {
    return block.args[name];
}
function hasToolArgument(block, name) {
    return Object.hasOwn(block.args, name);
}
function editToolFailure(code, detail, proposal = null, title = 'Card edit not applied') {
    return Object.assign(new Error(detail), { toolFailure: true, code, detail, proposal, tool: proposal?.tool, title });
}
function editStringArgument(block, name, proposal, { required = true } = {}) {
    if (!hasToolArgument(block, name)) {
        if (!required) return '';
        throw editToolFailure('missing-argument', `${name} is required for ${block.name}.`, proposal);
    }
    const value = toolValue(block, name);
    if (typeof value !== 'string') throw editToolFailure('invalid-argument', `${name} must be a string.`, proposal);
    return value;
}
function patchesOverlap(left, right) {
    if (left.rewrite || right.rewrite) return true;
    if (left.start === left.end && right.start === right.end) return left.start === right.start;
    if (left.start === left.end) return left.start > right.start && left.start < right.end;
    if (right.start === right.end) return right.start > left.start && right.start < left.end;
    return Math.max(left.start, right.start) < Math.min(left.end, right.end);
}
function parseEditBatch(blocks, sourceValues = {}) {
    const baseValues = Object.fromEntries(FIELDS.map(({ id }) => [id, Object.hasOwn(sourceValues, id) ? sourceValues[id] : effectiveValue(id)]));
    const patchGroups = new Map();
    const mergedEdits = new Map();
    for (const block of blocks) {
        const initialProposal = { tool: block.name };
        const rawLabel = editStringArgument(block, 'field', initialProposal).trim();
        const resolved = resolveToolField(rawLabel);
        if (!resolved) {
            const isLorebook = /^(character\s*book|lorebook)$/i.test(rawLabel);
            const detail = isLorebook
                ? 'Character Book contains multiple text fields. Use read_lorebook, then pass the exact field value returned for the intended entry to this same tool.'
                : `No card field matches ${rawLabel || '(missing)'}.`;
            throw editToolFailure(isLorebook ? 'invalid-field-type' : 'unknown-field', detail, { tool: block.name, label: rawLabel }, isLorebook ? 'Choose a Character Book entry field' : 'Unknown card field');
        }
        const { field, id, index, label } = resolved;
        const isRewrite = block.name === 'rewrite_card_field';
        if (isCollection(id) && index === null) {
            throw editToolFailure('invalid-field-type', `Use ${fieldLabel(id, 0)} or another numbered ${id === 'greetings' ? 'Greeting' : 'Example'} label; ${field.label} cannot be edited as one combined field.`, { tool: block.name, field: id, label }, `${field.label} edit not applied`);
        }
        if (!isRewrite && isNumberField(id)) {
            throw editToolFailure('invalid-field-type', `${field.label} is numeric and cannot be changed with a partial text edit. Use rewrite_card_field with a nonnegative integer.`, { tool: block.name, field: id, label }, `${field.label} edit not applied`);
        }
        const sourceValuesForField = baseValues[id];
        const collectionLength = Array.isArray(sourceValuesForField) ? sourceValuesForField.length : 0;
        let availableCollectionLength = collectionLength;
        while (patchGroups.has(`${id}:${availableCollectionLength}`)) availableCollectionLength++;
        const createsNextCollectionItem = index !== null && index === availableCollectionLength;
        const canCreateCollectionItem = isRewrite || block.name === 'insert_card_text';
        if (index !== null && (index > availableCollectionLength || (createsNextCollectionItem && !canCreateCollectionItem))) {
            const detail = index === availableCollectionLength
                ? `${label} does not exist yet. Use insert_card_text with position start or end to create this next sequential ${id === 'greetings' ? 'Greeting' : 'Example'}.`
                : `${label} is not available. Use the next sequential item after the last existing ${id === 'greetings' ? 'Greeting' : 'Example'}.`;
            throw editToolFailure('unknown-field', detail, { tool: block.name, field: id, label, index }, `${label} edit not applied`);
        }
        const source = normalizeLineEndings(index === null ? asText(sourceValuesForField) : collectionItemValue(sourceValuesForField, index));
        let proposal;
        let start;
        let end;
        let replacement;
        if (isRewrite) {
            const rewriteProposal = { tool: block.name, field: id, label, index, rewrite: true };
            const rawContent = normalizeLineEndings(editStringArgument(block, 'content', rewriteProposal));
            const numericContent = Number(rawContent.trim());
            if (isNumberField(id) && (!/^\d+$/.test(rawContent.trim()) || !Number.isSafeInteger(numericContent))) {
                throw editToolFailure('invalid-argument', `${field.label} must be a nonnegative integer.`, { tool: block.name, field: id, label, index, rewrite: true }, `${field.label} rewrite not applied`);
            }
            const content = isNumberField(id) ? rawContent.trim() : rawContent;
            proposal = { tool: block.name, field: id, label, index, rewrite: true, content, find: source, replace: content };
            start = 0;
            end = source.length;
            replacement = content;
        } else {
            let resolvedEdit;
            if (block.name === 'replace_card_text') {
                proposal = { tool: block.name, field: id, label, index, operation: 'replace' };
                const find = editStringArgument(block, 'find', proposal);
                const replace = editStringArgument(block, 'replace', proposal);
                Object.assign(proposal, { find, replace });
                resolvedEdit = resolveReplaceCardText(source, { find, replace });
            } else if (block.name === 'delete_card_span') {
                proposal = { tool: block.name, field: id, label, index, operation: 'delete-span' };
                const from = editStringArgument(block, 'from', proposal);
                const until = editStringArgument(block, 'until', proposal);
                Object.assign(proposal, { from, until });
                resolvedEdit = resolveDeleteCardSpan(source, { from, until });
            } else if (block.name === 'insert_card_text') {
                proposal = { tool: block.name, field: id, label, index, operation: 'insert' };
                const content = editStringArgument(block, 'content', proposal);
                const position = editStringArgument(block, 'position', proposal).trim();
                const anchor = editStringArgument(block, 'anchor', proposal, { required: false });
                Object.assign(proposal, { content, position, anchor });
                resolvedEdit = resolveInsertCardText(source, { content, position, anchor });
            } else {
                throw editToolFailure('invalid-tool', `Unsupported Character Designer edit tool: ${block.name}.`, { tool: block.name, field: id, label, index });
            }
            if (resolvedEdit.error) {
                const detail = resolvedEdit.candidates?.length
                    ? `${resolvedEdit.error} Candidate excerpts: ${resolvedEdit.candidates.join(' | ')}`
                    : `${resolvedEdit.error} Current ${field.label} was not changed.`;
                throw editToolFailure(resolvedEdit.code || 'invalid-argument', detail, proposal, `${field.label} edit not applied`);
            }
            start = resolvedEdit.start;
            end = resolvedEdit.end;
            replacement = resolvedEdit.replacement;
            proposal.matched = resolvedEdit.matched;
        }
        const patchKey = index === null ? id : `${id}:${index}`;
        const group = patchGroups.get(patchKey) || { id, index, label, source, patches: [], operations: [] };
        const fieldPatches = group.patches;
        const patch = { start, end, replacement, rewrite: isRewrite, order: fieldPatches.length };
        if (fieldPatches.some(existing => patchesOverlap(existing, patch))) {
            throw editToolFailure('overlapping-edits', `This edit overlaps another ${field.label} edit in the same tool response.`, proposal, `${field.label} edit not applied`);
        }
        fieldPatches.push(patch);
        group.operations.push(proposal);
        patchGroups.set(patchKey, group);
    }
    for (const group of patchGroups.values()) {
        let next = group.source;
        // At an equal boundary, apply the consuming patch before the insertion so
        // the later zero-width splice cannot be consumed by the replacement.
        for (const patch of [...group.patches].sort((a, b) => b.start - a.start || (b.end - b.start) - (a.end - a.start) || b.order - a.order)) {
            next = next.slice(0, patch.start) + patch.replacement + next.slice(patch.end);
        }
        const edit = mergedEdits.get(group.id) || { field: group.id, before: deepCopy(baseValues[group.id]), after: deepCopy(baseValues[group.id]), operations: [], id: uuidv4() };
        if (group.index === null) {
            edit.after = isCollection(group.id) ? valueFromText(group.id, next) : normalizeFieldStateValue(group.id, next);
        } else {
            const values = Array.isArray(edit.after) ? [...edit.after] : [];
            values[group.index] = next;
            edit.after = values;
        }
        edit.operations.push(...group.operations);
        mergedEdits.set(group.id, edit);
    }
    return [...mergedEdits.values()];
}
function parseEdits(calls, sourceValues = {}) {
    const blocks = toolCallsOfKind(calls, 'edit').filter(block => !isLoreContentEditCall(block));
    const accepted = [];
    const failures = [];
    let edits = [];
    for (const block of blocks) {
        try {
            const combined = parseEditBatch([...accepted, block], sourceValues);
            accepted.push(block);
            edits = combined;
        } catch (error) {
            error.rawTool = block.xml;
            failures.push(error);
        }
    }
    return { edits, failures };
}
function restoreMaskedCardEdit(edit, sourceValues) {
    const id = edit.field;
    const actualBefore = deepCopy(sourceValues[id]);
    const visibleAfter = edit.after;
    const maskUpdates = {};
    if (isCollection(id)) {
        const items = Array.isArray(visibleAfter) ? visibleAfter : [];
        const sourceItems = Array.isArray(actualBefore) ? actualBefore : [];
        edit.after = items.map((item, index) => {
            const source = String(sourceItems[index] ?? '');
            const key = fieldMaskKey(id, index);
            const ranges = maskRanges(key, source);
            if (!ranges.length) return item;
            const restored = restoreCharacterCardMasks(item, source, ranges);
            if (restored.error) throw editToolFailure(restored.code, restored.error, edit.operations?.find(operation => operation.index === index) || edit.operations?.[0]);
            maskUpdates[key] = restored.ranges;
            return restored.text;
        });
    } else {
        const source = String(actualBefore ?? '');
        const key = fieldMaskKey(id);
        const ranges = maskRanges(key, source);
        if (ranges.length) {
            const restored = restoreCharacterCardMasks(edit.after, source, ranges);
            if (restored.error) throw editToolFailure(restored.code, restored.error, edit.operations?.[0]);
            edit.after = restored.text;
            maskUpdates[key] = restored.ranges;
        }
    }
    edit.before = actualBefore;
    edit.maskUpdates = maskUpdates;
    return edit;
}
function restoreMaskedCardEdits(edits, sourceValues) {
    const restored = [];
    const failures = [];
    for (const edit of edits) {
        try {
            restored.push(restoreMaskedCardEdit(edit, sourceValues));
        } catch (error) {
            failures.push(error);
        }
    }
    return { edits: restored, failures };
}
function parseLoreValue(property, raw) {
    if (property === 'constant') {
        if (typeof raw !== 'boolean') throw new Error(`${lorePropertyLabel(property)} must be a boolean.`);
        return raw;
    }
    if (property === 'keys') {
        if (!Array.isArray(raw) || raw.some(item => typeof item !== 'string')) throw new Error(`${lorePropertyLabel(property)} must be an array of strings.`);
        const keys = raw.map(item => item.trim());
        if (keys.some(item => !item)) throw new Error(`${lorePropertyLabel(property)} must not contain empty strings.`);
        return keys;
    }
    if (typeof raw !== 'string') throw new Error(`${lorePropertyLabel(property)} must be a string.`);
    return normalizeLineEndings(raw);
}
function parseLorebookTools(calls, sourceBook, sourceIds) {
    let workingBook = sourceBook ? deepCopy(sourceBook) : null;
    const workingIds = [...(sourceIds || [])];
    const changes = [];
    const successes = [];
    const reads = [];
    const failures = [];
    const findEntry = entryId => workingIds.indexOf(entryId);
    const blocks = calls.filter(block => characterDesignerToolByName.get(block.name)?.kind === 'lore' || isLoreContentEditCall(block));
    for (const block of blocks) {
        try {
            if (block.name === 'read_lorebook') {
                if (Object.keys(block.args || {}).length) throw Object.assign(new Error('read_lorebook does not accept arguments.'), { code: 'invalid-argument' });
                reads.push({ kind: 'book', block });
                continue;
            }
            const loreContentTarget = isLoreContentEditCall(block) ? parseLorebookContentField(toolValue(block, 'field')) : null;
            const hasEntryId = Boolean(loreContentTarget) || hasToolArgument(block, 'entry_id');
            const rawEntryId = loreContentTarget?.entryId ?? toolValue(block, 'entry_id');
            if (rawEntryId !== undefined && typeof rawEntryId !== 'string') throw Object.assign(new Error('entry_id must be a string.'), { code: 'invalid-argument' });
            const entryId = String(rawEntryId ?? '').trim();
            const supplied = [...LORE_ENTRY_PROPERTIES].filter(property => hasToolArgument(block, property));
            if (block.name === 'edit_lorebook_entry' && !hasEntryId) {
                if (!supplied.length) throw Object.assign(new Error('edit_lorebook_entry must include at least one of name, content, keys, or constant.'), { code: 'missing-argument' });
                workingBook ||= createLorebook();
                const newId = uuidv4();
                const entry = normalizeLoreEntry();
                for (const property of supplied) entry[property] = parseLoreValue(property, toolValue(block, property));
                if (!entry.name && !entry.comment) entry.name = `Entry ${workingBook.entries.length + 1}`;
                workingBook.entries.push(entry);
                workingIds.push(newId);
                const change = `Added ${loreEntryLabel(entry, workingBook.entries.length - 1)}`;
                changes.push(change);
                successes.push({ tool: block.name, change });
                continue;
            }
            if (!workingBook) throw Object.assign(new Error('This card has no Character Book.'), { code: 'unknown-entry' });
            const index = findEntry(entryId);
            if (index < 0) throw Object.assign(new Error(`Unknown lorebook entry_id: ${entryId || '(missing)'}`), { code: 'unknown-entry' });
            const entry = workingBook.entries[index]; const label = loreEntryLabel(entry, index);
            if (block.name === 'delete_lorebook_entry') {
                workingBook.entries.splice(index, 1);
                workingIds.splice(index, 1);
                const change = `Deleted ${label}`;
                changes.push(change);
                successes.push({ tool: block.name, change });
                continue;
            }
            if (loreContentTarget) {
                const source = normalizeLineEndings(entry.content || '');
                let resolvedEdit;
                if (block.name === 'rewrite_card_field') {
                    const content = editStringArgument(block, 'content', { tool: block.name, label: loreContentTarget.label });
                    resolvedEdit = { start: 0, end: source.length, replacement: normalizeLineEndings(content) };
                } else if (block.name === 'replace_card_text') {
                    const find = editStringArgument(block, 'find', { tool: block.name, label });
                    const replace = editStringArgument(block, 'replace', { tool: block.name, label });
                    resolvedEdit = resolveReplaceCardText(source, { find, replace });
                } else if (block.name === 'delete_card_span') {
                    const from = editStringArgument(block, 'from', { tool: block.name, label });
                    const until = editStringArgument(block, 'until', { tool: block.name, label });
                    resolvedEdit = resolveDeleteCardSpan(source, { from, until });
                } else {
                    const content = editStringArgument(block, 'content', { tool: block.name, label });
                    const position = editStringArgument(block, 'position', { tool: block.name, label }).trim();
                    const anchor = editStringArgument(block, 'anchor', { tool: block.name, label }, { required: false });
                    resolvedEdit = resolveInsertCardText(source, { content, position, anchor });
                }
                if (resolvedEdit.error) {
                    const detail = resolvedEdit.candidates?.length
                        ? `${resolvedEdit.error} Candidate excerpts: ${resolvedEdit.candidates.join(' | ')}`
                        : resolvedEdit.error;
                    throw Object.assign(new Error(detail), { code: resolvedEdit.code || 'invalid-argument' });
                }
                entry.content = source.slice(0, resolvedEdit.start) + resolvedEdit.replacement + source.slice(resolvedEdit.end);
                const change = `Edited ${label} content`;
                changes.push(change);
                successes.push({ tool: block.name, change, field: loreContentTarget.label });
                continue;
            }
            if (block.name !== 'edit_lorebook_entry') throw Object.assign(new Error(`Unsupported Character Book tool: ${block.name}.`), { code: 'invalid-tool' });
            if (!supplied.length) throw Object.assign(new Error('edit_lorebook_entry must include at least one of name, content, keys, or constant.'), { code: 'missing-argument' });
            for (const property of supplied) {
                entry[property] = parseLoreValue(property, toolValue(block, property));
            }
            const change = `Edited ${label}`;
            changes.push(change);
            successes.push({ tool: block.name, change });
        } catch (error) {
            failures.push(Object.assign(error, { toolFailure: true, code: error.code || 'invalid-argument', tool: block.name, title: 'Character Book tool not applied', detail: error.message, rawTool: block.xml, retryable: true }));
        }
    }
    return { changes, successes, reads, failures, afterBook: workingBook, afterIds: workingIds, toolXml: blocks.map(block => block.xml).join('\n') };
}
function restoreMaskedLorebook(parsedLore, sourceBook, sourceIds) {
    const maskUpdates = {};
    for (const [afterIndex, entryId] of parsedLore.afterIds.entries()) {
        const beforeIndex = sourceIds.map(String).indexOf(String(entryId));
        if (beforeIndex < 0) continue;
        const source = String(sourceBook?.entries?.[beforeIndex]?.content || '');
        const key = loreMaskKey(entryId);
        const ranges = maskRanges(key, source);
        if (!ranges.length) continue;
        const restored = restoreCharacterCardMasks(parsedLore.afterBook.entries[afterIndex].content, source, ranges);
        if (restored.error) throw Object.assign(new Error(restored.error), { toolFailure: true, code: restored.code, tool: 'rewrite_card_field', title: 'Character Book edit not applied', detail: restored.error, retryable: true });
        parsedLore.afterBook.entries[afterIndex].content = restored.text;
        maskUpdates[key] = restored.ranges;
    }
    parsedLore.maskUpdates = maskUpdates;
    return parsedLore;
}
function loreSuccessResults(parsedLore) {
    return (parsedLore.successes || []).map(success => `<result>\n<tool>${xmlText(success.tool)}</tool>\n<status>success</status>\n<field>${xmlText(success.field || 'Character Book')}</field>\n<change>${xmlText(success.change)}</change>\n</result>`).join('\n');
}
function loreReadResult(read, book, ids) {
    const result = {
        entries: (book?.entries || []).map((entry, index) => ({
            entry_id: ids[index],
            field: formatLorebookContentField(ids[index]),
            name: entry.name || entry.comment || '',
            enabled: entry.enabled,
            constant: entry.constant,
            keys: entry.keys || [],
            content: entry.content || '',
        })),
    };
    return `<result>\n<tool>read_lorebook</tool>\n<status>success</status>\n<character_book>${xmlCdata(JSON.stringify(result, null, 2))}</character_book>\n</result>`;
}
function applyLorebookProposal(parsedLore, beforeBook, beforeIds) {
    if (!parsedLore.changes.length) return null;
    const diff = {
        id: uuidv4(),
        lorebook: true,
        label: 'Character Book',
        before: deepCopy(beforeBook),
        beforeIds: deepCopy(beforeIds),
        after: deepCopy(parsedLore.afterBook),
        afterIds: deepCopy(parsedLore.afterIds),
        changes: deepCopy(parsedLore.changes),
        rawTool: parsedLore.toolXml,
    };
    state.lorebookProposal ||= {
        id: uuidv4(),
        before: deepCopy(beforeBook),
        beforeIds: deepCopy(beforeIds),
    };
    diff.proposalId = state.lorebookProposal.id;
    state.lorebook = deepCopy(parsedLore.afterBook);
    state.loreEntryIds = deepCopy(parsedLore.afterIds);
    const retainedIds = new Set(state.loreEntryIds.map(String));
    for (const key of Object.keys(state.masks || {})) {
        if (key.startsWith('lore:') && !retainedIds.has(key.slice(5))) deleteMaskKey(key);
    }
    for (const [key, ranges] of Object.entries(parsedLore.maskUpdates || {})) {
        const entryId = key.slice(5);
        const index = state.loreEntryIds.map(String).indexOf(entryId);
        if (index >= 0) setMaskRanges(key, state.lorebook.entries[index]?.content, ranges);
    }
    const beforeEntries = beforeBook?.entries || [];
    for (const [index, entryId] of state.loreEntryIds.entries()) {
        const beforeIndex = beforeIds.indexOf(entryId);
        const bodyChanged = beforeIndex >= 0 && (
            String(beforeEntries[beforeIndex]?.content || '') !== String(state.lorebook.entries[index]?.content || '') ||
            Boolean(beforeEntries[beforeIndex]?.constant) !== Boolean(state.lorebook.entries[index]?.constant)
        );
        if ((beforeIndex < 0 || bodyChanged) && !state.expandedLoreEntries.includes(entryId)) state.expandedLoreEntries.push(entryId);
    }
    updateLorebookProposalAfter();
    writeLorebookToCard();
    // Proposal state must reach account storage before a page reload can interrupt
    // the debounced character save.
    persistWorkspace();
    return diff;
}
function xmlText(value) {
    return String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}
function sectionValue(values, id, index = null) {
    const value = Object.hasOwn(values || {}, id) ? values[id] : liveValue(id);
    return index === null ? asText(value) : collectionItemValue(value, index);
}
function loreContentValue(values, entryId) {
    const ids = Array.isArray(values?.__loreEntryIds) ? values.__loreEntryIds : state.loreEntryIds;
    const book = Object.hasOwn(values || {}, '__lorebook') ? values.__lorebook : state.lorebook;
    const index = ids.map(String).indexOf(String(entryId || ''));
    return index < 0 ? '' : String(book?.entries?.[index]?.content || '');
}
function contextBody(label, value, start = 0, end = null) {
    const lines = String(value ?? '').split('\n');
    const last = end === null ? lines.length : Math.min(lines.length, end);
    return `${label}:\n${lines.slice(start, last).join('\n')}`;
}
function contextResult(label, value, start = 0, end = null) {
    return `<context>\n${xmlText(contextBody(label, value, start, end))}\n</context>`;
}
function surroundingContextRanges(firstChangedLine, lastChangedLine, lineCount) {
    if (lastChangedLine - firstChangedLine + 1 <= MAX_TOOL_CONTEXT_CHANGED_LINES) {
        return [{ start: Math.max(0, firstChangedLine - 1), end: Math.min(lineCount, lastChangedLine + 2) }];
    }
    return [
        { start: Math.max(0, firstChangedLine - 1), end: Math.min(lineCount, firstChangedLine + 6) },
        { start: Math.max(0, lastChangedLine - 5), end: Math.min(lineCount, lastChangedLine + 2) },
    ];
}
function editTargetContext(edit, operation = null) {
    const index = operation?.index ?? null;
    const label = operation?.label || fieldLabel(edit.field, index);
    const after = sectionValue({ [edit.field]: edit.after }, edit.field, index);
    const afterLines = String(after).split('\n');
    const ranges = pendingDiffParts({
        before: sectionValue({ [edit.field]: edit.before }, edit.field, index),
        after,
    })
        .filter(part => part.type === 'hunk')
        .flatMap(part => {
            const firstChangedLine = lineAt(after, part.afterStart);
            const lastChangedLine = lineAt(after, Math.max(part.afterStart, part.afterEnd - 1));
            return surroundingContextRanges(firstChangedLine, lastChangedLine, afterLines.length);
        })
        .sort((a, b) => a.start - b.start);
    const merged = [];
    for (const range of ranges) {
        const previous = merged.at(-1);
        if (previous && range.start <= previous.end) previous.end = Math.max(previous.end, range.end);
        else merged.push(range);
    }
    const context = merged.length
        ? merged.map(range => contextResult(label, after, range.start, range.end)).join('\n')
        : contextResult(label, after, 0, Math.min(afterLines.length, 3));
    return context;
}
function editContextResult(edit) {
    const operations = edit.operations || [];
    const statuses = operations.map(item => `<result>\n<tool>${xmlText(item.tool || (item.rewrite ? 'rewrite_card_field' : 'replace_card_text'))}</tool>\n<status>success</status>\n<field>${xmlText(item.label || fieldLabel(edit.field, item.index ?? null))}</field>\n</result>`).join('\n');
    const targets = [];
    const seen = new Set();
    for (const operation of operations.length ? operations : [null]) {
        const key = operation?.index ?? 'field';
        if (seen.has(key)) continue;
        seen.add(key);
        targets.push(operation);
    }
    const contexts = targets.map(operation => editTargetContext(edit, operation)).join('\n');
    return [statuses, contexts].filter(Boolean).join('\n');
}
function readToolFailure(block, code, detail, proposal) {
    return Object.assign(new Error(detail), { toolFailure: true, code, tool: block.name, title: 'Card section read failed', detail, proposal, rawTool: block.xml });
}
function parseReadRequests(calls) {
    const reads = [];
    const failures = [];
    for (const block of toolCallsOfKind(calls, 'read')) {
        const workspaceRead = block.name === 'read_workspace_card_section';
        let target = cardTarget(currentCharacter(), true);
        if (workspaceRead) {
            try {
                target = resolveWorkspaceCard(toolValue(block, 'card_id'));
                if (target.writable) throw Object.assign(new Error('Use read_card_section or read_lorebook for the current card.'), { code: 'current-card-target' });
            } catch (error) {
                failures.push(readToolFailure(block, error.code || 'unknown-card', error.message));
                continue;
            }
        }
        const rawField = toolValue(block, 'field');
        if (typeof rawField !== 'string') {
            failures.push(readToolFailure(block, hasToolArgument(block, 'field') ? 'invalid-argument' : 'missing-argument', 'field must be a string.'));
            continue;
        }
        const rawLabel = rawField.trim();
        const loreContentTarget = !workspaceRead ? parseLorebookContentField(rawLabel) : null;
        if (loreContentTarget) {
            if (loreEntryIndex(loreContentTarget.entryId) < 0) {
                failures.push(readToolFailure(block, 'unknown-field', `${loreContentTarget.label} is not available in the current card.`));
                continue;
            }
            reads.push({ ...loreContentTarget, block, target, loreContent: true, contextLabel: loreContentTarget.label });
            continue;
        }
        const characterBook = workspaceRead && ['character book', 'characterbook', 'lorebook'].includes(normalizeCharacterDesignerFieldLabel(rawLabel));
        if (characterBook) {
            const book = (target.character.data || target.character).character_book;
            reads.push({ block, target, lorebook: true, book: book && typeof book === 'object' ? deepCopy(book) : null, label: 'Character Book', contextLabel: `${target.name} — Character Book` });
            continue;
        }
        const resolved = resolveToolField(rawLabel);
        if (!resolved) {
            failures.push(readToolFailure(block, 'unknown-field', `No card section matches ${rawLabel || '(missing)'}.`));
            continue;
        }
        const targetValues = workspaceRead ? cardValuesFromLibraryCharacter(target.character) : null;
        if (resolved.index !== null) {
            const values = workspaceRead ? targetValues[resolved.id] : effectiveValue(resolved.id);
            if (!Array.isArray(values) || resolved.index >= values.length) {
                const proposal = { field: resolved.id, label: resolved.label, index: resolved.index, card_id: workspaceRead ? target.id : undefined, tool: block.name };
                failures.push(readToolFailure(block, 'unknown-field', `${resolved.label} is not available in ${target.name}.`, proposal));
                continue;
            }
        }
        reads.push({ ...resolved, block, target, values: targetValues, contextLabel: workspaceRead ? `${target.name} — ${resolved.label}` : resolved.label });
    }
    return { reads, failures };
}
function readResult(read, values = {}) {
    const tool = read.block.name;
    if (tool === 'read_card_section') {
        const value = read.loreContent ? loreContentValue(values, read.entryId) : sectionValue(values, read.id, read.index);
        const context = read.loreContent
            ? `<context>${xmlCdata(contextBody(read.label, value))}</context>`
            : contextResult(read.label, value);
        return `<result>\n<tool>read_card_section</tool>\n<status>success</status>\n<field>${xmlText(read.label)}</field>\n${context}\n</result>`;
    }
    const value = read.lorebook ? JSON.stringify(read.book || { entries: [] }, null, 2) : sectionValue(values, read.id, read.index);
    return `<result>\n<tool>read_workspace_card_section</tool>\n<status>success</status>\n<card>${xmlText(read.target.name)}</card>\n<card_id>${xmlText(read.target.id)}</card_id>\n<field>${xmlText(read.label)}</field>\n${contextResult(read.contextLabel, value)}\n</result>`;
}
function evaluateReadRequests(reads, currentValues = {}, baselineValues = {}) {
    const results = [];
    const failures = [];
    for (const read of reads) {
        if (!read.target.writable) {
            results.push(readResult(read, read.values));
            continue;
        }
        const current = read.loreContent ? loreContentValue(currentValues, read.entryId) : sectionValue(currentValues, read.id, read.index);
        const original = read.loreContent ? loreContentValue(baselineValues, read.entryId) : sectionValue(baselineValues, read.id, read.index);
        if (current === original) {
            results.push(`${read.label}${UNCHANGED_READ_RESULT_SUFFIX}`);
            continue;
        }
        results.push(readResult(read, currentValues));
    }
    return { results, failures };
}
function stripXml(text) {
    return parseCharacterDesignerToolCalls(text).parsed.segments
        .filter(segment => segment.type === 'text')
        .map(segment => segment.text)
        .join('')
        .trim();
}
// A stopped response can end mid-tag. Replaying that fragment as history invites the
// model to treat it as a real call, so cut back to the last block that closed.
function withoutIncompleteToolXml(text) {
    const source = String(text || '');
    const incomplete = parseCharacterDesignerToolCalls(source).calls.find(call => call.error?.code === 'incomplete_tool_call');
    return incomplete ? source.slice(0, incomplete.start).trimEnd() : source;
}
function failureContextResult(error) {
    const proposal = error?.proposal;
    if (!proposal || proposal.rewrite || proposal.card_id || !fieldById.has(proposal.field)) return '';
    const index = proposal.index ?? null;
    const label = proposal.label || fieldLabel(proposal.field, index);
    const current = normalizeLineEndings(sectionValue({}, proposal.field, index));
    const lines = current.split('\n');
    const requested = [proposal.find, proposal.from, proposal.until, proposal.anchor]
        .map(normalizeLineEndings)
        .filter(Boolean)
        .sort((left, right) => right.length - left.length)
        .find(value => current.includes(value)) || '';
    const position = requested ? current.indexOf(requested) : -1;
    const matchedLength = requested.length;
    if (position < 0) return '';
    const firstLine = lineAt(current, position);
    const lastLine = lineAt(current, position + Math.max(0, matchedLength - 1));
    return surroundingContextRanges(firstLine, lastLine, lines.length)
        .map(range => contextResult(label, current, range.start, range.end))
        .join('\n');
}
function toolFailureResult(error) {
    const detail = error?.detail || error?.message || 'The tool call could not be validated.';
    const field = error?.proposal?.label ? `\n<field>${xmlText(error.proposal.label)}</field>` : '';
    const tool = error?.tool || error?.proposal?.tool || (error?.proposal?.rewrite ? 'rewrite_card_field' : 'replace_card_text');
    const currentContext = failureContextResult(error);
    const retryContext = currentContext
        ? 'using the nearby current text supplied below'
        : 'after using read_card_section if current text is needed';
    const code = error?.code ? `\n<code>${xmlText(error.code)}</code>` : '';
    return `<result>\n<tool>${xmlText(tool)}</tool>\n<status>error</status>${field}${code}\n<error>${xmlText(detail)}</error>\n<instruction>This call was not applied. Other valid calls in the response were kept and must not be repeated or rewritten. If this edit is still needed, issue a new call ${retryContext}. Exact anchors must occur once; use rewrite_card_field only for a genuine whole-field rewrite.</instruction>\n</result>${currentContext ? `\n${currentContext}` : ''}`;
}
function isPartialResponseContinuation(continuation) {
    return continuation?.kind === PARTIAL_RESPONSE_CONTINUATION && typeof continuation.messageId === 'string';
}
function conversationContinuation(conversation) {
    if (conversation?.pendingContinuation) return conversation.pendingContinuation;
    const message = conversation?.messages?.at(-1);
    if (message?.role !== 'assistant') return null;
    const reasoningOnly = !message.streaming
        && Boolean(message.reasoning)
        && !message.text
        && !message.diffs?.length
        && !message.toolResultDisplay;
    // Any other assistant reply is complete: it keeps its tool calls and tool result
    // in history as usual, and only the trailing continuation turn is added.
    return { kind: PARTIAL_RESPONSE_CONTINUATION, messageId: message.id, complete: !reasoningOnly && !message.streaming };
}
// One message per turn holding every result of that turn, so the model sees them as a single block.
function wrapToolResults(results) {
    const text = String(results || '').trim();
    return /^<tool_results>[\s\S]*<\/tool_results>$/.test(text) ? text : `<tool_results>\n${text}\n</tool_results>`;
}
async function promptHistory(conversation, excludeId, continuation = null, tokenBudget = null) {
    const prompt = [];
    const groups = [];
    const resultRole = ['assistant', 'user', 'system'].includes(oai_settings.tool_result_role) ? oai_settings.tool_result_role : 'system';
    const continuationMessageId = isPartialResponseContinuation(continuation) ? continuation.messageId : null;
    let includedContinuationMessage = false;
    for (const message of conversation.messages) {
        if (message.id === excludeId) continue;
        // A failed stream may contain an incomplete or merely proposed XML tool call.
        // Keep its visible prose and reasoning in normal assistant content, but never
        // present that XML as a completed assistant action for the model to recreate.
        const isContinuationMessage = message.role === 'assistant' && message.id === continuationMessageId;
        const continuingPartialAssistant = isContinuationMessage && !continuation.complete;
        const interruptedAssistant = message.role === 'assistant' && (message.historyWithoutToolCalls || continuingPartialAssistant);
        const text = message.role === 'assistant'
            ? (continuingPartialAssistant
                ? [message.reasoning, message.text].filter(Boolean).join('\n\n')
                : (interruptedAssistant ? message.text || '' : rawMessageText(message)))
            : [message.text, message.cardChangeContext].filter(Boolean).join('\n');
        const content = await promptContentWithImages(message, text);
        const hasPromptContent = Array.isArray(content)
            ? content.some(part => part?.type !== 'text' || String(part.text || '').trim())
            : String(content || '').trim();
        if (message.role === 'assistant' && !hasPromptContent && !String(message.toolResultDisplay || '').trim()) continue;
        includedContinuationMessage ||= isContinuationMessage;
        const items = [{ role: message.role, content }];
        if (message.role === 'assistant' && message.toolResultDisplay && !interruptedAssistant) items.push({ role: resultRole, content: wrapToolResults(message.toolResultDisplay) });
        groups.push({ message, items });
    }
    const keptFrom = tokenBudget === null ? 0 : await firstGroupInContext(groups, tokenBudget);
    groups.forEach(({ message, items }, index) => {
        message.outOfContext = index < keptFrom;
        if (!message.outOfContext) prompt.push(...items);
    });
    // Chat-completion providers generally expect a user turn after the partial
    // assistant message. A single space asks for continuation without inventing
    // instructions or adding a visible fake message to the saved conversation.
    if (includedContinuationMessage) prompt.push({ role: 'user', content: CONTINUATION_USER_PLACEHOLDER });
    return prompt;
}
// Newest messages win: walk back from the latest until the budget runs out. The latest
// message is always kept, and a cut never leaves an assistant reply as the first turn.
async function firstGroupInContext(groups, tokenBudget) {
    let used = 0;
    let first = groups.length;
    for (let index = groups.length - 1; index >= 0; index--) {
        const texts = groups[index].items.flatMap(item => Array.isArray(item.content)
            ? item.content.filter(part => part?.type === 'text').map(part => part.text)
            : [item.content]);
        const counts = await Promise.all(texts.map(text => getTokenCountAsync(String(text || ''))));
        used += counts.reduce((sum, count) => sum + count, 0);
        if (used > tokenBudget && index < groups.length - 1) break;
        first = index;
    }
    while (first < groups.length - 1 && groups[first].message.role !== 'user') first++;
    return first;
}
function serializeToolFailure(error) {
    return {
        code: error?.code,
        detail: error?.detail,
        message: error?.message || String(error),
        proposal: error?.proposal,
        rawTool: error?.rawTool || '',
        retryable: error?.retryable,
        tool: error?.tool,
    };
}
function applyCardToolCalls(calls, generationValues, conversation, messageId, { additionalChanges = [], failures = [] } = {}) {
    const parsedModelEdits = parseEdits(calls, modelVisibleCardValues(generationValues));
    const restoredEdits = restoreMaskedCardEdits(parsedModelEdits.edits, generationValues);
    const parsedEdits = { edits: restoredEdits.edits, failures: [...parsedModelEdits.failures, ...restoredEdits.failures] };
    const parsedReads = parseReadRequests(calls);
    failures.push(...parsedEdits.failures, ...parsedReads.failures);
    const edits = parsedEdits.edits.filter(edit => {
        if (JSON.stringify(getValue(edit.field)) === JSON.stringify(edit.before)) return true;
        const proposal = edit.operations?.[0];
        failures.push(Object.assign(new Error(`${fieldLabel(edit.field)} changed while this response was being generated.`), {
            toolFailure: true,
            code: 'stale-field',
            tool: proposal?.tool,
            title: `${fieldLabel(edit.field)} edit not applied`,
            detail: `The current ${fieldLabel(edit.field)} no longer matches the snapshot used for this tool call.`,
            proposal,
            rawTool: toToolXml(edit),
        }));
        return false;
    });
    const changeContexts = [...edits.map(editContextResult), ...additionalChanges];
    if (changeContexts.length) {
        const before = snapshot();
        record(before);
        checkpoint('AI changes', before, changeContexts.join('\n'));
    }
    for (const edit of edits) {
        edit.messageId = messageId;
        applyLiveEdit(edit);
        addPendingEdit(edit);
    }
    const readResults = evaluateReadRequests(parsedReads.reads, copyFieldValues(getValue), conversation.baseline);
    failures.push(...readResults.failures);
    updateKnownCardFields(conversation, [
        ...edits.map(edit => edit.field),
        ...parsedReads.reads.filter(read => read.target.writable).map(read => read.id),
        ...failures.filter(failure => !failure?.proposal?.card_id).map(failure => failure?.proposal?.field),
    ]);
    return { edits, parsedReads, readResults, failures, contextResults: [...edits.map(editContextResult), ...readResults.results] };
}
async function generateAssistant(conversation, retriesRemaining = MAX_TOOL_RETRIES, continuation = null) {
    delete conversation.pendingContinuation;
    const generationValues = copyFieldValues();
    const generationBook = deepCopy(state.lorebook);
    const generationLoreIds = deepCopy(state.loreEntryIds);
    const pendingMessage = { id: uuidv4(), role: 'assistant', text: '', reasoning: '', toolStream: '', diffs: [], streaming: true, isThinking: false, reasoningOpenOverride: null };
    const messages = $('#cc-editor-messages');
    const shouldAutoFollow = !messages || messages.scrollHeight - messages.scrollTop - messages.clientHeight < 48;
    streamMessageAutoFollow.set(pendingMessage, shouldAutoFollow);
    conversation.messages.push(pendingMessage);
    activeGenerationController = new AbortController();
    updateCardMaskActions();
    renderChat();
    let response = '';
    let streamedReasoning = '';
    let continueGeneration = false;
    try {
        const metadata = await characterDesignerMetadata(conversation);
        const systemPrompt = buildCharacterDesignerPrompt({ customInstructions: customInstructionsValue(), originalCard: conversation.baseline, metadata });
        const maxPromptTokens = getMaxPromptTokens();
        const tokenBudget = maxPromptTokens > 0 ? Math.max(0, maxPromptTokens - await getTokenCountAsync(systemPrompt) - CONTEXT_SAFETY_TOKENS) : null;
        const wasOutOfContext = conversation.messages.filter(message => message.outOfContext).length;
        const prompt = redactModelPayload(await promptHistory(conversation, pendingMessage.id, continuation, tokenBudget));
        const nowOutOfContext = conversation.messages.filter(message => message.outOfContext).length;
        if (nowOutOfContext !== wasOutOfContext) renderChat();
        if (nowOutOfContext > wasOutOfContext) toastr.warning(`${nowOutOfContext - wasOutOfContext} older message(s) no longer fit in the ${getMaxContextTokens()} token context and were left out of the request.`, 'Character Designer');
        const data = await generateRawData({ prompt, systemPrompt, quietToLoud: true, stream: true, signal: activeGenerationController.signal, substituteMacros: false });
        if (typeof data === 'function') {
            for await (const chunk of data()) {
                response = chunk.text || response;
                streamedReasoning = chunk.state?.reasoning || streamedReasoning;
                scheduleStreamRender(pendingMessage, () => updateStreamingMessage(pendingMessage, response, streamedReasoning));
            }
        } else {
            response = cleanUpMessage({ getMessage: extractMessageFromData(data), isImpersonate: false, isContinue: false, displayIncompleteSentences: true, includeUserPromptBias: false, trimNames: false, trimWrongNames: false });
        }
        const parsedReasoning = parseReasoningStream(response);
        const visibleResponse = parsedReasoning?.content ?? response;
        pendingMessage.raw = visibleResponse;
        pendingMessage.reasoning = streamedReasoning || pendingMessage.reasoning || parsedReasoning?.reasoning || '';
        pendingMessage.isThinking = Boolean(parsedReasoning?.isThinking);
        const scopedTools = parseCharacterDesignerToolCalls(visibleResponse);
        const toolCalls = scopedTools.calls.filter(call => !call.error);
        // ToolManager owns validation and invocation.  The editor-specific
        // proposal adapters below consume these parsed arguments; they never
        // parse a newly generated XML block themselves.
        const contextCalls = toolCallsOfKind(toolCalls, 'context');
        const invocationResults = new Map(await Promise.all(contextCalls.map(async call => [call, await ToolManager.invokeXmlScopeTool(
            CHARACTER_DESIGNER_XML_SCOPE, call.name, call.args, { signal: activeGenerationController.signal },
        )])));
        const parserFailures = scopedTools.calls.filter(call => call.error).map(call => Object.assign(new Error(call.error.message), {
            toolFailure: true, code: call.error.code === 'missing_required_argument' ? 'missing-argument' : (call.error.code || 'invalid-tool-call'), tool: call.name, title: 'Tool call not applied', detail: call.error.message, rawTool: call.xml, retryable: true,
        }));
        const parsedLore = parseLorebookTools(toolCalls, modelVisibleLorebook(generationBook, generationLoreIds), generationLoreIds);
        const contextToolResults = contextCalls.map(call => {
            const result = invocationResults.get(call);
            const target = call.name === 'random_keywords' ? 'Keyword selection' : call.name === 'set_name' ? 'Name' : 'Avatar';
            if (result instanceof Error) return { tool: call.name, status: 'error', target, error: result.message };
            const image = call.name === 'set_avatar_from_attachment'
                ? findImageAttachment(String(call.args?.image_id || '').trim())?.url || ''
                : '';
            return { tool: call.name, status: 'success', target, output: String(result), ...(image ? { image } : {}) };
        });
        const contextResults = contextToolResults.map(result => result.status === 'error'
            ? `<result>\n<tool>${result.tool}</tool>\n<status>error</status>\n<target>${result.target}</target>\n<error>${xmlText(result.error)}</error>\n<instruction>This call was not applied; no mutation occurred.</instruction>\n</result>`
            : `<result>\n<tool>${result.tool}</tool>\n<status>success</status>\n<target>${result.target}</target>\n<output>${xmlText(result.output)}</output>\n</result>`);
        let loreChanges = parsedLore.changes;
        const initialFailures = [...parserFailures, ...parsedLore.failures];
        if (loreChanges.length) {
            try {
                restoreMaskedLorebook(parsedLore, generationBook, generationLoreIds);
            } catch (error) {
                initialFailures.push(error);
                loreChanges = [];
            }
        }
        if (JSON.stringify(liveCharacterBook()) !== JSON.stringify(generationBook) || JSON.stringify(state.loreEntryIds) !== JSON.stringify(generationLoreIds)) {
            if (loreChanges.length) initialFailures.push(Object.assign(new Error('The Character Book changed while this response was being generated.'), { toolFailure: true, code: 'stale-field', tool: 'edit_lorebook_entry', title: 'Character Book edits not applied', detail: 'The live Character Book no longer matches the snapshot used by these calls.', retryable: true }));
            loreChanges = [];
        }
        const cardTools = applyCardToolCalls(toolCalls, generationValues, conversation, pendingMessage.id, {
            additionalChanges: loreChanges.length ? [`Character Book proposal: ${loreChanges.join('; ')}`] : [],
            failures: initialFailures,
        });
        const { edits, parsedReads, readResults } = cardTools;
        rememberReferenceDescriptionReads(pendingMessage, parsedReads);
        let failures = groupToolFailures(cardTools.failures);
        contextResults.push(...cardTools.contextResults);
        if (loreChanges.length) contextResults.push(loreSuccessResults(parsedLore));
        const loreDiff = loreChanges.length ? applyLorebookProposal(parsedLore, generationBook, generationLoreIds) : null;
        const loreReadResults = parsedLore.reads.map(read => loreReadResult(read, generationBook, generationLoreIds));
        contextResults.push(...loreReadResults);
        // A valid call that explicitly asks for the result triggers a follow-up, and so
        // does any failed call, even if the model asked not to continue, so it sees the
        // error and can retry. Retries stay capped by retriesRemaining.
        const requestedContinuation = toolCalls.some(call => call.continue === true)
            || failures.length > 0
            || contextToolResults.some(result => result.status === 'error');
        continueGeneration = requestedContinuation && retriesRemaining > 0;
        conversation.pendingContinuation = requestedContinuation && retriesRemaining === 0;
        pendingMessage.text = streamedProse(visibleResponse, scopedTools);
        pendingMessage.diffs = [...edits, ...(loreDiff ? [loreDiff] : [])];
        pendingMessage.toolXml = toolCalls.map(call => call.xml).join('\n');
        pendingMessage.contextToolResults = contextToolResults;
        pendingMessage.toolResult = contextResults.join('\n');
        pendingMessage.toolResultDisplay = [...contextResults, ...(loreDiff ? [`Character Book proposal: ${loreChanges.join('; ')}`] : [])].join('\n');
        pendingMessage.readResults = [...readResults.results, ...loreReadResults];
        if (failures.length) {
            pendingMessage.errors = failures.map(serializeToolFailure);
            const failureResults = failures.map(toolFailureResult).join('\n');
            pendingMessage.toolResult = [pendingMessage.toolResult, failureResults].filter(Boolean).join('\n');
            pendingMessage.toolResultDisplay = [pendingMessage.toolResultDisplay, failureResults].filter(Boolean).join('\n');
        }
        // Some providers close a timed-out stream cleanly after emitting only
        // reasoning. Treat that as partial, not as a successful empty response.
        if (pendingMessage.reasoning && !pendingMessage.text && !pendingMessage.toolXml && !pendingMessage.toolResultDisplay) {
            pendingMessage.historyWithoutToolCalls = true;
            conversation.pendingContinuation = { kind: PARTIAL_RESPONSE_CONTINUATION, messageId: pendingMessage.id };
        }
        pendingMessage.toolStream = '';
    } catch (error) {
        if (error?.name === 'AbortError' || activeGenerationController?.signal.aborted) {
            const parsedReasoning = parseReasoningStream(response);
            const visibleResponse = withoutIncompleteToolXml(parsedReasoning?.content ?? response);
            pendingMessage.raw = visibleResponse;
            pendingMessage.reasoning = streamedReasoning || pendingMessage.reasoning || parsedReasoning?.reasoning || '';
            // Any call that finished before the stop is still a usable proposal, and the
            // truncated tail is dropped rather than replayed to the model as history.
            // Salvage is best effort: a half-received response is the likeliest thing to
            // parse strangely, and failing to rescue it must not lose the stop itself.
            let salvaged = [];
            let salvagedParse = null;
            try {
                salvagedParse = parseCharacterDesignerToolCalls(visibleResponse);
                const salvagedTools = salvagedParse.calls
                    .filter(call => !call.error && ['edit', 'read'].includes(characterDesignerToolByName.get(call.name)?.kind));
                const cardTools = applyCardToolCalls(salvagedTools, generationValues, conversation, pendingMessage.id);
                salvaged = cardTools.edits;
                rememberReferenceDescriptionReads(pendingMessage, cardTools.parsedReads);
                const failureResults = cardTools.failures.map(toolFailureResult);
                pendingMessage.toolXml = salvagedTools.map(call => call.xml).join('\n');
                pendingMessage.toolResult = pendingMessage.toolResultDisplay = [...cardTools.contextResults, ...failureResults].join('\n');
                pendingMessage.readResults = cardTools.readResults.results;
                if (cardTools.failures.length) pendingMessage.errors = cardTools.failures.map(serializeToolFailure);
            } catch (salvageError) {
                console.error('Character card editor: could not recover edits from the stopped response.', salvageError);
                salvaged = [];
            }
            pendingMessage.text = streamedProse(visibleResponse, salvagedParse);
            pendingMessage.diffs = salvaged;
            // Say where the stop came from: this generation also aborts when the user
            // stops an unrelated one in the main chat, which is otherwise baffling.
            if (!pendingMessage.text && !salvaged.length) {
                pendingMessage.text = abortedByUser ? 'Generation stopped.' : 'Generation was stopped elsewhere in SillyTavern.';
            }
        } else {
            const parsedReasoning = parseReasoningStream(response);
            const errorResponse = parsedReasoning?.content ?? response;
            const parsedTools = parseCharacterDesignerToolCalls(errorResponse);
            pendingMessage.raw = errorResponse;
            pendingMessage.text = streamedProse(errorResponse, parsedTools);
            pendingMessage.reasoning = streamedReasoning || pendingMessage.reasoning || parsedReasoning?.reasoning || '';
            const rawTool = streamedToolText(errorResponse, parsedTools) || pendingMessage.toolStream || '';
            pendingMessage.toolXml = rawTool;
            pendingMessage.error = { ...serializeToolFailure(error), rawTool };
            if (error?.toolFailure) {
                pendingMessage.toolResult = pendingMessage.toolResultDisplay = toolFailureResult(error);
                updateKnownCardFields(conversation, [error?.proposal?.field]);
                continueGeneration = retriesRemaining > 0;
                conversation.pendingContinuation = retriesRemaining === 0;
            } else {
                pendingMessage.historyWithoutToolCalls = true;
                conversation.pendingContinuation = { kind: PARTIAL_RESPONSE_CONTINUATION, messageId: pendingMessage.id };
            }
        }
    } finally {
        // A queued repaint would replace the finished message without its listeners.
        if (streamRenderTimer) { clearTimeout(streamRenderTimer); streamRenderTimer = 0; }
        pendingMessage.streaming = false;
        pendingMessage.isThinking = false;
        pendingMessage.toolStream = '';
        activeGenerationController = null;
        updateCardMaskActions();
    }
    render(); persistWorkspace();
    if (pendingExternalCardRefresh) {
        pendingExternalCardRefresh = false;
        refreshExternalCardState();
    }
    const continuedConversation = state?.conversations.find(item => item.id === conversation.id);
    if (continueGeneration && continuedConversation) await generateAssistant(continuedConversation, retriesRemaining - 1);
}
function stopGeneration() {
    if (!activeGenerationController) return;
    abortedByUser = true;
    activeGenerationController.abort();
}

export function isCharacterDesignerGenerating() {
    return Boolean(activeGenerationController);
}
async function send() {
    // Deliberately not a stop toggle: the composer's Enter key routes here, and Enter
    // silently killing a response in progress is not what typing a follow-up means.
    // Escape and the send button's stop state are the ways to abort.
    if (!state || activeGenerationController || uploadingAttachments) return;
    closeReferencePicker();
    const composer = $('#cc-editor-composer');
    const text = composer.value.trim();
    const attachments = normalizeImageAttachments(state.draftAttachments);
    if (composer.disabled) return;
    const hasDraft = Boolean(text || attachments.length);
    const conversation = ensureConversation();
    const continuation = !hasDraft ? conversationContinuation(conversation) : null;
    // An empty submit always generates: it retries a stalled user turn, resumes a
    // partial response, or continues the last reply without adding a fake bubble.
    if (!conversation) return;
    abortedByUser = false;
    record();
    appendCardChangeNoticeForSend(conversation);
    delete conversation.pendingContinuation;
    if (hasDraft) conversation.messages.push({ id: uuidv4(), role: 'user', text, attachments });
    state.draft = '';
    state.draftAttachments = [];
    composer.value = '';
    composer.scrollTop = 0;
    composer.style.height = '';
    renderChat();
    persist();
    await generateAssistant(conversation, MAX_TOOL_RETRIES, continuation);
}
function rerollLastAssistant() {
    if (!state || activeGenerationController) return false;
    const conversation = activeConversation();
    if (!conversation) return false;
    let assistantIndex = -1;
    for (let index = conversation.messages.length - 1; index >= 0; index--) {
        if (!['assistant', 'user'].includes(conversation.messages[index].role)) continue;
        if (conversation.messages[index].role !== 'assistant' || conversation.messages[index].streaming) return false;
        assistantIndex = index;
        break;
    }
    if (assistantIndex < 0 || !conversation.messages.slice(0, assistantIndex).some(message => message.role === 'user')) return false;
    record();
    conversation.messages.splice(assistantIndex, 1);
    abortedByUser = false;
    persist();
    void generateAssistant(conversation);
    return true;
}
function newConversation() {
    const blank = state.conversations.find(conversation => !conversation.messages.length && !conversation.referenceCards?.length);
    if (blank) {
        state.activeConversation = blank.id;
        initializeConversationCardState(blank);
        render();
        persist();
        return;
    }
    record();
    const conversation = initializeConversationCardState({ id: uuidv4(), created: Date.now(), messages: [] });
    state.conversations.unshift(conversation);
    state.activeConversation = conversation.id;
    render();
    persist();
}
function forkConversationAtMessage(messageId) {
    if (!state || activeGenerationController) return false;
    const source = activeConversation();
    const messageIndex = source?.messages.findIndex(message => message.id === messageId) ?? -1;
    if (messageIndex < 0 || source.messages[messageIndex].role !== 'user') return false;
    record();
    const conversation = deepCopy({
        ...source,
        id: uuidv4(),
        created: Date.now(),
        messages: source.messages.slice(0, messageIndex + 1),
    });
    delete conversation.pendingContinuation;
    state.conversations.unshift(conversation);
    state.activeConversation = conversation.id;
    render();
    persist();
    return true;
}
function historyDayLabel(time) {
    const date = new Date(time);
    const startOfDay = value => new Date(value).setHours(0, 0, 0, 0);
    const days = Math.round((startOfDay(Date.now()) - startOfDay(date)) / 86400000);
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: date.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });
}
function historyTime(time) { return new Date(time).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }); }
function backupLineCounts(content) {
    const counts = { removed: 0, added: 0 };
    for (const chunk of String(content || '').split(/\n\n(?=(?:Removed|Added):\n)/)) {
        const match = chunk.match(/^(Removed|Added):\n([\s\S]*)$/);
        if (match) counts[match[1] === 'Removed' ? 'removed' : 'added'] += match[2].split('\n').length;
    }
    return counts;
}
function changedCardFields(card) {
    const names = FIELDS.filter(({ id }) => card.values && id in card.values && JSON.stringify(card.values[id]) !== JSON.stringify(state.values[id])).map(({ id }) => fieldLabel(id));
    if (card.lorebook !== undefined && JSON.stringify(card.lorebook) !== JSON.stringify(state.lorebook)) names.push('Character Book');
    return names;
}
async function restoreCheckpoint(id, label) {
    const item = state.checkpoints.find(entry => entry.id === id);
    if (!item?.state) return false;
    // Older checkpoints stored the whole workspace. Take only the card keys, so restoring
    // a backup never rewinds the editor conversation along with the card.
    const card = Object.fromEntries(Object.entries(cardSnapshot(item.state)).filter(([, value]) => value !== undefined));
    if (!Object.keys(card).length) return false;
    const changed = changedCardFields(card);
    if (!changed.length && JSON.stringify(card.pending || {}) === JSON.stringify(state.pending || {})) {
        toastr.info('The card already matches this backup.', 'Character card editor');
        return false;
    }
    const summary = changed.length ? `These will change: ${changed.join(', ')}.` : 'Pending AI proposals will change.';
    const confirmed = await Popup.show.confirm('Restore this backup?', `${summary} The card goes back to how it was before "${label}". This can be undone with Ctrl+Z.`);
    if (confirmed !== POPUP_RESULT.AFFIRMATIVE) return false;
    record();
    restoreSnapshot(card);
    toastr.success('Card restored from backup.', 'Character card editor');
    return true;
}
const backupSummaryCache = new WeakMap();
// Rebuilding a legacy checkpoint's diff walks its whole pending state, so each one is done
// once and the popup's tab switches and reopenings reuse it.
function backupSummary(item) {
    if (!backupSummaryCache.has(item)) backupSummaryCache.set(item, buildBackupSummary(item));
    return backupSummaryCache.get(item);
}
function buildBackupSummary(item) {
    const legacyPending = Object.values(item.state?.pending || {});
    // Only checkpoints without stored content need their pending diffs rebuilt, which is a
    // full text diff per field.
    const legacyContent = () => {
        const legacyHunks = legacyPending.flatMap(pending => pendingDiffParts(pending).filter(part => part.type === 'hunk').map(part => ({ field: pending.field, content: hunkChangeContent(part) })));
        return legacyHunks.map(part => legacyHunks.every(other => other.field === part.field) ? part.content : `${fieldLabel(part.field)}\n${part.content}`).join('\n\n');
    };
    const savedContent = item.content || legacyContent() || Object.entries(item.state?.values || {}).map(([id, value]) => `${fieldLabel(id)}:\n${asText(value)}`).join('\n\n');
    let label = String(item.label || 'Card snapshot').replace(/^Before\s+/i, '');
    if (/^(accepting|rejecting) AI edit/i.test(label) && legacyPending[0]) label = `${fieldLabel(legacyPending[0].field)} AI proposal`;
    return { label, savedContent, counts: backupLineCounts(savedContent) };
}
function backupEntryHtml(item) {
    const { label, savedContent, counts } = backupSummary(item);
    const stats =`${counts.removed ? `<span class="cc-backup-remove">−${counts.removed}</span>` : ''}${counts.added ? `<span class="cc-backup-add">+${counts.added}</span>` : ''}`;
    const toggle = savedContent ? '<button class="cc-backup-toggle" type="button" aria-expanded="false" title="Show what changed"><i class="fa-solid fa-chevron-right"></i></button>' : '<span class="cc-backup-toggle-spacer"></span>';
    return `<section class="cc-editor-backup-entry" data-backup="${escapeHtml(item.id)}"><div class="cc-backup-entry-header">${toggle}<div class="cc-backup-entry-title"><strong>${escapeHtml(label)}</strong><small>${escapeHtml(historyTime(item.created))}</small></div><span class="cc-backup-stats">${stats}</span><button class="cc-backup-restore menu_button menu_button_icon" data-checkpoint="${escapeHtml(item.id)}" data-label="${escapeHtml(label)}" type="button" title="Restore the card to this point"><i class="fa-solid fa-clock-rotate-left"></i><span>Restore</span></button></div></section>`;
}
function backupsHtml() {
    let day = '';
    const html = state.checkpoints.map(item => {
        const heading = historyDayLabel(item.created);
        const separator = heading === day ? '' : `<h5 class="cc-backup-day">${escapeHtml(heading)}</h5>`;
        day = heading;
        return separator + backupEntryHtml(item);
    }).join('');
    return html || '<div class="cc-editor-history-empty">No backups yet.</div>';
}
function conversationsHtml() {
    let day = '';
    const html = state.conversations.map(conversation => {
        const firstMessage = conversation.messages.find(message => message.role === 'user');
        const first = firstMessage?.text || (firstMessage?.attachments?.length ? `${firstMessage.attachments.length} image attachment${firstMessage.attachments.length === 1 ? '' : 's'}` : 'Empty conversation');
        const referenceCount = normalizeReferenceCardIds(conversation.referenceCards).length;
        const detail = `${conversation.created ? `${historyTime(conversation.created)} · ` : ''}${conversation.messages.length} message${conversation.messages.length === 1 ? '' : 's'}${referenceCount ? ` · ${referenceCount} reference${referenceCount === 1 ? '' : 's'}` : ''}`;
        const heading = conversation.created ? historyDayLabel(conversation.created) : '';
        const separator = heading && heading !== day ? `<h5 class="cc-backup-day">${escapeHtml(heading)}</h5>` : '';
        day = heading || day;
        return `${separator}<div class="cc-editor-history-row"><button class="cc-editor-history-entry" data-conversation="${escapeHtml(conversation.id)}" aria-current="${conversation.id === state.activeConversation}" type="button"><strong>${escapeHtml(first)}</strong><small>${escapeHtml(detail)}</small></button><button class="cc-conversation-delete menu_button menu_button_icon" data-delete-conversation="${escapeHtml(conversation.id)}" type="button" title="Delete this conversation"><i class="fa-solid fa-trash-can"></i></button></div>`;
    }).join('');
    return html || '<div class="cc-editor-history-empty">No editor conversations yet.</div>';
}
async function deleteConversationFromHistory(id) {
    if (!state || activeGenerationController) return false;
    const index = state.conversations.findIndex(conversation => conversation.id === id);
    if (index < 0) return false;
    const confirmed = await Popup.show.confirm('Delete conversation?', 'This removes the conversation from the editor. You can undo this with Ctrl+Z.');
    if (confirmed !== POPUP_RESULT.AFFIRMATIVE) return false;
    record();
    state.conversations.splice(index, 1);
    if (state.activeConversation === id || !activeConversation()) {
        const next = state.conversations[0] || initializeConversationCardState({ id: uuidv4(), created: Date.now(), messages: [] });
        if (!state.conversations.length) state.conversations.push(next);
        state.activeConversation = next.id;
        initializeConversationCardState(next);
        render();
    }
    persist();
    return true;
}
function showHistory() {
    const content = document.createElement('div'); content.className = 'cc-editor-history-popup';
    let tab = 'backups';
    const draw = () => {
        content.innerHTML = `<div class="cc-editor-history-tabs" role="tablist"><button type="button" role="tab" data-history-tab="backups" aria-selected="${tab === 'backups'}">Backups (${state.checkpoints.length})</button><button type="button" role="tab" data-history-tab="conversations" aria-selected="${tab === 'conversations'}">Conversations (${state.conversations.length})</button></div><div class="cc-editor-history-body">${tab === 'backups' ? backupsHtml() : conversationsHtml()}</div>`;
    };
    draw();
    let closing = false;
    const close = () => {
        if (closing) return;
        closing = true;
        void popup.complete(POPUP_RESULT.CANCELLED);
    };
    // Only the topmost popup reacts, so the restore and delete confirmations stacked above
    // this one can be clicked without dismissing the list underneath them.
    const closeOnOutsidePointer = event => {
        if (Popup.util.popups[Popup.util.popups.length - 1] !== popup) return;
        const bounds = popup.dlg.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) close();
    };
    const popup = new Popup(content, POPUP_TYPE.DISPLAY, '', {
        wider: true,
        animation: 'fast',
        onClose: () => document.removeEventListener('pointerdown', closeOnOutsidePointer, true),
    });
    // The browser only lets a native Escape be cancelled once per user activation. Past that
    // it closes the dialog outright and the closing animation never runs, so Escape is
    // taken over here instead.
    popup.dlg.addEventListener('keydown', event => {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        event.stopPropagation();
        close();
    });
    content.addEventListener('click', async event => {
        const target = event.target instanceof Element ? event.target : null;
        const tabButton = target?.closest('[data-history-tab]');
        if (tabButton) { tab = tabButton.dataset.historyTab; draw(); return; }
        const toggle = target?.closest('.cc-backup-toggle');
        if (toggle) {
            const entry = toggle.closest('.cc-editor-backup-entry');
            let pre = entry?.querySelector('pre');
            // The diff text is only turned into DOM once it is first opened.
            if (!pre && entry) {
                const item = state.checkpoints.find(checkpoint => checkpoint.id === entry.dataset.backup);
                pre = document.createElement('pre');
                pre.innerHTML = backupContentHtml(item ? backupSummary(item).savedContent : '');
                entry.append(pre);
            } else if (pre) pre.hidden = !pre.hidden;
            if (pre) { toggle.setAttribute('aria-expanded', String(!pre.hidden)); toggle.classList.toggle('expanded', !pre.hidden); }
            return;
        }
        const restore = target?.closest('[data-checkpoint]');
        if (restore) {
            // The confirmation is its own popup, so this one only closes once the restore
            // actually happened. Backing out leaves the history list where it was.
            if (await restoreCheckpoint(restore.dataset.checkpoint, restore.dataset.label)) close();
            return;
        }
        const remove = target?.closest('[data-delete-conversation]');
        if (remove) {
            if (await deleteConversationFromHistory(remove.dataset.deleteConversation)) draw();
            return;
        }
        const open = target?.closest('[data-conversation]');
        if (open) {
            state.activeConversation = open.dataset.conversation;
            render();
            persist();
            close();
        }
    });
    void popup.show();
    document.addEventListener('pointerdown', closeOnOutsidePointer, true);
}
function freezeDividerContents(editor) {
    const card = $('#cc-editor-card');
    const chatPane = $('#cc-editor-chat .cc-editor-message-pane');
    const tabs = card?.querySelector('.cc-card-section-tabs');
    const section = card?.querySelector('.cc-card-section:not([hidden])');
    if (tabs) editor.style.setProperty('--cc-drag-tabs-width', `${tabs.getBoundingClientRect().width}px`);
    if (section) editor.style.setProperty('--cc-drag-section-width', `${section.getBoundingClientRect().width}px`);
    if (chatPane) editor.style.setProperty('--cc-drag-chat-width', `${chatPane.getBoundingClientRect().width}px`);
    editor.classList.add('cc-editor-resizing');
    removeFloatingHunkControls();
    fieldLineNumberObserver?.disconnect();
    clearTimeout(lineNumberTimer);
    lineNumberTimer = 0;
    pendingLineNumberUpdates.clear();
    card?.querySelectorAll('textarea').forEach(input => pendingAutoSizes.delete(input));
    if (!pendingAutoSizes.size) {
        cancelAnimationFrame(autoSizeFrame);
        autoSizeFrame = 0;
    }
}
function applyDividerResize() {
    resizeFrame = 0;
    if (!resizeStart || !state) return;
    const cardWidth = resizeStart.width + ((resizeStart.latestX - resizeStart.x) / resizeStart.workspaceWidth * 100);
    state.cardWidth = Math.min(78, Math.max(45, cardWidth));
    $('#character-card-editor')?.style.setProperty('--cc-card-width', `${state.cardWidth}%`);
}
function scheduleDividerResize(clientX) {
    if (!resizeStart) return;
    resizeStart.latestX = clientX;
    if (!resizeFrame) resizeFrame = requestAnimationFrame(applyDividerResize);
}
function refreshFieldLayoutAfterResize() {
    const inputs = $('#cc-editor-card')?.querySelectorAll('.cc-field-input') || [];
    for (const input of inputs) {
        const width = input.clientWidth;
        if (!width) continue;
        observedFieldWidths.set(input, width);
        scheduleLineNumberUpdate(input, { immediate: true });
        if (input instanceof HTMLTextAreaElement) {
            autoSize(input);
            fieldLineNumberObserver?.observe(input);
        }
    }
    positionPendingControls();
}
function finishDividerResize(clientX) {
    if (!resizeStart) return;
    resizeStart.latestX = Number.isFinite(clientX) ? clientX : resizeStart.latestX;
    cancelAnimationFrame(resizeFrame);
    resizeFrame = 0;
    applyDividerResize();
    resizeStart = null;
    const editor = $('#character-card-editor');
    editor?.classList.remove('cc-editor-resizing');
    for (const property of ['--cc-drag-tabs-width', '--cc-drag-section-width', '--cc-drag-chat-width']) {
        editor?.style.removeProperty(property);
    }
    requestAnimationFrame(refreshFieldLayoutAfterResize);
    persist();
}
function setupDivider() {
    const divider = $('#cc-editor-divider');
    divider.addEventListener('pointerdown', event => {
        if (!state || event.button !== 0) return;
        const workspaceWidth = $('.cc-editor-workspace')?.clientWidth || 0;
        if (!workspaceWidth) return;
        resizeStart = { x: event.clientX, latestX: event.clientX, width: state.cardWidth, workspaceWidth };
        freezeDividerContents($('#character-card-editor'));
        divider.setPointerCapture(event.pointerId);
    });
    divider.addEventListener('pointermove', event => scheduleDividerResize(event.clientX));
    divider.addEventListener('pointerup', event => finishDividerResize(event.clientX));
    divider.addEventListener('pointercancel', () => finishDividerResize());
    divider.addEventListener('lostpointercapture', () => finishDividerResize());
}
// Text controls keep their own native undo stack. A card-wide undo triggered from inside
// one would rebuild the whole card and drop the caret mid-word.
function isEditorTextControl(target) {
    const element = target instanceof Element ? target : null;
    if (!element?.closest('#character-card-editor')) return false;
    return element instanceof HTMLTextAreaElement || element instanceof HTMLInputElement || element.isContentEditable;
}
function setupKeyboard() {
    document.addEventListener('keydown', event => {
        if (!$('#character-card-editor').classList.contains('openDrawer')) return;
        if (event.key === 'Escape' && !$('#cc-editor-reference-menu').hidden) {
            event.preventDefault();
            event.stopPropagation();
            closeReferencePicker({ restoreFocus: true });
            return;
        }
        if (event.key === 'Escape' && activeGenerationController) {
            event.preventDefault();
            event.stopPropagation();
            stopGeneration();
            return;
        }
        if (!state || !event.ctrlKey || isEditorTextControl(event.target)) return;
        // Undo restores whole conversations, so mid-response it would orphan the message
        // being streamed into: the reply would keep arriving somewhere nothing renders.
        if (activeGenerationController) return;
        if (event.key.toLowerCase() === 'z') { event.preventDefault(); const next = event.shiftKey ? redo.pop() : undo.pop(); if (next) { pushHistory(event.shiftKey ? undo : redo, snapshot()); restoreSnapshot(next); } }
        if (event.key.toLowerCase() === 'y') { event.preventDefault(); const next = redo.pop(); if (next) { pushHistory(undo, snapshot()); restoreSnapshot(next); } }
    });
}
export async function initCharacterCardEditor() {
    try {
        characterDesignerPromptResource = await loadCharacterDesignerPrompts();
        registerCharacterDesignerTools();
    } catch (error) {
        console.error('Character Designer prompt resource could not be loaded.', error);
        toastr.error('The Character Designer prompt document could not be loaded. The editor is unavailable until the page is refreshed.', 'Character card editor');
        return;
    }
    syncEditorViewportBounds();
    const navigation = $('#top-settings-holder');
    if (navigation && !editorLayoutObserver) {
        editorLayoutObserver = new ResizeObserver(syncEditorViewportBounds);
        editorLayoutObserver.observe(navigation);
    }
    // Software rendering makes every backdrop blur expensive, so the stylesheet drops the
    // ones that sit behind or around the open editor. A class is cheaper to match than :has().
    const openClassPanel = $('#character-card-editor');
    if (openClassPanel) {
        const syncEditorOpenClass = () => document.body.classList.toggle('cc-editor-open', openClassPanel.classList.contains('openDrawer'));
        new MutationObserver(syncEditorOpenClass).observe(openClassPanel, { attributes: true, attributeFilter: ['class'] });
        syncEditorOpenClass();
    }
    $('#character-card-editor-button .drawer-toggle')?.addEventListener('pointerdown', () => {
        if (!$('#character-card-editor').classList.contains('openDrawer')) prefetchStoredWorkspace(selectedCharacter()?.avatar);
    }, { passive: true });
    $('#character-card-editor-button .drawer-toggle')?.addEventListener('click', async () => {
        const editor = $('#character-card-editor');
        syncEditorViewportBounds();
        // The shared drawer handler runs after this listener. Do no work while
        // closing. On opening, build and measure the editor while it is hidden,
        // then reveal the already-complete layout once the shared handler opens it.
        if (editor.classList.contains('openDrawer')) {
            workspaceLoadToken++;
            rememberCardSectionScroll();
            persistWorkspace();
            removeFloatingHunkControls();
            return;
        }
        // The shared handler opens the drawer either way, so leaving a stale card on
        // screen would invite edits that quietly go nowhere.
        const openingCharacter = selectedCharacter();
        if (!openingCharacter) {
            state = null; workspaceAvatarUrl = null; removeFloatingHunkControls(); renderNoCharacter(); return;
        }
        const loadToken = ++workspaceLoadToken;
        // Capture the selected owner before the shared drawer handler opens the
        // panel. Once open, currentCharacter() intentionally resolves to the
        // previous workspace owner while the new workspace is loading.
        const avatarUrl = openingCharacter.avatar;
        // Keep this character's last render on screen while the workspace reloads; anything
        // else would show another card's fields.
        editor.classList.toggle('cc-editor-keep-content', Boolean(state && workspaceAvatarUrl === avatarUrl && $('#cc-editor-card')?.childElementCount));
        $('#cc-editor-name').textContent = openingCharacter.name || 'Character';
        editor.classList.add('cc-editor-preparing');
        let savedWorkspace = null;
        try {
            savedWorkspace = await loadStoredWorkspace(avatarUrl);
        } catch (error) {
            console.error('Character card editor: could not load the workspace.', error);
            toastr.error('The Character Designer workspace file could not be loaded. Starting with a fresh workspace.', 'Character card editor');
        }
        // A finished prefetch resolves in the microtask checkpoint right after this capture
        // listener, before the shared drawer handler has opened the panel. Let it run first.
        if (!editor.classList.contains('openDrawer')) await new Promise(resolve => setTimeout(resolve));
        const currentAvatar = selectedCharacter()?.avatar || null;
        const editorOpen = editor.classList.contains('openDrawer');
        if (loadToken !== workspaceLoadToken || currentAvatar !== avatarUrl || !editorOpen) {
            editor.classList.remove('cc-editor-preparing');
            return;
        }
        workspaceAvatarUrl = avatarUrl;
        collectionDrafts.clear();
        state = createState(savedWorkspace); undo = []; redo = []; focusedEdit = null; snappedEditKey = null; lastCardMaskSelection = null;
        if (state.lorebookProposal && JSON.stringify(state.lorebook) !== JSON.stringify(liveCharacterBook())) {
            writeLorebookToCard();
        }
        persist();
        render();
        const revealWhenOpen = () => {
            if (!editor.classList.contains('openDrawer')) {
                openRenderFrame = requestAnimationFrame(revealWhenOpen);
                return;
            }
            // autoSize's frame was queued by render(), so this second frame runs
            // only after every textarea has its final height.
            openRenderFrame = requestAnimationFrame(() => {
                editor.classList.remove('cc-editor-preparing');
                refreshFieldLayoutAfterResize();
                openRenderFrame = 0;
            });
        };
        cancelAnimationFrame(openRenderFrame);
        openRenderFrame = requestAnimationFrame(revealWhenOpen);
    }, { capture: true });
    $('#cc-editor-card')?.addEventListener('scroll', () => {
        if (!state) return;
        rememberCardSectionScroll();
        persist();
    }, { passive: true });
    // Unlike Enter, the button visibly turns into a stop control while generating.
    $('#cc-editor-send')?.addEventListener('click', () => { if (activeGenerationController) stopGeneration(); else void send(); });
    $('#cc-editor-attach')?.addEventListener('click', () => openAttachmentPicker());
    $('#cc-editor-image-input')?.addEventListener('change', event => {
        const targetMessageId = attachmentTargetMessageId;
        attachmentTargetMessageId = null;
        void uploadImageAttachments(event.target.files, targetMessageId);
    });
    $('#cc-editor-composer')?.addEventListener('input', event => { if (!state) return; state.draft = event.target.value; persist(); });
    $('#cc-editor-composer')?.addEventListener('paste', event => {
        const files = Array.from(event.clipboardData?.files || []).filter(file => file.type.startsWith('image/'));
        if (!files.length) return;
        event.preventDefault();
        void uploadImageAttachments(files);
    });
    $('#cc-editor-composer')?.addEventListener('keydown', event => {
        if (event.key === 'ArrowRight' && !event.currentTarget.value && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey && rerollLastAssistant()) {
            event.preventDefault();
            return;
        }
        if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); void send(); }
    });
    $('#cc-editor-custom-instructions-button')?.addEventListener('click', () => { if (state) void toggleCustomInstructionsPopup(); });
    $('#cc-editor-mask-selection')?.addEventListener('pointerdown', event => event.preventDefault());
    $('#cc-editor-mask-selection')?.addEventListener('click', maskSelectedCardText);
    $('#cc-editor-clear-masks')?.addEventListener('pointerdown', event => event.preventDefault());
    $('#cc-editor-clear-masks')?.addEventListener('click', clearActiveCardMasks);
    $('#cc-editor-add-references')?.addEventListener('click', () => {
        if ($('#cc-editor-reference-menu').hidden) openReferencePicker();
        else closeReferencePicker({ restoreFocus: true });
    });
    $('#cc-editor-reference-search')?.addEventListener('input', renderReferenceOptions);
    $('#cc-editor-reference-add')?.addEventListener('click', commitReferencePicker);
    document.addEventListener('pointerdown', event => {
        const menu = $('#cc-editor-reference-menu');
        if (!menu.hidden && !event.target.closest('.cc-reference-picker')) closeReferencePicker();
    }, true);
    $('#cc-editor-questioning-mode')?.addEventListener('change', event => {
        const mode = event.target.value;
        accountStorage.setItem(CHARACTER_DESIGNER_MODE_KEY, ['Adaptive', 'Interview', 'Autonomous'].includes(mode) ? mode : 'Adaptive');
    });
    $('#cc-editor-new-chat')?.addEventListener('click', () => { if (state) newConversation(); });
    $('#cc-editor-reject-all')?.addEventListener('click', () => { if (state) resolveAllPending('reject'); });
    $('#cc-editor-accept-all')?.addEventListener('click', () => { if (state) resolveAllPending('accept'); });
    $('#cc-editor-previous-edit')?.addEventListener('click', () => { if (state) snapToPendingEdit(-1); });
    $('#cc-editor-next-edit')?.addEventListener('click', () => { if (state) snapToPendingEdit(1); });
    $('#cc-editor-previous-message')?.addEventListener('click', () => scrollToConversationMessage(-1));
    $('#cc-editor-next-message')?.addEventListener('click', () => scrollToConversationMessage(1));
    $('#cc-editor-messages')?.addEventListener('scroll', updateMessageNavigationButtons, { passive: true });
    $('#cc-editor-history')?.addEventListener('click', () => { if (state) showHistory(); });
    const editorChat = $('#cc-editor-chat');
    let imageDragDepth = 0;
    editorChat?.addEventListener('dragenter', event => {
        if (!Array.from(event.dataTransfer?.items || []).some(item => item.kind === 'file')) return;
        event.preventDefault();
        imageDragDepth++;
        editorChat.classList.add('cc-image-dragover');
    });
    editorChat?.addEventListener('dragover', event => {
        if (!Array.from(event.dataTransfer?.items || []).some(item => item.kind === 'file')) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = 'copy';
    });
    editorChat?.addEventListener('dragleave', () => {
        imageDragDepth = Math.max(0, imageDragDepth - 1);
        if (!imageDragDepth) editorChat.classList.remove('cc-image-dragover');
    });
    editorChat?.addEventListener('drop', event => {
        event.preventDefault();
        imageDragDepth = 0;
        editorChat.classList.remove('cc-image-dragover');
        const targetMessage = event.target?.closest?.('.cc-user-message');
        void uploadImageAttachments(Array.from(event.dataTransfer?.files || []), targetMessage?.dataset.messageId || null);
    });
    document.querySelectorAll('.cc-editor-mobile-tabs button').forEach(button => button.addEventListener('click', () => {
        $('#character-card-editor').dataset.mobilePane = button.dataset.pane;
        document.querySelectorAll('.cc-editor-mobile-tabs button').forEach(item => item.classList.toggle('selected', item === button));
        requestAnimationFrame(button.dataset.pane === 'card' ? refreshFieldLayoutAfterResize : positionPendingControls);
    }));
    const card = $('#cc-editor-card');
    ['select', 'focusin', 'keyup', 'pointerup'].forEach(eventName => card?.addEventListener(eventName, event => rememberCardMaskSelection(event.target), true));
    // Scroll events do not bubble. Capture them so the floating controls also
    // follow a hunk while its capped field is the element being scrolled.
    card?.addEventListener('scroll', positionPendingControls, { passive: true, capture: true });
    card?.addEventListener('pointermove', event => { cardPointer = { x: event.clientX, y: event.clientY }; }, { passive: true });
    card?.addEventListener('pointerover', event => {
        const hunk = event.target?.closest?.('.cc-pending-hunk');
        // Hovering hands control back to the pointer: the controls now live as long
        // as the pointer stays near them.
        if (hunk) { pinnedHunk = false; showHunkControls(hunk); } else scheduleHunkControlsHide();
    });
    card?.addEventListener('pointerleave', () => { cardPointer = null; scheduleHunkControlsHide(); });
    // Focus covers keyboard users and taps that land on a hunk's editable text.
    card?.addEventListener('focusin', event => {
        const hunk = event.target?.closest?.('.cc-pending-hunk');
        if (hunk) showHunkControls(hunk);
    });
    // A tap leaves no hover behind, so tapping a hunk keeps its controls up until
    // something else is tapped. On touch this is the only thing that reveals them.
    document.addEventListener('click', event => {
        if (event.target?.closest?.('.cc-floating-hunk-controls')) return;
        const hunk = event.target?.closest?.('.cc-pending-hunk');
        if (hunk) { pinnedHunk = true; showHunkControls(hunk); hunkControlsElement(); positionPendingControls(); }
        else if (pinnedHunk) hideHunkControls();
    });
    window.addEventListener('resize', () => {
        syncEditorViewportBounds();
        updateMessageNavigationButtons();
        requestAnimationFrame(refreshFieldLayoutAfterResize);
    });
    // The editor closes through any drawer the app opens, not only its own toggle,
    // and its controls live on document.body where a stale one would float over
    // whatever replaces it.
    const editorPanel = $('#character-card-editor');
    if (editorPanel) {
        new MutationObserver(() => {
            if (!editorPanel.classList.contains('openDrawer')) {
                if (state) {
                    cancelDebounce(persist);
                    rememberCardSectionScroll();
                    persistWorkspace();
                }
                removeFloatingHunkControls();
                void closeCustomInstructionsPopup();
                closeReferencePicker();
            }
        })
            .observe(editorPanel, { attributes: true, attributeFilter: ['class'] });
    }
    setupDivider(); setupKeyboard();
    // OpenAI settings populate asynchronously. The checkbox is a view of this
    // setting, so update an already-open editor after the source of truth loads.
    eventSource.on(event_types.SETTINGS_LOADED_AFTER, () => {
        removeLegacyWorkspaceSettings();
        if (state && $('#character-card-editor').classList.contains('openDrawer')) renderChat();
    });
    eventSource.on(event_types.CHARACTER_EDITED, () => {
        if (!state || !$('#character-card-editor').classList.contains('openDrawer') || workspaceMatchesCard()) return;
        if (activeGenerationController) {
            pendingExternalCardRefresh = true;
            return;
        }
        void refreshExternalCardState();
    });
    eventSource.on(event_types.CHAT_CHANGED, () => void syncOpenEditorCharacter());
}

async function refreshExternalCardState() {
    if (!state) return;
    // Canonical state equality acknowledges editor-owned saves. Persist the live
    // transcript first so rebuilding card state cannot roll back recent messages.
    await persistWorkspace();
    try {
        const savedWorkspace = await loadStoredWorkspace();
        collectionDrafts.clear();
        state = createState(savedWorkspace);
    } catch (error) {
        console.error('Character card editor: could not refresh the workspace.', error);
        toastr.error('The Character Designer workspace file could not be refreshed.', 'Character card editor');
        return;
    }
    focusedEdit = null;
    render();
    persist();
}

async function syncOpenEditorCharacter() {
    const editor = $('#character-card-editor');
    const editorOpen = Boolean(editor?.classList.contains('openDrawer'));
    if (!state || !editorOpen) return;
    const selected = selectedCharacter();
    const avatarUrl = selected?.avatar || null;
    if (avatarUrl === workspaceAvatarUrl) return;

    // Finish the old avatar-keyed workspace before changing the editor owner.
    // Card writes are independently guarded by editorOwnsCharacterForm while the
    // tab switch and this asynchronous load are in flight.
    cancelDebounce(persist);
    rememberCardSectionScroll();
    persistWorkspace();
    const loadToken = ++workspaceLoadToken;
    removeFloatingHunkControls();
    if (!selected || !avatarUrl) {
        state = null;
        workspaceAvatarUrl = null;
        renderNoCharacter();
        return;
    }

    editor.classList.add('cc-editor-preparing');
    let savedWorkspace = null;
    try {
        savedWorkspace = await loadStoredWorkspace(avatarUrl);
    } catch (error) {
        console.error('Character card editor: could not switch workspaces.', error);
        toastr.error('The Character Designer workspace file could not be loaded. Starting with a fresh workspace.', 'Character card editor');
    }
    const selectedAvatarAfterLoad = selectedCharacter()?.avatar || null;
    const editorOpenAfterLoad = editor.classList.contains('openDrawer');
    if (loadToken !== workspaceLoadToken || selectedAvatarAfterLoad !== avatarUrl || !editorOpenAfterLoad) {
        return;
    }

    workspaceAvatarUrl = avatarUrl;
    collectionDrafts.clear();
    state = createState(savedWorkspace);
    undo = [];
    redo = [];
    focusedEdit = null;
    snappedEditKey = null;
    lastCardMaskSelection = null;
    persist();
    render();
    editor.classList.remove('cc-editor-preparing');
    requestAnimationFrame(refreshFieldLayoutAfterResize);
}
