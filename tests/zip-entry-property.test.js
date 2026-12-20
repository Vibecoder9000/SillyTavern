import { describe, test } from '@jest/globals';
import { assert, property, string } from 'fast-check';
import path from 'node:path';
import { normalizeZipEntryPath } from '../src/util';

describe('normalizeZipEntryPath property tests', () => {
    test('normalized paths stay relative and stable', () => {
        assert(
            property(string(), (entryName) => {
                const normalized = normalizeZipEntryPath(entryName);
                if (normalized === null) {
                    return true;
                }

                const segments = normalized.split('/');
                return !normalized.startsWith('/')
                    && !normalized.includes('\\')
                    && !segments.includes('..')
                    && !segments.includes('.')
                    && path.posix.normalize(normalized) === normalized;
            }),
            { numRuns: 300 },
        );
    });
});
