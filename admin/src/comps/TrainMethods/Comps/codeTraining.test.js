import {getDBQuizes} from './mainMethods';

const quiz = {
    opts: {quiz: 42, question: 7},
    item: {_id: 42, question: 7, answerType: 'audio', specialType: 'general', specialQuestionType: 'js-task'},
};

beforeEach(() => {
    global._ = require('underscore');
    global.http = {get: jest.fn()};
});

test('общая надиктовка кодовой задачи открывает редактор без общей истории решений', async () => {
    http.get.mockResolvedValueOnce([quiz]).mockResolvedValueOnce({
        question: {_id: 7, type: 'js-task', name: 'Задача'},
        jsDetails: {codeType: 'js', pubCasesStr: '1'},
        history: {files: {'': 'код'}},
    });

    let result = await getDBQuizes([{_id: 42}], false, true);

    expect(result[0].opts.quiz).toBe(42);
    expect(result[0].item).toMatchObject({
        _id: 7,
        answerType: 'js_task',
        isTrainingCode: true,
    });
    expect(result[0].item.codeHistory).toBeUndefined();
});

test('без тестов сохраняет надиктовку, а в пробном экзамене не меняет формат', async () => {
    http.get.mockResolvedValueOnce([quiz]).mockResolvedValueOnce({
        question: {_id: 7, type: 'js-task'},
        jsDetails: {codeType: 'code', testFiles: {}},
    }).mockResolvedValueOnce([quiz]);

    expect(await getDBQuizes([{_id: 42}], false, true)).toEqual([quiz]);
    expect(await getDBQuizes([{_id: 42}], true, true)).toEqual([quiz]);
    expect(http.get).toHaveBeenCalledTimes(3);
});
