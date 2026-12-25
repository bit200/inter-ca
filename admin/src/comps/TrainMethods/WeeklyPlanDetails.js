import React from 'react';
import WeeklyPlanItem from './WeeklyPlanItem';

function formatDay(value) {
    if (!value) {
        return 'не указано';
    }
    const day = String(value).slice(0, 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(day)) {
        return day.split('-').reverse().join('.');
    }
    return 'не указано';
}

export default function WeeklyPlanDetails({plan, previous = false}) {
    const items = Array.isArray(plan.items) ? plan.items : [];
    const goals = Array.isArray(plan.goals) ? plan.goals : [];
    const tracked = items.filter(item => item.moduleStatus !== 'unknown' && item.moduleStatus != null);
    const done = tracked.filter(item => item.moduleStatus === 'completed').length;
    const percent = tracked.length ? Math.round(done / tracked.length * 100) : 0;
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const upcoming = plan.startDay && plan.startDay > today;

    return <div className="card mb-3">
        <div className="card-body">
            <div className="weekly-plan-overview">
                <div className="weekly-plan-overview-heading">
                    <span className="weekly-plan-overview-label">{previous ? 'Завершённый план' : 'Недельный план'}</span>
                    {!previous && <h3>{upcoming ? `Начнётся ${formatDay(plan.startDay)}` : 'Активный план'}</h3>}
                    <div className="weekly-plan-overview-period">{formatDay(plan.startDay)} — {formatDay(plan.endDay)}</div>
                </div>
                <div className="weekly-plan-overview-progress">
                    <div className="weekly-plan-overview-progress-heading">
                        <span>Пройдено модулей</span>
                        <strong>{done} из {tracked.length}</strong>
                    </div>
                    <div className="weekly-plan-item-progress" role="progressbar" aria-label="Пройдено модулей" aria-valuemin={0} aria-valuemax={tracked.length || 1} aria-valuenow={done}>
                        <span style={{width: `${percent}%`}} />
                    </div>
                    {tracked.length < items.length && <div className="weekly-plan-overview-note">Учитываются модули с известным статусом</div>}
                </div>
                {!previous && <div className="weekly-plan-overview-budget">
                    <span className="weekly-plan-overview-label">Недельный лимит</span>
                    <strong>{plan.weeklyBudgetMinutes == null ? 'Не указан' : `${plan.weeklyBudgetMinutes} мин`}</strong>
                </div>}
            </div>
            {!previous && <>
                <section className="weekly-plan-section">
                    <h4>Цели</h4>
                    {goals.length === 0 && <p className="weekly-plan-section-hint">В утверждённом плане цели не указаны.</p>}
                    {goals.map((goal, index) => <div key={index} className="weekly-plan-goal">
                        <strong>{goal.title || 'Цель без названия'}</strong>
                        <div>Критерий: {goal.criteria || 'не указан'}</div>
                        <div>Дедлайн: {formatDay(goal.deadline)}</div>
                    </div>)}
                </section>
                <section className="weekly-plan-section">
                    <h4>Пункты плана</h4>
                    <p className="weekly-plan-section-hint">Статус модуля обновляется автоматически. Время — ориентир на занятие.</p>
                    <div className="weekly-plan-items">
                        {items.map(item => <WeeklyPlanItem key={item.id} item={item} />)}
                    </div>
                </section>
            </>}
        </div>
    </div>;
}
