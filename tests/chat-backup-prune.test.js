import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, test } from '@jest/globals';
import { fingerprintChat, isBackupContainedIn } from '../src/chat-backup-history.js';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pruneScript = path.join(projectRoot, 'scripts', 'prune-chat-backups.mjs');
const temporaryDirs = [];

const HEADER = {
    user_name: 'User',
    character_name: 'Character',
    chat_metadata: {},
};

function message(text, overrides = {}) {
    return {
        name: 'Character',
        is_user: false,
        is_system: false,
        send_date: '2026-01-01 10:00:00',
        mes: text,
        ...overrides,
    };
}

function chat(messages, chatMetadata = {}) {
    return [{ ...HEADER, chat_metadata: { ...chatMetadata } }, ...messages];
}

function writeBackup(dataRoot, fileName, messages, chatMetadata = {}) {
    const directory = path.join(dataRoot, 'alice', 'backups');
    fs.mkdirSync(directory, { recursive: true });
    const file = path.join(directory, fileName);
    const lines = chat(messages, chatMetadata).map(line => JSON.stringify(line));
    fs.writeFileSync(file, `${lines.join('\n')}\n`);
    return file;
}

afterEach(() => {
    for (const directory of temporaryDirs.splice(0)) {
        fs.rmSync(directory, { recursive: true, force: true });
    }
});

describe('chat backup history fingerprints', () => {
    test('treats a later backup that adds a message as containing the older one', () => {
        const older = fingerprintChat(chat([message('First'), message('Second')]));
        const newer = fingerprintChat(chat([message('First'), message('Second'), message('Third')]));

        expect(isBackupContainedIn(older, newer)).toBe(true);
    });

    test('keeps a backup when a message was changed', () => {
        const older = fingerprintChat(chat([message('Question'), message('Answer')]));
        const newer = fingerprintChat(chat([message('Question'), message('Changed answer')]));

        expect(isBackupContainedIn(older, newer)).toBe(false);
    });

    test('keeps a backup when a message was deleted', () => {
        const older = fingerprintChat(chat([message('First'), message('Second')]));
        const newer = fingerprintChat(chat([message('First')]));

        expect(isBackupContainedIn(older, newer)).toBe(false);
    });

    test('keeps a backup when a message was renamed or hidden', () => {
        const older = fingerprintChat(chat([message('Same')]));
        const newer = fingerprintChat(chat([message('Same', { name: 'Narrator' })]));

        expect(isBackupContainedIn(older, newer)).toBe(false);
    });

    test('keeps backups of a different chat apart by their first send date', () => {
        const older = fingerprintChat(chat([message('Same', { send_date: '2026-01-01 10:00:00' })]));
        const newer = fingerprintChat(chat([message('Same', { send_date: '2026-01-02 10:00:00' })]));

        expect(isBackupContainedIn(older, newer)).toBe(false);
    });

    test('ignores volatile metadata but keeps stable metadata changes', () => {
        const older = fingerprintChat(chat([message('Same')], {
            integrity: 'old-integrity',
            mchunker_offset: 1,
            title: 'Keep me',
        }));
        const newer = fingerprintChat(chat([message('Same')], {
            integrity: 'new-integrity',
            mchunker_offset: 2,
            title: 'Keep me',
        }));
        const changedTitle = fingerprintChat(chat([message('Same')], {
            integrity: 'new-integrity',
            mchunker_offset: 2,
            title: 'Changed',
        }));

        expect(isBackupContainedIn(older, newer)).toBe(true);
        expect(isBackupContainedIn(older, changedTitle)).toBe(false);
    });

    test('treats a partially written final reply as contained in its finished version', () => {
        const older = fingerprintChat(chat([message('Question'), message('Partial')]));
        const newer = fingerprintChat(chat([message('Question'), message('Partial answer')]));

        expect(isBackupContainedIn(older, newer)).toBe(true);
    });
});

describe('prune-chat-backups CLI', () => {
    test('reports and deletes only backups contained in a newer backup of the same chat', () => {
        const dataRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'st-prune-'));
        temporaryDirs.push(dataRoot);
        const messages = [message('First'), message('Second')];
        const oldFile = writeBackup(dataRoot, 'chat_alice_20260101-000000.jsonl', messages);
        const newFile = writeBackup(dataRoot, 'chat_alice_20260102-000000.jsonl', [...messages, message('Third')]);
        const otherChatFile = writeBackup(dataRoot, 'chat_alice_20260103-000000.jsonl', [
            message('Other chat', { send_date: '2025-12-31 09:00:00' }),
        ]);
        const reportFile = path.join(dataRoot, 'report.txt');

        execFileSync(process.execPath, [pruneScript, dataRoot, '--report', reportFile], {
            cwd: projectRoot,
            encoding: 'utf8',
            stdio: 'pipe',
        });

        expect(fs.readFileSync(reportFile, 'utf8')).toContain(path.basename(oldFile));
        expect(fs.existsSync(oldFile)).toBe(true);
        expect(fs.existsSync(newFile)).toBe(true);
        expect(fs.existsSync(otherChatFile)).toBe(true);

        execFileSync(process.execPath, [pruneScript, dataRoot, '--apply'], {
            cwd: projectRoot,
            encoding: 'utf8',
            stdio: 'pipe',
        });

        expect(fs.existsSync(oldFile)).toBe(false);
        expect(fs.existsSync(newFile)).toBe(true);
        expect(fs.existsSync(otherChatFile)).toBe(true);
    }, 15000);
});
