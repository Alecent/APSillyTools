const { seedrandom } = SillyTavern.libs;

/**
 * 32-bit string hash, identical to SillyTavern's getStringHash (not exposed to extensions).
 *
 * @param {string|undefined} text - Undefined when no chat is open.
 * @returns {number}
 */
function hashString(text) {
    if (typeof text !== 'string') {
        return 0;
    }

    let h1 = 0xdeadbeef;
    let h2 = 0x41c6ce57;
    for (let i = 0; i < text.length; i++) {
        const code = text.charCodeAt(i);
        h1 = Math.imul(h1 ^ code, 2654435761);
        h2 = Math.imul(h2 ^ code, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

/**
 * Same behaviour as {{pick}}: stable for a given chat, text and macro position,
 * and rerolled by /reroll-pick.
 *
 * @param {{ env: { contentHash: number }, globalOffset: number }} context
 * @returns {number}
 */
export function stableRoll({ env, globalOffset }) {
    const { chatMetadata, getCurrentChatId } = SillyTavern.getContext();

    // Stored by {{pick}} under the same key, so that renaming the chat changes nothing
    if (typeof chatMetadata.chat_id_hash !== 'number') {
        chatMetadata.chat_id_hash = hashString(chatMetadata.main_chat ?? getCurrentChatId());
    }

    const seed = [chatMetadata.chat_id_hash, env.contentHash, globalOffset, chatMetadata.pick_reroll_seed || null]
        .filter(part => part !== null)
        .join('-');
    return seedrandom(String(hashString(seed)))();
}

/**
 * Same behaviour as {{random}}: new roll every time.
 *
 * @returns {number}
 */
export function freshRoll() {
    return Math.random();
}
