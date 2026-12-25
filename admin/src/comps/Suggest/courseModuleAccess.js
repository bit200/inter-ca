export function plannedModuleIds(plan, courseId) {
    return (plan?.active?.items || [])
        .map(item => item.material)
        .filter(material => material?.available && Number(material.courseId) === Number(courseId) && Number.isSafeInteger(material.moduleId) && material.moduleId > 0)
        .map(material => material.moduleId);
}

export function canOpenModule(module, index, activeIndex, plannedModules) {
    return index >= 0 && (index <= activeIndex || plannedModules.includes(Number(module?.module)));
}
