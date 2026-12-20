#!/usr/bin/env node
/**
 * Removes chat backups whose content is fully contained in a newer backup of the same chat,
 * using the same rules the server applies to new backups (src/chat-backup-history.js).
 *
 * Only reports by default. Pass --apply to delete.
 *
 *   node scripts/prune-chat-backups.mjs [dataRoot] [--apply] [--report <file>]
 *
 * dataRoot defaults to ./data. Every <dataRoot>/<user>/backups folder is scanned.
 * A backup is kept when it cannot be read or parsed, or when it holds any text no newer backup of its chat has.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fingerprintChat, isBackupContainedIn } from '../src/chat-backup-history.js';

// A counter follows the timestamp when two backups of one character were made in the same second.
const BACKUP_NAME = /^(chat_.+)_(\d{8}-\d{6})(?:-(\d+))?\.jsonl$/;

const args = process.argv.slice(2);
const apply = args.includes('--apply');
const reportIndex = args.indexOf('--report');
const reportPath = reportIndex >= 0 ? args[reportIndex + 1] : null;
const positional = args.filter((x, i) => !x.startsWith('--') && !(reportIndex >= 0 && i === reportIndex + 1));
const dataRoot = path.resolve(positional[0] ?? 'data');

const mb = (/** @type {number} */ bytes) => `${(bytes / 1048576).toFixed(0)} MB`;

/**
 * Finds the backups in one folder that a newer backup of the same chat contains.
 * @param {string} directory Backups folder
 * @returns {{ groups: Map<string, { total: number, totalBytes: number, redundant: { file: string, size: number }[] }>, unreadable: number }}
 */
function findRedundantBackups(directory) {
    /** @type {Map<string, string[]>} */
    const byKey = new Map();
    for (const name of fs.readdirSync(directory)) {
        const match = BACKUP_NAME.exec(name);
        if (!match) continue;
        if (!byKey.has(match[1])) byKey.set(match[1], []);
        byKey.get(match[1]).push(name);
    }

    const groups = new Map();
    let unreadable = 0;
    for (const [key, names] of byKey) {
        // Timestamps sort as text. Within one character, backups of different chats are told apart by fingerprint.
        const order = (/** @type {string} */ name) => {
            const match = BACKUP_NAME.exec(name);
            return [match[2], Number(match[3] ?? 1)];
        };
        names.sort((a, b) => {
            const [timeA, counterA] = order(a);
            const [timeB, counterB] = order(b);
            return timeA.localeCompare(timeB) || counterA - counterB;
        });
        const group = { total: names.length, totalBytes: 0, redundant: [] };
        /** @type {Map<string, { file: string, size: number, fingerprint: import('../src/chat-backup-history.js').ChatBackupFingerprint }>} */
        const latestByChat = new Map();
        for (const name of names) {
            const file = path.join(directory, name);
            let text;
            try {
                text = fs.readFileSync(file, 'utf8');
            } catch {
                unreadable++;
                continue;
            }
            group.totalBytes += Buffer.byteLength(text);
            let chatData;
            try {
                chatData = text.split('\n').filter(Boolean).map(line => JSON.parse(line));
            } catch {
                unreadable++;
                continue;
            }
            const fingerprint = fingerprintChat(chatData, text);
            const previous = latestByChat.get(fingerprint.firstSendDate);
            if (previous && isBackupContainedIn(previous.fingerprint, fingerprint)) {
                group.redundant.push({ file: previous.file, size: previous.size });
            }
            latestByChat.set(fingerprint.firstSendDate, { file, size: Buffer.byteLength(text), fingerprint });
        }
        groups.set(key, group);
    }
    return { groups, unreadable };
}

const users = fs.readdirSync(dataRoot, { withFileTypes: true })
    .filter(x => x.isDirectory() && !x.name.startsWith('_') && fs.existsSync(path.join(dataRoot, x.name, 'backups')))
    .map(x => x.name);

const reportLines = [];
let grandTotal = 0, grandBytes = 0, grandRedundant = 0, grandRedundantBytes = 0;
const started = performance.now();

for (const user of users) {
    const directory = path.join(dataRoot, user, 'backups');
    const { groups, unreadable } = findRedundantBackups(directory);
    let total = 0, bytes = 0, redundant = 0, redundantBytes = 0;
    const rows = [];
    for (const [key, group] of groups) {
        const groupRedundantBytes = group.redundant.reduce((sum, x) => sum + x.size, 0);
        total += group.total;
        bytes += group.totalBytes;
        redundant += group.redundant.length;
        redundantBytes += groupRedundantBytes;
        rows.push({ key, ...group, redundantBytes: groupRedundantBytes });
        for (const { file } of group.redundant) {
            reportLines.push(file);
            if (apply) fs.unlinkSync(file);
        }
    }
    grandTotal += total; grandBytes += bytes; grandRedundant += redundant; grandRedundantBytes += redundantBytes;

    console.log(`\n${user}: ${total} chat backups, ${mb(bytes)}. ${apply ? 'Deleted' : 'Would delete'} ${redundant} (${mb(redundantBytes)}); keeps ${total - redundant} (${mb(bytes - redundantBytes)}).${unreadable ? ` ${unreadable} unreadable, kept.` : ''}`);
    rows.sort((a, b) => b.redundantBytes - a.redundantBytes);
    for (const row of rows.slice(0, 15)) {
        console.log(`  ${row.key.padEnd(40)} ${String(row.total).padStart(5)} -> ${String(row.total - row.redundant.length).padStart(4)}   ${mb(row.totalBytes).padStart(8)} -> ${mb(row.totalBytes - row.redundantBytes).padStart(7)}`);
    }
}

console.log(`\nAll users: ${grandTotal} chat backups, ${mb(grandBytes)}. ${apply ? 'Deleted' : 'Would delete'} ${grandRedundant} (${mb(grandRedundantBytes)}); keeps ${grandTotal - grandRedundant} (${mb(grandBytes - grandRedundantBytes)}). Took ${((performance.now() - started) / 1000).toFixed(0)}s.`);
if (reportPath) {
    fs.writeFileSync(reportPath, reportLines.join('\n') + '\n');
    console.log(`List of ${apply ? 'deleted' : 'redundant'} files: ${reportPath}`);
}
if (!apply) console.log('Nothing was deleted. Run again with --apply to delete these files.');
