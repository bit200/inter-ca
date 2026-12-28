import {createAudioHash} from './audioHash';
import {webcrypto} from 'crypto';

test('новая надиктовка получает случайный ключ отдельного формата', () => {
    Object.defineProperty(window, 'crypto', {value: webcrypto, configurable: true});
    const first = createAudioHash();
    const second = createAudioHash();

    expect(first).toMatch(/^a1_[0-9a-f]{32}$/);
    expect(second).toMatch(/^a1_[0-9a-f]{32}$/);
    expect(first).not.toBe(second);
});
