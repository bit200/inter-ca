import user from '../user/user';
import notify from '../Notify/Notify';

jest.mock('../user/user', () => ({
    get_token: jest.fn(() => 'token'),
    on_refresh_token: jest.fn(),
    logout: jest.fn(),
}));
jest.mock('../Notify/Notify', () => ({error: jest.fn(), success: jest.fn()}));

let requests;
let http;

class FakeRequest {
    constructor() {
        this.handlers = {};
        requests.push(this);
    }

    open(method, url) {
        this.method = method;
        this.url = url;
    }

    setRequestHeader() {}

    addEventListener(event, callback) {
        this.handlers[event] = callback;
    }

    send() {}

    respond(status, body) {
        this.readyState = 4;
        this.status = status;
        this.responseText = typeof body === 'string' ? body : JSON.stringify(body);
        this.handlers.load();
    }
}

beforeEach(() => {
    requests = [];
    window.env = {domain: ''};
    global.XMLHttpRequest = FakeRequest;
    http = require('./http').default;
    user.get_token.mockReturnValue('token');
});

test('после обновления токена повторяет запрос без уведомления', async () => {
    user.on_refresh_token.mockImplementation(success => success());
    const result = http.get('/material');
    requests[0].respond(403, 'Not authorized');
    requests[1].respond(200, {ok: true});

    await expect(result).resolves.toEqual({ok: true});
    expect(user.on_refresh_token).toHaveBeenCalledTimes(1);
    expect(notify.error).not.toHaveBeenCalled();
});

test('повторный 403 завершает запрос и не запускает бесконечное обновление', async () => {
    user.on_refresh_token.mockImplementation(success => success());
    const result = http.get('/material');
    requests[0].respond(403, 'Not authorized');
    requests[1].respond(403, 'Not authorized');

    await expect(result).rejects.toBe('Not authorized');
    expect(requests).toHaveLength(2);
    expect(user.on_refresh_token).toHaveBeenCalledTimes(1);
    expect(notify.error).toHaveBeenCalledTimes(1);
});

test('явный отказ в доступе не обновляет токен', async () => {
    const result = http.get('/material');
    requests[0].respond(403, {error: 'question is not in your courses'});

    await expect(result).rejects.toEqual({error: 'question is not in your courses'});
    expect(user.on_refresh_token).not.toHaveBeenCalled();
});

test('запоздавший 403 повторяет запрос с уже обновлённым токеном', async () => {
    const result = http.get('/material');
    user.get_token.mockReturnValue('new-token');
    requests[0].respond(403, 'Not authorized');
    requests[1].respond(200, {ok: true});

    await expect(result).resolves.toEqual({ok: true});
    expect(user.on_refresh_token).not.toHaveBeenCalled();
});

test('ошибка обновления завершает ожидающий запрос', async () => {
    const error = new Error('refresh failed');
    user.on_refresh_token.mockImplementation((success, fail) => fail(error));
    const result = http.get('/material');
    requests[0].respond(403, 'Not authorized');

    await expect(result).rejects.toBe(error);
    expect(requests).toHaveLength(1);
});

test('фоновый запрос не показывает уведомление после отказа и сетевой ошибки', async () => {
    const denied = http.get('/background', {}, {wo_notify: true});
    requests[0].respond(403, {error: 'forbidden'});
    await expect(denied).rejects.toEqual({error: 'forbidden'});

    const failed = http.get('/background', {}, {wo_notify: true});
    requests[1].handlers.error();
    await expect(failed).rejects.toEqual({message: expect.any(String)});
    expect(notify.error).not.toHaveBeenCalled();
});

test('фоновый запрос не показывает уведомление при повторном 403', async () => {
    user.on_refresh_token.mockImplementation(success => success());
    const result = http.get('/background', {}, {wo_notify: true});
    requests[0].respond(403, 'Not authorized');
    requests[1].respond(403, 'Not authorized');

    await expect(result).rejects.toBe('Not authorized');
    expect(notify.error).not.toHaveBeenCalled();
});

test('ошибка 401 завершает запрос после выхода', async () => {
    const result = http.post('/auth/refresh', {}, {no_refresh: true, wo_notify: true});
    requests[0].respond(401, 'Unauthorized');

    await expect(result).rejects.toBe('Unauthorized');
    expect(user.logout).toHaveBeenCalledTimes(1);
});
