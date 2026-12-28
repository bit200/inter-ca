import {fireEvent, render, screen, waitFor} from '@testing-library/react';
import UploadVideo from './UploadVideo';

jest.mock('./Suggest/Perc', () => () => null);
jest.mock('../libs/Input', () => () => null);
jest.mock('../libs/Textarea', () => () => null);
jest.mock('../libs/MyModal', () => ({children}) => <div>{children}</div>);

beforeEach(() => {
    global.env = {VIDEO_DOMAIN: 'https://portal.example/upload', VIDEO_STATIC_DOMAIN: 'https://legacy.example'};
    global.user = {get_id: () => 10, get_token: () => 'access-token', get_refresh_token: () => ''};
    global.http = {post: jest.fn(async () => ({_id: 1}))};
    global.$ = jest.fn(() => ({val: jest.fn()}));
    global.t = key => key;
    window.notify = {error: jest.fn()};
    URL.createObjectURL = jest.fn(() => 'blob:video');
    URL.revokeObjectURL = jest.fn();

    const createElement = document.createElement.bind(document);
    jest.spyOn(document, 'createElement').mockImplementation((tag, ...args) => {
        const element = createElement(tag, ...args);
        if (tag === 'video') {
            Object.defineProperty(element, 'duration', {value: 120});
            Object.defineProperty(element, 'src', {
                set() {
                    Promise.resolve().then(() => element.onloadedmetadata());
                },
            });
        }
        return element;
    });
});

afterEach(() => {
    jest.restoreAllMocks();
    delete global.fetch;
});

test('загружает видео с токеном и даёт ссылку на новый загрузчик', async () => {
    global.fetch = jest.fn(async () => ({ok: true, status: 200}));
    const {container} = render(<UploadVideo/>);
    const file = new File(['video'], 'answer.webm', {type: 'video/webm'});

    fireEvent.change(container.querySelector('input[type="file"]'), {target: {files: [file]}});

    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(1));
    const [url, options] = global.fetch.mock.calls[0];
    expect(url).toBe('https://portal.example/upload/video-upload');
    expect(options.headers.authorization).toBe('access-token');
    expect(global.http.post).toHaveBeenCalledWith('/my-upload-video', expect.objectContaining({
        info: expect.objectContaining({platformUpload: true}),
    }));
    expect(screen.getByRole('link').href).toMatch(/^https:\/\/portal\.example\/upload\/video\/10\//);
});

test('ошибка HTTP не показывается как успешная загрузка видео', async () => {
    global.fetch = jest.fn(async () => ({ok: false, status: 403}));
    const {container} = render(<UploadVideo/>);
    const file = new File(['video'], 'answer.webm', {type: 'video/webm'});

    fireEvent.change(container.querySelector('input[type="file"]'), {target: {files: [file]}});

    await waitFor(() => expect(window.notify.error).toHaveBeenCalled());
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByText('Не удалось загрузить видео (HTTP 403)')).toBeInTheDocument();
});
