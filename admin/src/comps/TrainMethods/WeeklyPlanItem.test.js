import React from 'react';
import {render, screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import WeeklyPlanItem from './WeeklyPlanItem';

test('карточка доступного курса целиком является ссылкой', () => {
    render(<MemoryRouter><WeeklyPlanItem item={{
        title: 'Изучить модуль',
        moduleStatus: 'completed',
        moduleProgress: {done: 1, total: 2},
        material: {available: true, courseId: 1010, moduleId: 1031, courseName: 'React'},
    }} /></MemoryRouter>);

    expect(screen.getByRole('link')).toHaveAttribute('href', '/courses/1010?module=1031');
    expect(screen.getByRole('link')).toHaveTextContent('Изучить модуль');
    expect(screen.getByText('Модуль пройден')).toBeInTheDocument();
    expect(screen.getByText('Пройдено топиков: 1 из 2')).toBeInTheDocument();
});

test('недоступный материал не является ссылкой', () => {
    render(<MemoryRouter><WeeklyPlanItem item={{
        title: 'Изучить модуль',
        moduleStatus: 'unknown',
        material: {available: false},
    }} /></MemoryRouter>);

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getByText('Нет данных о прохождении')).toBeInTheDocument();
    expect(screen.getByText('Материал недоступен, обратитесь к ментору')).toBeInTheDocument();
});
