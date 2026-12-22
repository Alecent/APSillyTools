import { MacroInputError } from './errors.js';
import { resolveItem } from './items.js';

/** @typedef {import('./items.js').Item} Item */

const COMPARISONS = {
    '>=': (a, b) => a >= b,
    '<=': (a, b) => a <= b,
    '>': (a, b) => a > b,
    '<': (a, b) => a < b,
};

/**
 * @param {string} text
 * @returns {number|null} Null if the text is not a number.
 */
function toNumber(text) {
    return /^[+-]?(\d+([.,]\d*)?|[.,]\d+)$/.test(text) ? Number(text.replace(',', '.')) : null;
}

/**
 * Texts are compared without case, numbers by value (5 = 5.0).
 *
 * @param {string} a
 * @param {string} b
 * @returns {boolean}
 */
function isSame(a, b) {
    if (a.normalize().toLowerCase() === b.normalize().toLowerCase()) {
        return true;
    }
    const number = toNumber(a);
    return number !== null && number === toNumber(b);
}

/**
 * @param {string} reference
 * @param {string} choice - A text, a number, or a comparison like ">=20".
 * @returns {boolean}
 */
function matchesChoice(reference, choice) {
    const comparison = choice.match(/^(>=|<=|>|<)\s*(.*)$/s);
    if (!comparison) {
        return isSame(reference, choice);
    }
    const [, operator, operand] = comparison;
    const limit = toNumber(operand);
    if (limit === null) {
        throw new MacroInputError('notANumber', { value: choice });
    }
    const number = toNumber(reference);
    return number !== null && COMPARISONS[operator](number, limit);
}

/**
 * @param {string} reference
 * @param {string} value - One choice, or several separated by `|`.
 * @returns {boolean}
 */
function matchesValue(reference, value) {
    return isSame(reference, value)
        || value.split('|').some(choice => matchesChoice(reference, choice.trim()));
}

/**
 * Finds the object to return: reference, value, object, value, object, ..., [default]
 * Values are resolved one by one and stop at the first match.
 *
 * @param {Item[]} items
 * @param {import('./list-handler.js').Resolve} resolve
 * @returns {Item|null} Null if nothing matches and there is no default.
 */
export function selectItem(items, resolve) {
    if (items.length < 3) {
        throw new MacroInputError('noCase');
    }

    const [referenceItem, ...cases] = items;
    const reference = resolveItem(referenceItem, resolve).trim();
    const fallback = cases.length % 2 === 1 ? cases.pop() : null;

    for (let i = 0; i < cases.length; i += 2) {
        if (matchesValue(reference, resolveItem(cases[i], resolve).trim())) {
            return cases[i + 1];
        }
    }
    return fallback;
}
