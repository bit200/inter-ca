import React from 'react';
import Button from '../../../libs/Button';

export default function AudioStorageError({error, onNext}) {
    if (!error || !error.url) {
        return null;
    }
    let message = 'Не удалось сохранить запись.';
    if (error.code === 'AUDIO_BACKUP_LIMIT') {
        const megabytes = Math.floor(Number(error.limitBytes) / (1024 * 1024));
        message = `Лимит записи в резервном хранилище: ${megabytes} МБ.`;
    }
    if (error.code === 'AUDIO_BACKUP_SPACE') {
        message = 'В резервном хранилище недостаточно места.';
    }
    return (
        <div role="alert" className="error">
            {message} Скачайте запись, чтобы не потерять ответ, и попробуйте записать снова.
            {' '}
            <a href={error.url} download="audio.webm">Скачать запись</a>
            {onNext && <div className="tc" style={{marginTop: '20px'}}>
                <Button onClick={(done) => {
                    done();
                    onNext();
                }}>
                    Продолжить без аудиоответа
                </Button>
            </div>}
        </div>
    );
}
