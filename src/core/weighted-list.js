import { MacroInputError } from './errors.js';
import { resolveItem } from './items.js';

/** @typedef {import('./items.js').Item} Item */
/** @typedef {{ weight: number, item: Item|null }} Entry `item` is null for a final weight without object. */

/**
 * Reads a weight: 50, 12.5, 12,5, 50%
 *
 * @param {string} value
 * @param {number} position - 1-based position in the list.
 * @returns {number}
 */
function parseWeight(value, position) {
    const text = value.trim();
    const match = text.match(/^([+-]?)(\d+(?:[.,]\d*)?|[.,]\d+)\s*%?$/);
    if (!match) {
        throw new MacroInputError('notAWeight', { position, value: text });
    }
    const weight = Number(match[2].replace(',', '.'));
    if (match[1] === '-' && weight > 0) {
        throw new MacroInputError('negative', { position, value: text });
    }
    return weight;
}

/**
 * Groups items in (weight, object) pairs. Only weights are resolved here.
 *
 * @param {Item[]} items
 * @param {(text: string, offset: number) => string} resolve
 * @returns {Entry[]}
 */
export function readEntries(items, resolve) {
    // Ignore a trailing separator: "50,sword,"
    if (items.length % 2 === 1 && items.at(-1).text === '') {
        items = items.slice(0, -1);
    }
    if (items.length === 0) {
        throw new MacroInputError('empty');
    }

    const entries = [];
    for (let i = 0; i < items.length; i += 2) {
        entries.push({
            weight: parseWeight(resolveItem(items[i], resolve), i + 1),
            item: items[i + 1] ?? null,
        });
    }
    return entries;
}

/**
 * Draws one entry. Weights are relative to their total, whatever it is.
 *
 * @param {Entry[]} entries
 * @param {number} roll - Number in [0, 1).
 * @returns {Entry}
 */
export function drawEntry(entries, roll) {
    const candidates = entries.filter(entry => entry.weight > 0);
    const total = candidates.reduce((sum, entry) => sum + entry.weight, 0);
    if (total <= 0) {
        throw new MacroInputError('zeroTotal');
    }

    let remaining = roll * total;
    for (const entry of candidates) {
        remaining -= entry.weight;
        if (remaining < 0) {
            return entry;
        }
    }
    // Only reachable through floating point rounding
    return candidates.at(-1);
}
