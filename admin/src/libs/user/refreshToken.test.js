jest.mock('../http/http', () => ({__esModule: true, default: {post: jest.fn()}}));
jest.mock('../websocket/websocket', () => ({}));
jest.mock('../Notify/Notify', () => ({error: jest.fn()}));

describe('обновление токена', () => {
    let user;
    let http;

    beforeEach(() => {
        jest.resetModules();
        jest.useFakeTimers();
        localStorage.clear();
        window.env = {};
        window._ = {each: (items, callback) => items.forEach(callback)};
        http = require('../http/http').default;
        user = require('./user').default;
        localStorage.setItem('refresh_token', 'refresh');
    });

    afterEach(() => {
        jest.clearAllTimers();
        jest.useRealTimers();
    });

    test('параллельные запросы ожидают одно обновление и получают новый токен', async () => {
        let resolveRefresh;
        http.post.mockReturnValue(new Promise(resolve => {
            resolveRefresh = resolve;
        }));
        const first = jest.fn();
        const second = jest.fn();
        user.on_refresh_token(first, jest.fn());
        user.on_refresh_token(second, jest.fn());

        expect(http.post).toHaveBeenCalledTimes(1);
        expect(http.post).toHaveBeenCalledWith('/auth/refresh', {refresh_token: 'refresh'}, {no_refresh: true, wo_notify: true});
        resolveRefresh({token: 'new-access', refresh_token: 'new-refresh', user: {_id: 1}});
        await Promise.resolve();

        expect(first).toHaveBeenCalledTimes(1);
        expect(second).toHaveBeenCalledTimes(1);
        expect(user.get_token()).toBe('new-access');
    });

    test('ошибка обновления передаётся всем ожидающим запросам', async () => {
        const error = new Error('network');
        http.post.mockRejectedValue(error);
        const first = jest.fn();
        const second = jest.fn();
        user.on_refresh_token(jest.fn(), first);
        user.on_refresh_token(jest.fn(), second);
        await Promise.resolve();
        await Promise.resolve();

        expect(first).toHaveBeenCalledWith(error);
        expect(second).toHaveBeenCalledWith(error);
        expect(user.is_refresh_process).toBe(false);
    });

    test('отсутствующий refresh-токен завершает ожидающий запрос', () => {
        localStorage.removeItem('refresh_token');
        user.logout = jest.fn();
        const fail = jest.fn();
        user.on_refresh_token(jest.fn(), fail);

        expect(fail).toHaveBeenCalledWith(expect.any(Error));
        expect(user.logout).toHaveBeenCalledTimes(1);
        expect(http.post).not.toHaveBeenCalled();
    });
});
