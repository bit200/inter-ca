import React, { useState } from 'react';
import MyModal from '../../../libs/MyModal';

export default function RawMetrics({ result = {}, schemas = [] }) {
    const [open, setOpen] = useState(false);
    const sections = [
        { title: 'Общие показатели', stats: result.stats },
        ...(Array.isArray(result.turns) ? result.turns : []).map((turn, index) => ({
            title: `Реплика ${index + 1}`,
            stats: turn?.stats,
        })),
    ].filter(section => section.stats && typeof section.stats === 'object' && Object.keys(section.stats).length);

    return <>
        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setOpen(true)}>
            Все показатели
        </button>
        {open && <MyModal isOpen title="Все показатели" size="lg" onClose={() => setOpen(false)}>
            {!sections.length && <p>Исходные показатели для этой оценки недоступны.</p>}
            {sections.map(section => <section key={section.title}>
                <h4>{section.title}</h4>
                <table className="table table-sm">
                    <tbody>
                        {Object.entries(section.stats).map(([key, value]) => {
                            const schema = schemas.find(item => item.key === `stats.${key}`);
                            let display = 'Нет данных';
                            if (value != null && typeof value === 'object') display = JSON.stringify(value);
                            if (value != null && typeof value !== 'object') display = String(value);
                            return <tr key={key}>
                                <th scope="row" title={schema?.hint}>{schema?.label || key}</th>
                                <td>{display}{value != null && schema?.unit ? ` ${schema.unit}` : ''}</td>
                            </tr>;
                        })}
                    </tbody>
                </table>
            </section>)}
        </MyModal>}
    </>;
}
