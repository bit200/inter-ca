import React from 'react';

export default function AudioStorageNotice({status}) {
    if (!status || !status.limitBytes) {
        return null;
    }
    const megabytes = Math.floor(Number(status.limitBytes) / (1024 * 1024));
    if (status.type === 'warning') {
        return <div role="status">Запись приближается к лимиту резервного хранилища: {megabytes} МБ.</div>;
    }
    return <div role="status">Используется резервное хранилище. Лимит записи: {megabytes} МБ.</div>;
}
