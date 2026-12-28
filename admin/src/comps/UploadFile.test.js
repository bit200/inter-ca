import {fireEvent, render, screen, waitFor} from '@testing-library/react';
import UploadFile from './UploadFile';

jest.mock('./Suggest/Perc', () => () => null);
jest.mock('../libs/Input', () => () => null);
jest.mock('../libs/Textarea', () => () => null);
jest.mock('../libs/MyModal', () => ({children}) => <div>{children}</div>);

beforeEach(() => {
    global.env = {VIDEO_DOMAIN: 'https://portal.example/upload', VIDEO_STATIC_DOMAIN: 'https://legacy.example'};
    global.user = {get_id: () => 10, get_token: () => 'access-token', get_refresh_token: () => ''};
    global.http = {post: jest.fn(async () => ({_id: 1}))};
    global.$ = jest.fn(() => ({val: jest.fn()}));
    window.notify = {error: jest.fn()};
});

afterEach(() => {
    delete global.fetch;
});

test('загружает файл с токеном и даёт ссылку на новый загрузчик', async () => {
    global.fetch = jest.fn(async () => ({ok: true, status: 200}));
    const {container} = render(<UploadFile/>);
    const file = new File(['image'], 'photo.jpg', {type: 'image/jpeg'});

    fireEvent.change(container.querySelector('input[type="file"]'), {target: {files: [file]}});

    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(1));
    const [url, options] = global.fetch.mock.calls[0];
    expect(url).toBe('https://portal.example/upload/file-upload');
    expect(options.headers.authorization).toBe('access-token');
    expect(global.http.post).toHaveBeenCalledWith('/my-upload-video', expect.objectContaining({
        info: expect.objectContaining({platformUpload: true}),
    }));
    expect(screen.getByRole('link').href).toMatch(/^https:\/\/portal\.example\/upload\/file\/10\//);
});

test('ошибка HTTP не показывается как успешная загрузка', async () => {
    global.fetch = jest.fn(async () => ({ok: false, status: 403}));
    const {container} = render(<UploadFile/>);
    const file = new File(['image'], 'photo.jpg', {type: 'image/jpeg'});

    fireEvent.change(container.querySelector('input[type="file"]'), {target: {files: [file]}});

    await waitFor(() => expect(window.notify.error).toHaveBeenCalled());
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByText('Не удалось загрузить файл (HTTP 403)')).toBeInTheDocument();
});
