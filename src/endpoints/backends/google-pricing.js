/**
 * Gemini API list prices (Standard paid tier), in USD per 1M tokens.
 * The API reports token usage but not cost, so update this table when prices change.
 * @see https://ai.google.dev/gemini-api/docs/pricing
 *
 * @typedef {object} GooglePrice
 * @property {number} input Input price
 * @property {number} output Output price, including thinking
 * @property {number} [cached] Cache read price, defaults to the input price
 * @property {number} [audioInput] Audio input price, defaults to the input price
 * @property {number} [audioCached] Audio cache read price
 * @property {number} [imageOutput] Image output price, defaults to the output price
 * @property {GooglePrice} [long] Prices for prompts longer than 200k tokens
 * @property {string} [from] Date when this entry takes effect
 * @property {string} [alias] Model this one is routed to and billed as
 */

const LONG_PROMPT_TOKENS = 200_000;
const DEC_2026 = '2026-12-01T00:00:00-08:00';
const JAN_2027 = '2027-01-01T00:00:00-08:00';

const GEMINI_4_INTRO = [
    { input: 2, output: 10, cached: 0.1 },
    { from: DEC_2026, input: 4, output: 20, cached: 0.2 },
];
const FLASH_INTRO = [
    { input: 0.75, output: 3.75, cached: 0.075 },
    { from: JAN_2027, input: 1.5, output: 7.5, cached: 0.15 },
];
const GEMINI_3_1_PRO = [
    { input: 2, output: 12, cached: 0.2, long: { input: 4, output: 18, cached: 0.4 } },
];

/**
 * Entries of each model are ordered by the date they take effect.
 * @type {Map<string, Partial<GooglePrice>[]>}
 */
const PRICES = new Map(Object.entries({
    'gemini-4-carbon': GEMINI_4_INTRO,
    'gemini-4-argon': GEMINI_4_INTRO,
    'gemini-4-neon': [{ input: 3, output: 15, cached: 0.15 }],
    'gemini-4-hydrogen': [{ input: 1.5, output: 7.5, cached: 0.075 }],
    'gemini-3.8-flash': FLASH_INTRO,
    'gemini-3.7-flash': [{ alias: 'gemini-3.8-flash' }],
    'gemini-3.6-flash': FLASH_INTRO,
    'gemini-3.5-flash': [{ alias: 'gemini-3.6-flash' }],
    'gemini-3.5-flash-lite': [{ input: 0.3, output: 2.5, cached: 0.03 }],
    'gemini-3.1-pro-preview': GEMINI_3_1_PRO,
    'gemini-3.1-pro-preview-customtools': GEMINI_3_1_PRO,
    'gemini-3.1-flash-lite': [{ input: 0.25, output: 1.5, cached: 0.025, audioInput: 0.5, audioCached: 0.05 }],
    'gemini-3.1-flash-image': [{ input: 0.5, output: 3, imageOutput: 60 }],
    'gemini-3.1-flash-lite-image': [{ input: 0.25, output: 1.5, imageOutput: 30 }],
    'gemini-3-pro-image': [{ input: 2, output: 12, imageOutput: 120 }],
    'gemini-3-flash-preview': [{ input: 0.5, output: 3, cached: 0.05, audioInput: 1, audioCached: 0.1 }],
    'gemini-2.5-pro': [
        { input: 1.25, output: 10, cached: 0.125, long: { input: 2.5, output: 15, cached: 0.25 } },
        { from: DEC_2026, alias: 'gemini-3.8-flash' },
    ],
    'gemini-2.5-flash': [
        { input: 0.3, output: 2.5, cached: 0.03, audioInput: 1, audioCached: 0.1 },
        { from: DEC_2026, alias: 'gemini-3.5-flash-lite' },
    ],
    'gemini-2.5-flash-lite': [{ input: 0.1, output: 0.4, cached: 0.01, audioInput: 0.3, audioCached: 0.03 }],
    'gemini-2.5-flash-image': [{ input: 0.3, output: 2.5, imageOutput: 30 }],
}));

