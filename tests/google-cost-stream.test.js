import { describe, expect, jest, test } from '@jest/globals';
import { PassThrough } from 'node:stream';
import { calculateGoogleCost } from '../src/endpoints/backends/google-pricing.js';
import { createGoogleStreamTransform } from '../src/endpoints/backends/google-stream.js';

const NOV = new Date('2026-11-29T12:00:00Z');
const DEC = new Date('2026-12-02T12:00:00Z');
const JAN = new Date('2027-01-02T12:00:00Z');
const usage = (usageMetadata, extra = {}) => ({ usageMetadata, ...extra });

describe('calculateGoogleCost', () => {
    test('bills thoughts as output and cached tokens at the cache rate', () => {
        const data = usage({
            promptTokenCount: 20736,
            candidatesTokenCount: 1765,
            totalTokenCount: 22935,
            cachedContentTokenCount: 15270,
            promptTokensDetails: [{ modality: 'TEXT', tokenCount: 20736 }],
            cacheTokensDetails: [{ modality: 'TEXT', tokenCount: 15270 }],
            candidatesTokensDetails: [{ modality: 'TEXT', tokenCount: 1765 }],
            thoughtsTokenCount: 434,
            serviceTier: 'standard',
        }, { modelVersion: 'gemini-4-carbon' });
        expect(calculateGoogleCost('gemini-4-carbon', data, NOV)).toBeCloseTo(0.034449, 12);
        expect(calculateGoogleCost('gemini-4-carbon', data, DEC)).toBeCloseTo(0.068898, 12);
    });

    test('applies dated prices, routing, and long prompt tiers', () => {
        const data = usage({ promptTokenCount: 1e6, candidatesTokenCount: 0 });
        expect(calculateGoogleCost('gemini-2.5-pro', data, NOV)).toBeCloseTo(2.5, 12);
        expect(calculateGoogleCost('gemini-2.5-pro', data, DEC)).toBeCloseTo(0.75, 12);
        expect(calculateGoogleCost('gemini-2.5-pro', data, JAN)).toBeCloseTo(1.5, 12);
        expect(calculateGoogleCost('gemini-3.5-flash', data, JAN)).toBeCloseTo(1.5, 12);
        expect(calculateGoogleCost('gemini-flash-latest', { ...data, modelVersion: 'gemini-3.8-flash' }, NOV)).toBeCloseTo(0.75, 12);
    });

    test('prices audio input and image output separately', () => {
        expect(calculateGoogleCost('gemini-3-flash-preview', usage({
            promptTokenCount: 3000,
            promptTokensDetails: [{ modality: 'TEXT', tokenCount: 1000 }, { modality: 'AUDIO', tokenCount: 2000 }],
        }), NOV)).toBeCloseTo((1000 * 0.5 + 2000 * 1) / 1e6, 12);
        expect(calculateGoogleCost('gemini-3-pro-image', usage({
            candidatesTokenCount: 1500,
            candidatesTokensDetails: [{ modality: 'IMAGE', tokenCount: 1000 }],
        }), NOV)).toBeCloseTo((1000 * 120 + 500 * 12) / 1e6, 12);
    });

    test('reports nothing for unknown models, missing usage, or other service tiers', () => {
        expect(calculateGoogleCost('unknown', usage({ promptTokenCount: 1 }), NOV)).toBeUndefined();
        expect(calculateGoogleCost('gemini-3.8-flash', {}, NOV)).toBeUndefined();
        expect(calculateGoogleCost('gemini-3.8-flash', usage({ promptTokenCount: 1, serviceTier: 'flex' }), NOV)).toBeUndefined();
    });
});

describe('createGoogleStreamTransform', () => {
    async function run(body, onComplete, size = 1) {
        const source = new PassThrough();
        const output = source.pipe(createGoogleStreamTransform(onComplete));
        const bytes = Buffer.from(body);
        for (let i = 0; i < bytes.length; i += size) {
            source.write(bytes.subarray(i, i + size));
        }
        source.end();
        const chunks = [];
        for await (const chunk of output) {
            chunks.push(Buffer.from(chunk));
        }
        return Buffer.concat(chunks).toString('utf8');
    }

    const event = (parts, extra = {}) => `data: ${JSON.stringify({ candidates: [{ index: 0, content: { role: 'model', parts } }], ...extra })}\r\n\r\n`;

    test.each([1, 7, 100000])('reconstructs the response and appends cost with %i byte chunks', async (size) => {
        const body = event([{ text: 'Hmm', thought: true }], { usageMetadata: { promptTokenCount: 5 } })
            + event([{ text: 'Hi 😀' }])
            + event([{ text: ' there' }, { functionCall: { name: 'x' } }], { usageMetadata: { promptTokenCount: 5, candidatesTokenCount: 2 } });
        const onComplete = jest.fn(() => 0.25);

        expect(await run(body, onComplete, size)).toBe(body + 'data: {"cost":0.25}\n\n');
        expect(onComplete).toHaveBeenCalledWith({
            candidates: [{
                index: 0,
                content: { role: 'model', parts: [{ text: 'Hmm', thought: true }, { text: 'Hi 😀 there' }, { functionCall: { name: 'x' } }] },
            }],
            usageMetadata: { promptTokenCount: 5, candidatesTokenCount: 2 },
        }, 0);
    });

    test('leaves the stream untouched when the cost is unknown', async () => {
        const body = event([{ text: 'Hi' }]);
        expect(await run(body, () => undefined)).toBe(body);
    });

    test('separates the cost from an unterminated event', async () => {
        const body = event([{ text: 'Hi' }]).trimEnd();
        expect(await run(body, () => 1)).toBe(body + '\n\ndata: {"cost":1}\n\n');
    });
});
