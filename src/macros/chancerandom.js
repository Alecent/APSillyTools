import { freshRoll } from '../core/rolls.js';
import { createWeightedHandler } from '../core/weighted-handler.js';

/** {{chancerandom::weight::object::...}}: weighted {{random}} */
export function chancerandom() {
    const { macros, t } = SillyTavern.getContext();
    return {
        name: 'chancerandom',
        options: {
            category: macros.category.RANDOM,
            list: true,
            delayArgResolution: true,
            description: t`Weighted {{random}}: draws an object according to its weight. Will be re-rolled every time macros are resolved. A final weight without object gives an empty result.`,
            returns: t`The drawn object, or nothing.`,
            displayOverride: '{{chancerandom::weight::object::...}}',
            exampleUsage: [
                '{{chancerandom::50::a sword::30::a bow::20::a dagger}}',
                '{{chancerandom:50,sword,30,bow,20}}',
            ],
            handler: createWeightedHandler(freshRoll),
        },
    };
}
