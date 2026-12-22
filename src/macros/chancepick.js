import { stableRoll } from '../core/rolls.js';
import { createWeightedHandler } from '../core/weighted-handler.js';

/** {{chancepick::weight::object::...}}: weighted {{pick}} */
export function chancepick() {
    const { macros, t } = SillyTavern.getContext();
    return {
        name: 'chancepick',
        options: {
            category: macros.category.RANDOM,
            list: true,
            delayArgResolution: true,
            description: t`Weighted {{pick}}: draws an object according to its weight, and keeps the choice stable for a given chat and macro position. Can be rerolled via /reroll-pick. A final weight without object gives an empty result.`,
            returns: t`The drawn object, or nothing.`,
            displayOverride: '{{chancepick::weight::object::...}}',
            exampleUsage: [
                '{{chancepick::50::a sword::30::a bow::20::a dagger}}',
                '{{chancepick:50,sword,30,bow,20}}',
            ],
            handler: createWeightedHandler(stableRoll),
        },
    };
}
