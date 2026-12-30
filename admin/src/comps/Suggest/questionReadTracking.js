export function startQuestionReadTracking(http, question, answerSubType) {
    if (!question) {
        return () => {};
    }

    const hash = Date.now();
    const start = http.get('/question-history', {
        cd: hash,
        hash,
        answerSubType,
        status: 'start',
        question,
    }, {wo_notify: true}).then(() => true).catch(() => false);

    return () => {
        const stoppedAt = Date.now();
        start.then(started => {
            if (!started) {
                return;
            }

            return http.get('/question-history-stop', {
                cd: stoppedAt,
                hash,
                answerSubType,
                status: 'stop',
                question,
            }, {wo_notify: true});
        }).catch(() => {});
    };
}
