import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import RawMetrics from './RawMetrics';

test('показывает показатели ответа и реплик с подписями и единицами', () => {
    render(<RawMetrics result={{stats: {speed: 0, missing: null}, turns: [{stats: {speed: 120}}]}}
        schemas={[{key: 'stats.speed', label: 'Темп', unit: 'слов/мин'}]}/>);
    fireEvent.click(screen.getByText('Все показатели'));
    expect(screen.getByText('0 слов/мин')).toBeInTheDocument();
    expect(screen.getByText('120 слов/мин')).toBeInTheDocument();
    expect(screen.getByText('Нет данных')).toBeInTheDocument();
    expect(screen.getByText('Реплика 1')).toBeInTheDocument();
});

test('сообщает об отсутствии показателей в старой оценке', () => {
    render(<RawMetrics result={{score: 8}}/>);
    fireEvent.click(screen.getByText('Все показатели'));
    expect(screen.getByText('Исходные показатели для этой оценки недоступны.')).toBeInTheDocument();
});

test('располагает показатели по порядку схемы и сохраняет неизвестные', () => {
    const stats = {unknown: 1, net_words_per_min: 2, facts: 3, words_per_min: 4};
    const schemas = [
        {key: 'stats.words_per_min', label: 'Темп речи', group: 'Темп и паузы'},
        {key: 'stats.net_words_per_min', label: 'Чистый темп', group: 'Темп и паузы'},
        {key: 'stats.facts', label: 'Факты', group: 'Проверка фактов'},
    ];
    render(<RawMetrics result={{stats, turns: [{stats}]}} schemas={schemas}/>);
    fireEvent.click(screen.getByText('Все показатели'));

    const tables = screen.getAllByRole('table');
    tables.forEach(table => {
        expect(within(table).getAllByRole('rowheader').map(cell => cell.textContent))
            .toEqual(['Темп речи', 'Чистый темп', 'Факты', 'unknown']);
        expect(within(table).getByText('Темп и паузы')).toBeInTheDocument();
        expect(within(table).getByText('Проверка фактов')).toBeInTheDocument();
        expect(within(table).getByText('Другие показатели')).toBeInTheDocument();
    });
});
