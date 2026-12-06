import { afterEach, describe, expect, jest, test } from '@jest/globals';
import {
    getWorkspaceCachedValue,
    getWorkspaceChatSnapshot,
    hasWorkspaceChatSnapshot,
    invalidateWorkspaceCachedValue,
    runOncePerWorkspace,
    setWorkspaceCachedValue,
    setWorkspaceChatSnapshot,
    setWorkspaceChatSnapshotIntegrity,
    WORKSPACE_CACHE_KEYS,
} from '../public/scripts/chat-workspace-cache.js';

const originalWindow = globalThis.window;

function useWorkspaceWindow(parent = { location: { origin: 'http://localhost' } }) {
    globalThis.window = {
        location: { origin: 'http://localhost', search: '?workspaceRuntime=test' },
        parent,
    };
    return parent;
}

afterEach(() => {
    globalThis.window = originalWindow;
    jest.restoreAllMocks();
});

describe('chat workspace cache', () => {
    test('shares boot settings without a serialized activation snapshot protocol', async () => {
        useWorkspaceWindow();
        const loader = jest.fn(async () => ({ settings: 'server-value' }));

        await expect(getWorkspaceCachedValue(WORKSPACE_CACHE_KEYS.SETTINGS, loader))
            .resolves.toEqual({ settings: 'server-value' });
        await expect(getWorkspaceCachedValue(WORKSPACE_CACHE_KEYS.SETTINGS, loader))
            .resolves.toEqual({ settings: 'server-value' });
        expect(loader).toHaveBeenCalledTimes(1);
    });

    test('deduplicates loads and returns isolated clones', async () => {
        useWorkspaceWindow();
        const loader = jest.fn(async () => ({ nested: { value: 1 } }));

        const [first, second] = await Promise.all([
            getWorkspaceCachedValue('shared', loader),
            getWorkspaceCachedValue('shared', loader),
        ]);
        first.nested.value = 2;
        const third = await getWorkspaceCachedValue('shared', loader);

        expect(loader).toHaveBeenCalledTimes(1);
        expect(second).toEqual({ nested: { value: 1 } });
        expect(third).toEqual({ nested: { value: 1 } });
    });

    test('supports replacement and invalidation', async () => {
        useWorkspaceWindow();
        const loader = jest.fn(async () => ({ version: 1 }));

        await getWorkspaceCachedValue('replaceable', loader);
        setWorkspaceCachedValue('replaceable', { version: 2 });
        expect(await getWorkspaceCachedValue('replaceable', loader)).toEqual({ version: 2 });

        invalidateWorkspaceCachedValue('replaceable');
        expect(await getWorkspaceCachedValue('replaceable', loader)).toEqual({ version: 1 });
        expect(loader).toHaveBeenCalledTimes(2);
    });

    test('reuses ready data from another frame with the same workspace parent', async () => {
        const parent = useWorkspaceWindow();
        const loader = jest.fn(async () => ({ shared: true }));
        await getWorkspaceCachedValue('cross-frame', loader);

        useWorkspaceWindow(parent);
        await expect(getWorkspaceCachedValue('cross-frame', loader)).resolves.toEqual({ shared: true });
        expect(loader).toHaveBeenCalledTimes(1);
    });

    test('returns isolated warm chat snapshots across frames', () => {
        const parent = useWorkspaceWindow();
        const identity = { kind: 'character', ownerId: 'avatar.png', chatId: 'chat-a' };
        setWorkspaceChatSnapshot(identity, { persona: 'one.png' }, [{ mes: 'hello' }]);
        expect(hasWorkspaceChatSnapshot(identity)).toBe(true);
        expect(hasWorkspaceChatSnapshot({ ...identity, chatId: 'missing' })).toBe(false);

        const first = getWorkspaceChatSnapshot(identity);
        first.metadata.persona = 'mutated.png';
        first.messages[0].mes = 'mutated';
        useWorkspaceWindow(parent);

        expect(getWorkspaceChatSnapshot(identity)).toEqual({
            metadata: { persona: 'one.png' },
            messages: [{ mes: 'hello' }],
        });
    });

    test('bounds warm chat snapshots with least-recently-used eviction', () => {
        useWorkspaceWindow();
        for (let index = 0; index < 12; index++) {
            setWorkspaceChatSnapshot(
                { kind: 'character', ownerId: `avatar-${index}`, chatId: `chat-${index}` },
                {},
                [{ mes: String(index) }],
            );
        }

        // Touch the oldest entry, making the second entry the eviction target.
        expect(getWorkspaceChatSnapshot({ kind: 'character', ownerId: 'avatar-0', chatId: 'chat-0' })).not.toBeNull();
        setWorkspaceChatSnapshot({ kind: 'group', ownerId: 'group', chatId: 'new-chat' }, {}, []);

        expect(getWorkspaceChatSnapshot({ kind: 'character', ownerId: 'avatar-0', chatId: 'chat-0' })).not.toBeNull();
        expect(getWorkspaceChatSnapshot({ kind: 'character', ownerId: 'avatar-1', chatId: 'chat-1' })).toBeNull();
    });

    test('evicts failed loads so a later call can retry', async () => {
        useWorkspaceWindow();
        const loader = jest.fn()
            .mockRejectedValueOnce(new Error('temporary failure'))
            .mockResolvedValueOnce({ ready: true });

        await expect(getWorkspaceCachedValue('retry', loader)).rejects.toThrow('temporary failure');
        await expect(getWorkspaceCachedValue('retry', loader)).resolves.toEqual({ ready: true });
        expect(loader).toHaveBeenCalledTimes(2);
    });

    test('runs workspace tasks once and retries failures', async () => {
        useWorkspaceWindow();
        const task = jest.fn(async () => ({ completed: true }));

        const [first, second] = await Promise.all([
            runOncePerWorkspace('once', task),
            runOncePerWorkspace('once', task),
        ]);
        expect(first).toEqual({ completed: true });
        expect(second).toEqual({ completed: true });
        expect(task).toHaveBeenCalledTimes(1);

        const retryTask = jest.fn()
            .mockRejectedValueOnce(new Error('retry task'))
            .mockResolvedValueOnce('done');
        await expect(runOncePerWorkspace('retry-once', retryTask)).rejects.toThrow('retry task');
        await expect(runOncePerWorkspace('retry-once', retryTask)).resolves.toBe('done');
        expect(retryTask).toHaveBeenCalledTimes(2);
    });

    test('a reloaded frame never awaits a load left pending by its unloaded document', async () => {
        // An entry made by another document whose load can never settle (that
        // document unloaded mid-load). Awaiting it would hang the frame's boot.
        const parent = useWorkspaceWindow();
        const orphaned = { realm: {}, settled: false, value: undefined, promise: new Promise(() => {}) };
        parent.__sillyTavernWorkspaceCacheV1__ = {
            values: new Map([['settings', orphaned]]),
            once: new Map([['task', { ...orphaned }]]),
            chats: new Map(),
        };
        const loader = jest.fn(async () => ({ fresh: true }));

        await expect(getWorkspaceCachedValue('settings', loader)).resolves.toEqual({ fresh: true });
        await expect(runOncePerWorkspace('task', loader)).resolves.toEqual({ fresh: true });
        expect(loader).toHaveBeenCalledTimes(2);
    });

    test('a reloaded frame reads settled values without awaiting foreign promises', async () => {
        const parent = useWorkspaceWindow();
        const foreignPromise = { then: jest.fn() };
        parent.__sillyTavernWorkspaceCacheV1__ = {
            values: new Map([['settings', { realm: {}, settled: true, value: { cached: 1 }, promise: foreignPromise }]]),
            once: new Map(),
            chats: new Map(),
        };
        const loader = jest.fn();

        await expect(getWorkspaceCachedValue('settings', loader)).resolves.toEqual({ cached: 1 });
        expect(foreignPromise.then).not.toHaveBeenCalled();
        expect(loader).not.toHaveBeenCalled();
    });

    test('does not retain shared values outside a workspace child', async () => {
        globalThis.window = { location: { search: '' } };
        globalThis.window.parent = globalThis.window;
        const loader = jest.fn(async () => 'standalone');

        await getWorkspaceCachedValue('standalone', loader);
        await getWorkspaceCachedValue('standalone', loader);
        await runOncePerWorkspace('standalone-once', loader);
        await runOncePerWorkspace('standalone-once', loader);

        expect(loader).toHaveBeenCalledTimes(4);
    });
    test('keeps chat snapshot integrity in step with server-rotated slugs', () => {
        useWorkspaceWindow();
        const identity = { kind: 'character', ownerId: 'a.png', chatId: 'chat-1' };
        setWorkspaceChatSnapshot(identity, { integrity: 'old', note: 'kept' }, [{ mes: 'hi' }]);

        setWorkspaceChatSnapshotIntegrity(identity, 'rotated');
        expect(getWorkspaceChatSnapshot(identity).metadata).toEqual({ integrity: 'rotated', note: 'kept' });

        // A messages-only update must not drop the cached metadata (and its slug).
        setWorkspaceChatSnapshot(identity, null, [{ mes: 'hi' }, { mes: 'there' }]);
        const snapshot = getWorkspaceChatSnapshot(identity);
        expect(snapshot.metadata.integrity).toBe('rotated');
        expect(snapshot.messages).toHaveLength(2);
    });
});
