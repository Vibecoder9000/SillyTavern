import crypto from 'node:crypto';

/**
 * Decides which chat backups hold something no newer backup has.
 *
 * A chat is saved on nearly every change, and each backup is a full copy, so most backups only differ from the next
 * by a message added at the end or a new swipe. Such a backup is redundant: everything in it is also in the newer one.
 * This module fingerprints backups so that:
 *  - a backup whose content matches the previous one is not written at all, and
 *  - the previous backup is deleted when everything it held is still in the new one.
 * A backup is kept whenever something would otherwise be lost: a regenerated reply, an edited, hidden, renamed or
 * deleted message, a removed image or attachment, or a change to chat metadata that people write (author's note,
 * variables, persona). Only changing which swipe is shown is not kept apart.
 */

/**
 * Chat metadata keys that change on their own while chatting. Differences in these never make a backup worth keeping.
 * Every other key is compared, so a new kind of metadata is kept by default.
 */
const VOLATILE_METADATA_KEYS = new Set([
    'integrity',
    'lastInContextMessageId',
    'mchunker_offset',
    'cache_chunker_offset',
    'cache_guard_state',
    'tainted',
    'workspace_last_chat',
]);

/**
 * Message `extra` fields holding content beyond the text: images, attachments, translations, titles and bias.
 * They are compared like text, in the message and in each swipe's info.
 */
const EXTRA_CONTENT_KEYS = ['media', 'image', 'inline_image', 'file', 'files', 'bias', 'display_text', 'title', 'tool_invocations', 'memory'];

/**
 * @typedef {object} ChatBackupFingerprint
 * @property {string} contentHash Hash of everything but volatile metadata: equal hashes mean equal content
 * @property {string} metadataHash Hash of the chat header without volatile metadata
 * @property {string} firstSendDate Send date of the first message, which tells chats of one character apart
 * @property {Set<string>} textHashes Hashes of every message text, swipe, reasoning and extra content, each with
 * its message's identity, so that hiding or renaming a message counts as a change
 * @property {string} lastIdentity Identity of the last message
 * @property {number} messageCount Number of messages
 * @property {string[]} lastTexts Texts of the last message, kept whole to recognize a reply that grew longer
 */

const hash = (/** @type {string} */ text) => crypto.createHash('sha1').update(text).digest('base64').slice(0, 16);

/**
 * Lists the texts a message holds: its text, every swipe, and their reasoning.
 * @param {any} message Chat message
 * @returns {string[]}
 */
function messageTexts(message) {
    if (!message || typeof message !== 'object') {
        return [];
    }
    const texts = [];
    const add = (/** @type {unknown} */ value) => {
        if (typeof value === 'string' && value) texts.push(value);
    };
    const addExtra = (/** @type {any} */ extra) => {
        if (!extra || typeof extra !== 'object') return;
        add(extra.reasoning);
        for (const key of EXTRA_CONTENT_KEYS) {
            if (extra[key] !== undefined && extra[key] !== null && extra[key] !== '') {
                texts.push(`\u0000${key}:${JSON.stringify(extra[key])}`);
            }
        }
    };
    add(message.mes);
    addExtra(message.extra);
    if (Array.isArray(message.swipes)) {
        message.swipes.forEach(add);
    }
    if (Array.isArray(message.swipe_info)) {
        for (const info of message.swipe_info) addExtra(info?.extra);
    }
    return texts;
}

/**
 * Where a message is, who wrote it and whether it is hidden: moving, renaming or hiding a message makes it a
 * different one. The position also keeps two equal messages apart, so editing one of them counts as a change.
 * The send date is left out: a new swipe changes it.
 * @param {any} message Chat message
 * @param {number} index Position of the message in the chat
 * @returns {string}
 */
function messageIdentity(message, index) {
    if (!message || typeof message !== 'object') {
        return `\u0000message:${index}`;
    }
    return `\u0000message:${JSON.stringify([index, message.name, !!message.is_user, !!message.is_system])}`;
}

/**
 * Fingerprints a chat as it is saved: a header object followed by its messages.
 * @param {any[]} chatData Chat lines, parsed
 * @param {string} [jsonl] The same chat serialized one line each, if at hand: hashing it saves serializing again
 * @returns {ChatBackupFingerprint}
 */
export function fingerprintChat(chatData, jsonl) {
    const [header, ...messages] = Array.isArray(chatData) ? chatData : [];
    const metadata = { ...(header?.chat_metadata ?? {}) };
    for (const key of VOLATILE_METADATA_KEYS) {
        delete metadata[key];
    }
    const metadataHash = hash(JSON.stringify({ ...header, chat_metadata: metadata }));

    const content = crypto.createHash('sha1').update(metadataHash);
    const textHashes = new Set();
    const firstLineEnd = typeof jsonl === 'string' ? jsonl.indexOf('\n') : -1;
    if (firstLineEnd >= 0) {
        content.update(jsonl.slice(firstLineEnd));
    }
    for (const [index, message] of messages.entries()) {
        if (firstLineEnd < 0) {
            content.update('\n').update(JSON.stringify(message));
        }
        const identity = messageIdentity(message, index);
        textHashes.add(hash(identity));
        for (const text of messageTexts(message)) {
            textHashes.add(hash(identity + text));
        }
    }

    return {
        contentHash: content.digest('base64'),
        metadataHash,
        firstSendDate: String(messages[0]?.send_date ?? ''),
        textHashes,
        messageCount: messages.length,
        lastTexts: messageTexts(messages.at(-1)),
        lastIdentity: messageIdentity(messages.at(-1), messages.length - 1),
    };
}

/**
 * Tells whether everything an older backup holds is also in a newer one, so the older one can go.
 * @param {ChatBackupFingerprint} older Fingerprint of the older backup
 * @param {ChatBackupFingerprint} newer Fingerprint of the newer backup
 * @returns {boolean}
 */
export function isBackupContainedIn(older, newer) {
    // A different chat of the same character, or a branch: compare only backups of one chat.
    if (older.firstSendDate !== newer.firstSendDate) {
        return false;
    }
    if (older.metadataHash !== newer.metadataHash) {
        return false;
    }
    // A deleted message is lost even when its text appears elsewhere, such as a repeated short reply.
    if (newer.messageCount < older.messageCount) {
        return false;
    }
    if (older.contentHash === newer.contentHash) {
        return true;
    }

    const lastTextsByHash = new Map(older.lastTexts.map(text => [hash(older.lastIdentity + text), text]));
    for (const textHash of older.textHashes) {
        if (newer.textHashes.has(textHash)) {
            continue;
        }
        // A reply saved while it was still being written is contained in its finished version.
        const text = lastTextsByHash.get(textHash);
        if (text && older.lastIdentity === newer.lastIdentity && newer.lastTexts.some(x => x.length > text.length && x.startsWith(text))) {
            continue;
        }
        return false;
    }
    return true;
}
