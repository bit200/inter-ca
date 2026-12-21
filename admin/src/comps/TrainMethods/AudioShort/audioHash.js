export function createAudioHash() {
    const bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    return `a1_${Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')}`;
}
