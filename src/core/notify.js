const TITLE = 'APSillyTools';
const REPEAT_DELAY = 30_000;
const MAX_LENGTH = 120;

/** @type {Map<string, number>} Last time each error was shown. */
const lastShown = new Map();

/**
 * @param {string} text
 * @returns {string}
 */
function shorten(text) {
    return text.length > MAX_LENGTH ? `${text.slice(0, MAX_LENGTH)}…` : text;
}

/**
 * @param {import('./errors.js').MacroInputError} error
 * @returns {string}
 */
function describe({ code, details: { position, value } }) {
    const { t } = SillyTavern.getContext();
    switch (code) {
        case 'empty':
            return t`The list is empty.`;
        case 'notAWeight':
            return value === ''
                ? t`Item ${position} should be a weight, but it is empty.`
                : t`Item ${position} should be a weight, but it is "${value}".`;
        case 'negative':
            return t`Item ${position} is a negative weight: ${value}.`;
        case 'zeroTotal':
            return t`All weights are 0, nothing can be drawn.`;
        case 'noCase':
            return t`At least one value and its object are needed after the reference.`;
        case 'notANumber':
            return t`The comparison "${value}" needs a number.`;
        default:
            return code;
    }
}

/**
 * Shows a macro writing error. SillyTavern evaluates the same text several times
 * per generation, so an identical error is not repeated within 30 seconds.
 *
 * @param {{ rawOriginal: string, warn: (message: string) => void }} context
 * @param {import('./errors.js').MacroInputError} error
 */
export function notifyMacroError({ rawOriginal, warn }, error) {
    const message = describe(error);
    warn(message);

    const key = `${message}\n${rawOriginal}`;
    const now = Date.now();
    if (now - (lastShown.get(key) ?? -Infinity) < REPEAT_DELAY) {
        return;
    }
    lastShown.set(key, now);
    toastr.error(`${message}\n${shorten(rawOriginal)}`, TITLE, { escapeHtml: true, timeOut: 10_000 });
}

/**
 * Macros cannot work with the old engine: tell the user how to enable the new one.
 */
export function notifyEngineDisabled() {
    const { t } = SillyTavern.getContext();
    toastr.warning(
        t`The new macro engine is disabled. Enable "Experimental Macro Engine" in User Settings to use the macros.`,
        TITLE,
        { escapeHtml: true, timeOut: 15_000 },
    );
}
