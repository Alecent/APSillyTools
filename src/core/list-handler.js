import { MacroInputError } from './errors.js';
import { readItems } from './items.js';
import { notifyMacroError } from './notify.js';

/** @typedef {(text: string, offset: number) => string} Resolve */

/**
 * Builds the handler of a macro that works on a list of items.
 *
 * Must be registered with `list: true` and `delayArgResolution: true`: items are given
 * unresolved, so the macros written inside an item only run if `run` resolves it, like in {{if}}.
 *
 * @param {(items: import('./items.js').Item[], resolve: Resolve, context: object) => string} run
 * @returns {(context: object) => string}
 */
export function createListHandler(run) {
    return (context) => {
        const resolve = (text, offset) => context.resolve(text, { offsetDelta: offset });

        try {
            return run(readItems(context.list, context.rawOriginal, resolve), resolve, context);
        } catch (error) {
            if (!(error instanceof MacroInputError)) {
                throw error;
            }
            // Empty result, so that the error never reaches the model
            notifyMacroError(context, error);
            return '';
        }
    };
}
