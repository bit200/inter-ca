import React, {useCallback, useEffect, useState} from 'react';
import Skeleton from '../../libs/Skeleton';
import WeeklyPlanDetails from './WeeklyPlanDetails';
import './WeeklyPlan.css';

export default function WeeklyPlan() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const load = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const response = await global.http.get('/my-weekly-plan');
            setData(response);
        } catch (err) {
            setError('Не удалось загрузить план. Попробуйте ещё раз.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    if (loading) {
        return <div className="container"><Skeleton count={5} /></div>;
    }

    if (error) {
        return <div className="container mt-4" role="alert">
            <p>{error}</p>
            <button type="button" className="btn btn-primary" onClick={load}>Повторить</button>
        </div>;
    }

    return <div className="container mt-4">
        <h2>Мой план</h2>
        {data?.active && <WeeklyPlanDetails plan={data.active} />}
        {!data?.active && <p>Ментор ещё не утвердил план</p>}
        <section className="mt-4">
            <h3>Предыдущая неделя</h3>
            {data?.previous && <WeeklyPlanDetails plan={data.previous} previous />}
            {!data?.previous && <p>Завершённых планов пока нет</p>}
        </section>
    </div>;
}
