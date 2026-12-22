/**
 * Splits the arguments of a macro into items, with the same loose syntax as {{pick}}:
 * {{macro::a::b}}, {{macro:a::b}}, {{macro:a,b}}, {{macro a,b}}
 *
 * Nothing here depends on SillyTavern, nested macros are resolved through the
 * `resolve(text, offset)` function given by the caller.
 */

/**
 * @typedef {Object} Item
 * @property {string} text - Trimmed text of the item.
 * @property {number} offset - Position of the item in the original macro text.
 * @property {boolean} resolved - True if nested macros were already resolved.
 */

/**
 * Splits a text on a separator, ignoring separators inside nested {{macros}}.
 * `\,` can be used for a literal comma when splitting on commas.
 *
 * @param {string} text
 * @param {'::'|','} separator
 * @param {number} baseOffset
 * @param {boolean} resolved
 * @returns {Item[]}
 */
function splitTopLevel(text, separator, baseOffset, resolved) {
    const parts = [];
    let depth = 0;
    let start = 0;
    let i = 0;

    while (i < text.length) {
        if (text.startsWith('{{', i)) {
            depth++;
            i += 2;
        } else if (depth > 0 && text.startsWith('}}', i)) {
            depth--;
            i += 2;
        } else if (depth === 0 && separator === ',' && text.startsWith('\\,', i)) {
            i += 2;
        } else if (depth === 0 && text.startsWith(separator, i)) {
            parts.push([start, i]);
            i += separator.length;
            start = i;
        } else {
            i++;
        }
    }
    parts.push([start, text.length]);

    return parts.map(([from, to]) => {
        const part = text.slice(from, to);
        const trimmed = part.trim();
        return {
            text: separator === ',' ? trimmed.replace(/\\,/g, ',') : trimmed,
            offset: baseOffset + from + (part.length - part.trimStart().length),
            resolved,
        };
    });
}

/**
 * Splits a single argument, the same way {{pick}} does: `::` wins over commas.
 *
 * @param {string} text
 * @param {number} offset
 * @param {boolean} resolved
 * @returns {Item[]}
 */
function splitSingleArgument(text, offset, resolved) {
    const items = splitTopLevel(text, '::', offset, resolved);
    return items.length > 1 ? items : splitTopLevel(text, ',', offset, resolved);
}

/**
 * Turns the raw macro arguments into a flat list of items.
 *
 * @param {string[]} rawArgs - Unresolved arguments, already split on `::` by the macro engine.
 * @param {string} original - Full original macro text, used to locate each argument.
 * @param {(text: string, offset: number) => string} resolve
 * @returns {Item[]}
 */
export function readItems(rawArgs, original, resolve) {
    let cursor = 0;
    let items = rawArgs.map(arg => {
        const found = original.indexOf(arg, cursor);
        const offset = found === -1 ? cursor : found;
        cursor = offset + arg.length;
        return { text: arg.trim(), offset, resolved: false };
    });

    if (items.length === 1) {
        const [{ text, offset }] = items;
        items = splitSingleArgument(text, offset, false);

        // The whole list may come from another macro, like {{chancepick::{{getvar::loot}}}}
        if (items.length === 1 && text.includes('{{')) {
            items = splitSingleArgument(resolve(text, offset), offset, true);
        }
    }

    return items;
}

/**
 * @param {Item} item
 * @param {(text: string, offset: number) => string} resolve
 * @returns {string}
 */
export function resolveItem(item, resolve) {
    return item.resolved ? item.text : resolve(item.text, item.offset);
}
