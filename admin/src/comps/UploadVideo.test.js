import {fireEvent, render, screen, waitFor} from '@testing-library/react';
import UploadVideo from './UploadVideo';
import {buildS3UploadInfo, checkVideoUpload, startVideoProcess, waitVideoProcess} from './videoProcessUpload';

jest.mock('./Suggest/Perc', () => () => null);
jest.mock('../libs/Input', () => () => null);
jest.mock('../libs/Textarea', () => () => null);
jest.mock('../libs/MyModal', () => ({children}) => <div>{children}</div>);
jest.mock('./videoProcessUpload', () => ({
    checkVideoUpload: jest.fn(),
    startVideoProcess: jest.fn(),
    waitVideoProcess: jest.fn(),
    buildS3UploadInfo: jest.fn(({job}) => ({key: job.key})),
    uploadErrorMessage: error => error.message,
}));

beforeEach(() => {
    global.env = {VIDEO_DOMAIN: 'https://portal.example/upload', VIDEO_STATIC_DOMAIN: 'https://legacy.example'};
    global.user = {get_id: () => 10, get_token: () => 'access-token', get_refresh_token: () => ''};
    global.http = {post: jest.fn(async () => ({_id: 1})), put: jest.fn(async () => ({}))};
    global.$ = jest.fn(() => ({val: jest.fn()}));
    global.t = key => key;
    window.notify = {error: jest.fn()};
    URL.createObjectURL = jest.fn(() => 'blob:video');
    URL.revokeObjectURL = jest.fn();
    checkVideoUpload.mockResolvedValue({storage: 'primary', maxBytes: 1000000});
    startVideoProcess.mockResolvedValue({id: 'job-1'});
    waitVideoProcess.mockResolvedValue({key: '10/answer.webm', url: 'https://storage.example/answer.webm'});
    buildS3UploadInfo.mockImplementation(({job}) => ({key: job.key}));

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
    jest.clearAllMocks();
});

test('загружает видео с токеном и показывает полученную ссылку', async () => {
    const {container} = render(<UploadVideo/>);
    const file = new File(['video'], 'answer.webm', {type: 'video/webm'});

    fireEvent.change(container.querySelector('input[type="file"]'), {target: {files: [file]}});

    await waitFor(() => expect(startVideoProcess).toHaveBeenCalled());
    expect(checkVideoUpload).toHaveBeenCalledWith(expect.objectContaining({domain: 'https://portal.example/upload', token: 'access-token'}));
    expect(startVideoProcess).toHaveBeenCalledWith(expect.objectContaining({domain: 'https://portal.example/upload', token: 'access-token'}));
    expect(await screen.findByRole('link')).toHaveAttribute('href', 'https://storage.example/answer.webm');
});

test('ошибка сервера не показывается как успешная загрузка видео', async () => {
    checkVideoUpload.mockRejectedValue(new Error('Ошибка авторизации'));
    const {container} = render(<UploadVideo/>);
    const file = new File(['video'], 'answer.webm', {type: 'video/webm'});

    fireEvent.change(container.querySelector('input[type="file"]'), {target: {files: [file]}});

    await waitFor(() => expect(window.notify.error).toHaveBeenCalled());
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByText('Ошибка авторизации')).toBeInTheDocument();
    expect(startVideoProcess).not.toHaveBeenCalled();
});
