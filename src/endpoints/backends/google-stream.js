import { Transform } from 'node:stream';

/**
 * Incrementally reconstructs a Gemini response from SSE events.
 */
class GoogleStreamCollector {
    #decoder = new TextDecoder('utf-8');
    #buffer = '';
    /** @type {any} */
    #response = null;
    #candidates = new Map();
    parseErrors = 0;

    /**
     * Consumes a chunk of the stream.
     * @param {Uint8Array} chunk Stream data
     */
    push(chunk) {
        this.#buffer += this.#decoder.decode(chunk, { stream: true });
        const lines = this.#buffer.split(/\r?\n/);
        this.#buffer = lines.pop() ?? '';
        lines.forEach(line => this.#processLine(line));
    }

    /**
     * Completes the reconstruction.
     * @returns {any} Response, or null if there were no valid events
     */
    finish() {
        this.#processLine(this.#buffer + this.#decoder.decode());
        this.#buffer = '';

        if (!this.#response) {
            return null;
        }

        const candidates = [...this.#candidates.values()];
        return candidates.length ? { candidates, ...this.#response } : this.#response;
    }

    /**
     * @param {string} line SSE line. Gemini sends every event as a single data line.
     */
    #processLine(line) {
        if (!line.startsWith('data:')) {
            return;
        }

        try {
            this.#merge(JSON.parse(line.slice('data:'.length)));
        } catch {
            this.parseErrors++;
        }
    }

    /**
     * @param {any} event Parsed event
     */
    #merge(event) {
        // Usage is cumulative, so the latest value wins
        const { candidates, ...rest } = event;
        this.#response = { ...this.#response, ...rest };

        for (const candidate of Array.isArray(candidates) ? candidates : []) {
            const { content, ...fields } = candidate;
            const index = candidate.index ?? 0;
            const target = this.#candidates.get(index) ?? {};
            this.#candidates.set(index, target);
            Object.assign(target, fields);

            if (!content) {
                continue;
            }

            const { parts, ...contentFields } = content;
            target.content = { parts: [], ...target.content, ...contentFields };

            for (const part of Array.isArray(parts) ? parts : []) {
                const last = target.content.parts.at(-1);
                const isText = x => typeof x?.text === 'string';
                if (isText(last) && isText(part) && Boolean(last.thought) === Boolean(part.thought)) {
                    Object.assign(last, part, { text: last.text + part.text });
                } else {
                    target.content.parts.push({ ...part });
                }
            }
        }
    }
}

/**
 * Creates a pass-through stream which reconstructs the response once it ends,
 * and appends a cost event if the cost is known. The callback is not called for aborted streams.
 * @param {(response: any, parseErrors: number) => number|undefined} onComplete Receives the response, returns its cost
 * @returns {Transform} Transform stream
 */
export function createGoogleStreamTransform(onComplete) {
    const collector = new GoogleStreamCollector();
    let tail = '';

    // Neither logging nor cost reporting should ever break the forwarded stream
    const safely = (action) => {
        try {
            return action();
        } catch (error) {
            console.warn('Failed to process Google streaming response:', error);
            return undefined;
        }
    };

    return new Transform({
        transform(chunk, _encoding, callback) {
            safely(() => collector.push(chunk));
            tail = (tail + chunk.subarray(-4).toString('latin1')).slice(-4);
            callback(null, chunk);
        },
        flush(callback) {
            const cost = safely(() => onComplete(collector.finish(), collector.parseErrors));
            if (typeof cost === 'number') {
                const separator = !tail || /(\n\n|\r\n\r\n)$/.test(tail) ? '' : '\n\n';
                this.push(`${separator}data: ${JSON.stringify({ cost })}\n\n`);
            }
            callback();
        },
    });
}
