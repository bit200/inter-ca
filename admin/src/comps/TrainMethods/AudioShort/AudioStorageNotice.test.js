import {render, screen} from '@testing-library/react';
import AudioStorageNotice from './AudioStorageNotice';
import AudioStorageError from './AudioStorageError';

test('показывает лимит и предупреждение при приближении к нему', () => {
    const {rerender} = render(<AudioStorageNotice status={{type: 'ready', limitBytes: 20 * 1024 * 1024}}/>);
    expect(screen.getByRole('status')).toHaveTextContent('Лимит записи: 20 МБ');
    rerender(<AudioStorageNotice status={{type: 'warning', limitBytes: 20 * 1024 * 1024}}/>);
    expect(screen.getByRole('status')).toHaveTextContent('приближается к лимиту');
});

test('при ошибке предлагает скачать локальную запись', () => {
    render(<AudioStorageError error={{url: 'blob:recording', code: 'AUDIO_BACKUP_SPACE'}}/>);
    expect(screen.getByRole('alert')).toHaveTextContent('недостаточно места');
    expect(screen.getByRole('link')).toHaveAttribute('href', 'blob:recording');
});