/**
 * Finds the price of a model on a given date.
 * @param {string|undefined} model Model ID
 * @param {Date} date Request date
 * @returns {GooglePrice|null} Price, or null if the model is unknown
 */
function findPrice(model, date) {
    const id = String(model ?? '').replace(/^models\//, '');
    const entries = PRICES.get(id) ?? PRICES.get(id.replace(/-\d{3}$/, ''));
    const entry = entries?.findLast(x => !x.from || date >= new Date(x.from));
    if (!entry) {
        return null;
    }
    return entry.alias ? findPrice(entry.alias, date) : /** @type {GooglePrice} */ (entry);
}

/**
 * Sums the tokens of one modality.
 * @param {{modality?: string, tokenCount?: number}[]|undefined} details Token counts by modality
 * @param {string} modality Modality name
 * @returns {number} Token count
 */
function countModality(details, modality) {
    return Array.isArray(details)
        ? details.filter(x => x?.modality === modality).reduce((sum, x) => sum + (Number(x.tokenCount) || 0), 0)
        : 0;
}

/**
 * Estimates the list price cost of a Gemini API response.
 * Excludes Google Search fees and cache storage, and doesn't account for free tier usage.
 * @param {string} model Requested model ID
 * @param {any} data Response with usageMetadata
 * @param {Date} [date] Request date
 * @returns {number|undefined} Cost in USD, or undefined if it can't be determined
 */
export function calculateGoogleCost(model, data, date = new Date()) {
    const usage = data?.usageMetadata;
    // The response names the concrete model behind aliases like "gemini-flash-latest"
    const basePrice = findPrice(data?.modelVersion, date) ?? findPrice(model, date);
    const isStandardTier = !/flex|priority/i.test(usage?.serviceTier ?? '');
    if (!usage || !basePrice || !isStandardTier) {
        return undefined;
    }

    const promptTokens = usage.promptTokenCount ?? 0;
    const price = promptTokens > LONG_PROMPT_TOKENS && basePrice.long ? basePrice.long : basePrice;
    const audioInputPrice = price.audioInput ?? price.input;
    const cachedPrice = price.cached ?? price.input;
    const audioCachedPrice = price.audioCached ?? price.cached ?? audioInputPrice;
    const imageOutputPrice = price.imageOutput ?? price.output;

    // Cached tokens are a part of the prompt tokens
    const cachedTokens = usage.cachedContentTokenCount ?? 0;
    const audioCached = Math.min(countModality(usage.cacheTokensDetails, 'AUDIO'), cachedTokens);
    const uncachedTokens = Math.max(promptTokens - cachedTokens, 0);
    const audioTokens = countModality(usage.promptTokensDetails, 'AUDIO');
    const audioUncached = Math.min(Math.max(audioTokens - audioCached, 0), uncachedTokens);

    // Context retrieved by Google Search is not billed as input
    const isGrounded = Boolean(data?.candidates?.[0]?.groundingMetadata);
    const toolTokens = isGrounded ? 0 : usage.toolUsePromptTokenCount ?? 0;

    // Thoughts are not a part of the candidate tokens
    const candidateTokens = usage.candidatesTokenCount ?? 0;
    const imageTokens = Math.min(countModality(usage.candidatesTokensDetails, 'IMAGE'), candidateTokens);
    const textTokens = candidateTokens - imageTokens + (usage.thoughtsTokenCount ?? 0);

    const total = (uncachedTokens - audioUncached + toolTokens) * price.input
        + audioUncached * audioInputPrice
        + (cachedTokens - audioCached) * cachedPrice
        + audioCached * audioCachedPrice
        + textTokens * price.output
        + imageTokens * imageOutputPrice;

    return total / 1_000_000;
}
