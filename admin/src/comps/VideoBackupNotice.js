import React from 'react';

export default function VideoBackupNotice({policy}) {
    if (!policy || policy.storage !== 'backup') {
        return null;
    }

    const limitMb = Math.floor(policy.maxBytes / (1024 * 1024));

    return <div className="alert alert-warning">
        Основное хранилище временно недоступно. Видео сохраняется в резервное хранилище;
        максимальный размер файла — {limitMb} МиБ.
    </div>;
}
