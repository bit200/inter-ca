import {startQuestionReadTracking} from './questionReadTracking';

test('ожидает сохранения начала чтения перед остановкой', async () => {
    let resolveStart;
    const http = {get: jest.fn()
        .mockReturnValueOnce(new Promise(resolve => {
            resolveStart = resolve;
        }))
        .mockResolvedValueOnce({})};
    const stop = startQuestionReadTracking(http, 1160, 'text');

    stop();
    expect(http.get).toHaveBeenCalledTimes(1);
    resolveStart({});
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();

    expect(http.get).toHaveBeenCalledTimes(2);
    const start = http.get.mock.calls[0];
    const end = http.get.mock.calls[1];
    expect(start[0]).toBe('/question-history');
    expect(end[0]).toBe('/question-history-stop');
    expect(end[1]).toMatchObject({hash: start[1].hash, question: 1160, status: 'stop'});
    expect(start[2]).toEqual({wo_notify: true});
    expect(end[2]).toEqual({wo_notify: true});
});

test('не отправляет остановку, если начало чтения не сохранилось', async () => {
    let rejectStart;
    const http = {get: jest.fn(() => new Promise((resolve, reject) => {
        rejectStart = reject;
    }))};
    const stop = startQuestionReadTracking(http, 1160, 'text');

    stop();
    rejectStart(new Error('network'));
    await Promise.resolve();
    await Promise.resolve();

    expect(http.get).toHaveBeenCalledTimes(1);
});

test('не делает запросы без вопроса', () => {
    const http = {get: jest.fn()};
    startQuestionReadTracking(http, null)();
    expect(http.get).not.toHaveBeenCalled();
});
