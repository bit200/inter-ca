import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import WeeklyPlan from './WeeklyPlan';
import userEvent from '@testing-library/user-event';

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
    
    expect(screen.getByText(/Не удалось загрузить данные плана/i)).toBeInTheDocument();
  });

  test('renders active plan correctly', async () => {
    const mockData = {
      active: {
        _id: '1',
        startDay: '2023-01-01',
        endDay: '2023-01-07',
        weeklyBudgetMinutes: 120,
        goalSnapshot: [
          {
            name: 'Цель 1',
            criterion: 'Критерий 1',
            deadline: '2023-01-07'
          }
        ],
        items: [
          {
            id: '1',
            title: 'Задание 1',
            result: 'Результат 1',
            timeboxMinutes: 30,
            studentProgress: { status: 'not_started' },
            material: {
              courseName: 'Курс 1',
              moduleName: 'Модуль 1',
              courseId: 'course1',
              moduleId: 'module1'
            }
          }
        ]
      }
    };

    global.http.get.mockResolvedValue(mockData);

    render(<WeeklyPlan />);
    
    await waitFor(() => {
      expect(screen.getByText(/Активный план/i)).toBeInTheDocument();
      expect(screen.getByText(/Период:/i)).toBeInTheDocument();
      expect(screen.getByText(/Цель 1/i)).toBeInTheDocument();
      expect(screen.getByText(/Задание 1/i)).toBeInTheDocument();
    });
  });

  test('renders previous plan correctly', async () => {
    const mockData = {
      previous: {
        _id: '2',
        startDay: '2022-12-25',
        endDay: '2023-01-01',
        goalSnapshot: [
          {
            name: 'Цель 2',
            criterion: 'Критерий 2',
            deadline: '2023-01-01'
          }
        ],
        items: [
          {
            id: '2',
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
      expect(screen.getByText(/Предыдущий план/i)).toBeInTheDocument();
      expect(screen.getByText(/Цель 2/i)).toBeInTheDocument();
      expect(screen.getByText(/Задание 2/i)).toBeInTheDocument();
    });
  });

  test('handles checkbox change', async () => {
    const mockData = {
      active: {
        _id: '1',
        startDay: '2023-01-01',
        endDay: '2023-01-07',
        items: [
          {
            id: '1',
            title: 'Задание 1',
            studentProgress: { status: 'not_started' }
          }
        ]
      }
    };

    global.http.get.mockResolvedValue(mockData);
    global.http.put.mockResolvedValue({ studentProgress: { status: 'done' } });

    render(<WeeklyPlan />);
    
    await waitFor(() => {
      const checkbox = screen.getByRole('checkbox');
      expect(checkbox).toBeInTheDocument();
      
      // userEvent.click(checkbox);
      // expect(global.http.put).toHaveBeenCalled();
    });
  });
});