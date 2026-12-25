import React, {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';

function formatDate(dateString) {
    if (!dateString) {
        return '';
    }

    return new Date(dateString).toLocaleDateString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        timeZone: 'UTC',
    });
}

function WeeklyPlanInProfile() {
    const [planData, setPlanData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        global.http.get('/my-weekly-plan')
            .then(setPlanData)
            .catch(() => setError(true))
            .finally(() => setLoading(false));
    }, []);

    const plan = planData?.active;
    const tracked = plan?.items?.filter(item => item.moduleStatus && item.moduleStatus !== 'unknown') || [];
    const total = tracked.length;
    const completed = tracked.filter(item => item.moduleStatus === 'completed').length;
    const percent = total ? Math.round(completed / total * 100) : 0;

    return (
        <Link to="/my-weekly-plan" className="weekly-plan-summary d-block mt-4 pt-3 border-top">
            {!plan && <h5 className="mb-2">Мой недельный план</h5>}
            {loading && <span className="text-muted">Загрузка плана...</span>}
            {error && <span className="text-danger">Не удалось загрузить план</span>}
            {!loading && !error && !plan && (
                <span className="text-muted">
                    {planData?.previous ? 'Предыдущий план завершён' : 'Ментор ещё не утвердил план'}
                </span>
            )}
            {plan && (
                <div className="pbar" role="progressbar" aria-label="Прогресс недельного плана" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
                    <div className="pbarHead">
                        <span className="pbarLabel">Мой недельный план</span>
                        <span className="pbarCount">
                            <span className="pbarOf">{formatDate(plan.startDay)} — {formatDate(plan.endDay)}</span>
                            <b className="pbarPerc">{percent}%</b>
                            <span className="pbarOf">{completed} из {total}</span>
                        </span>
                    </div>
                    <div className="pbarTrack"><i style={{width: `${percent}%`}} /></div>
                </div>
            )}
        </Link>
    );
}

export default WeeklyPlanInProfile;
