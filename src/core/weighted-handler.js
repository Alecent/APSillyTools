import { resolveItem } from './items.js';
import { createListHandler } from './list-handler.js';
import { drawEntry, readEntries } from './weighted-list.js';

/**
 * Builds the handler shared by all weighted macros. They only differ by how the dice is rolled.
 *
 * @param {(context: object) => number} roll - Returns a number in [0, 1).
 */
export function createWeightedHandler(roll) {
    return createListHandler((items, resolve, context) => {
        const { item } = drawEntry(readEntries(items, resolve), roll(context));
        return item ? resolveItem(item, resolve) : '';
    });
}
