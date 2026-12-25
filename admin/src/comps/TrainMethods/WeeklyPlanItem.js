import React from 'react';
import {Link} from 'react-router-dom';

export default function WeeklyPlanItem({item}) {
    const material = item.material;
    const canOpen = material?.available && Number.isSafeInteger(material.courseId) && material.courseId > 0;
    const active = item.moduleStatus === 'in_progress' || item.moduleStatus === 'completed';
    const className = `weekly-plan-item${active ? ' weekly-plan-item-active' : ''}`;
    let status = 'Нет данных о прохождении';

    if (item.moduleStatus === 'completed') {
        status = 'Модуль пройден';
    } else if (item.moduleStatus === 'in_progress') {
        status = 'Модуль в процессе';
    } else if (item.moduleStatus === 'not_completed') {
        status = 'Модуль не пройден';
    }

    const content = <>
        <div className="weekly-plan-item-top">
            <span className="weekly-plan-item-status">{status}</span>
        </div>
        <h5>{item.title}</h5>
        {item.moduleProgress && <div>
            <div>Пройдено топиков: {item.moduleProgress.done} из {item.moduleProgress.total}</div>
            {item.moduleProgress.total > 0 && <div
                className="weekly-plan-item-progress"
                role="progressbar"
                aria-label="Прогресс модуля"
                aria-valuemin={0}
                aria-valuemax={item.moduleProgress.total}
                aria-valuenow={item.moduleProgress.done}
            >
                <span style={{width: `${Math.min(100, Math.max(0, item.moduleProgress.done / item.moduleProgress.total * 100))}%`}} />
            </div>}
        </div>}
        <div className="weekly-plan-item-meta">
            {material?.courseName && <span>Курс: {material.courseName}</span>}
            {material?.moduleName && <span>Модуль: {material.moduleName}</span>}
            {item.timeboxMinutes != null && <span>Время: {item.timeboxMinutes} мин</span>}
        </div>
        {material && !material.available && <span className="weekly-plan-item-unavailable">Материал недоступен, обратитесь к ментору</span>}
    </>;

    if (canOpen) {
        const moduleQuery = Number.isSafeInteger(material.moduleId) && material.moduleId > 0 ? `?module=${material.moduleId}` : '';
        return <Link className={`${className} weekly-plan-item-link`} to={`/courses/${material.courseId}${moduleQuery}`}>{content}</Link>;
    }

    return <div className={className}>{content}</div>;
}
