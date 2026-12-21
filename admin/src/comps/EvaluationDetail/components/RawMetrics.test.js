import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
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
