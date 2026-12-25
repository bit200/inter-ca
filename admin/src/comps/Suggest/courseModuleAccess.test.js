import {canOpenModule, plannedModuleIds} from './courseModuleAccess';

test('активный план открывает только доступные назначенные модули текущего курса', () => {
    const plan = {active: {items: [
        {material: {available: true, courseId: 10, moduleId: 21}},
        {material: {available: true, courseId: 11, moduleId: 22}},
        {material: {available: false, courseId: 10, moduleId: 23}},
    ]}};
    const planned = plannedModuleIds(plan, 10);

    expect(planned).toEqual([21]);
    expect(canOpenModule({module: 21}, 3, 0, planned)).toBe(true);
    expect(canOpenModule({module: 23}, 4, 0, planned)).toBe(false);
    expect(canOpenModule({module: 23}, 0, 0, planned)).toBe(true);
    expect(canOpenModule({module: 21}, 3, 0, plannedModuleIds({previous: plan.active}, 10))).toBe(false);
});
