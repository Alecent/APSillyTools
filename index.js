/**
 * APSillyTools - extra macros for SillyTavern
 * Author: Alexandre Peyraud
 *
 * To add a macro: create a file in src/macros/ and add it to the list below.
 */
import { notifyEngineDisabled } from './src/core/notify.js';
import { chancepick } from './src/macros/chancepick.js';
import { chancerandom } from './src/macros/chancerandom.js';
import { ifselect } from './src/macros/ifselect.js';

const MACROS = [
    chancepick,
    chancerandom,
    ifselect,
];

const { macros, powerUserSettings } = SillyTavern.getContext();

for (const createMacro of MACROS) {
    const { name, options } = createMacro();
    macros.register(name, options);
}

if (!powerUserSettings.experimental_macro_engine) {
    notifyEngineDisabled();
}

console.log(`[APSillyTools] ${MACROS.length} macros registered.`);
