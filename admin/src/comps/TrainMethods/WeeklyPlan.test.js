import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import WeeklyPlan from './WeeklyPlan';
import {MemoryRouter} from 'react-router-dom';

jest.mock('../../libs/Skeleton', () => () => <div>Загрузка плана</div>);

// Тесты для компонента WeeklyPlan
describe('WeeklyPlan Component', () => {
  beforeEach(() => {
    // Подменяем глобальный http объект для тестирования
    global.http = {
      get: jest.fn(),
      put: jest.fn()
    };
  });

  test('renders loading state', async () => {
    global.http.get.mockResolvedValue({});

    render(<WeeklyPlan />);
    
    expect(screen.getByText(/Загрузка плана/i)).toBeInTheDocument();
  });

  test('renders error message when fetch fails', async () => {
    global.http.get.mockRejectedValue(new Error('Failed to fetch'));

    render(<WeeklyPlan />);
    
    expect(await screen.findByText(/Не удалось загрузить план/i)).toBeInTheDocument();
  });

  test('renders active plan correctly', async () => {
    const mockData = {
      active: {
        id: 1,
        startDay: '2023-01-01',
        endDay: '2023-01-07',
        weeklyBudgetMinutes: 120,
        goals: [
          {
            title: 'Цель 1',
            criteria: 'Критерий 1',
            deadline: '2023-01-07'
          }
        ],
        items: [
          {
            id: 1,
            title: 'Задание 1',
            result: 'Результат 1',
            timeboxMinutes: 30,
            studentProgress: { status: 'not_started' },
            material: {
              courseName: 'Курс 1',
              moduleName: 'Модуль 1',
              available: true,
              courseId: 10,
              moduleId: 20
            }
          }
        ]
      }
    };

    global.http.get.mockResolvedValue(mockData);

    render(<MemoryRouter><WeeklyPlan /></MemoryRouter>);
    
    await waitFor(() => {
      expect(screen.getByText(/Активный план/i)).toBeInTheDocument();
      expect(screen.getByText('01.01.2023 — 07.01.2023')).toBeInTheDocument();
      expect(screen.getByText(/Цель 1/i)).toBeInTheDocument();
      expect(screen.getByText(/Задание 1/i)).toBeInTheDocument();
    });
  });

  test('renders previous plan correctly', async () => {
    const mockData = {
      previous: {
        id: 2,
        startDay: '2022-12-25',
        endDay: '2023-01-01',
        goals: [
          {
            title: 'Цель 2',
            criteria: 'Критерий 2',
            deadline: '2023-01-01'
          }
        ],
        items: [
          {
            id: 2,
            title: 'Задание 2',
            result: 'Результат 2',
            timeboxMinutes: 45,
            studentProgress: { status: 'done' }
          }
        ]
      }
    };

    global.http.get.mockResolvedValue(mockData);

    render(<WeeklyPlan />);
    
    await waitFor(() => {
      expect(screen.getByText(/Завершённый план/i)).toBeInTheDocument();
      expect(screen.getByText('25.12.2022 — 01.01.2023')).toBeInTheDocument();
    });
  });

  test('показывает статус модуля без ручной отметки', async () => {
    const mockData = {
      active: {
        id: 1,
        startDay: '2023-01-01',
        endDay: '2023-01-07',
        items: [
          {
            id: 1,
            title: 'Задание 1',
            moduleStatus: 'completed'
          }
        ]
      }
    };

    global.http.get.mockResolvedValue(mockData);
    render(<WeeklyPlan />);
    
    await waitFor(() => {
      expect(screen.getByText('Модуль пройден')).toBeInTheDocument();
      expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
      expect(global.http.put).not.toHaveBeenCalled();
    });
  });
});
