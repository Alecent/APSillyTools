/**
 * Error in the way a macro was written. `code` selects the message shown to the user, see notify.js.
 */
export class MacroInputError extends Error {
    /**
     * @param {'empty'|'notAWeight'|'negative'|'zeroTotal'|'noCase'|'notANumber'} code
     * @param {{ position?: number, value?: string }} [details]
     */
    constructor(code, details = {}) {
        super(code);
        this.name = 'MacroInputError';
        this.code = code;
        this.details = details;
    }
}
