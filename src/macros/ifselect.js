import { resolveItem } from '../core/items.js';
import { createListHandler } from '../core/list-handler.js';
import { selectItem } from '../core/select.js';

/** {{ifselect::reference::value::object::...::default}}: select / case, replaces nested {{if}} */
export function ifselect() {
    const { macros, t } = SillyTavern.getContext();
    return {
        name: 'ifselect',
        options: {
            category: macros.category.UTILITY,
            list: true,
            delayArgResolution: true,
            description: t`Compares a reference to each value in order, and returns the object of the first match. Values can be texts, numbers, comparisons (>=20) or several choices (1|2|3). A last item alone is the default result. Only the macros of the chosen object are run.`,
            returns: t`The object of the first matching value, the default, or nothing.`,
            displayOverride: '{{ifselect::reference::value::object::...::default}}',
            exampleUsage: [
                '{{ifselect::{{.color}}::1::white::2|3::black::unknown}}',
                '{{ifselect::{{.power}}::>=20::strong::>=10::average::weak}}',
                '{{ifselect:{{.color}},1,white,2,black,unknown}}',
            ],
            handler: createListHandler((items, resolve) => {
                const item = selectItem(items, resolve);
                // Trimmed so that a branch made only of {{setvar}} lines leaves nothing behind
                return item ? resolveItem(item, resolve).trim() : '';
            }),
        },
    };
}
