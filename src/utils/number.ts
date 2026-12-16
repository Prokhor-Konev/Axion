/** 
 * Форматирует число в строку с фиксированным количеством знаков после запятой. 
 * Удаляет завершающие нули после точки при наличии 
*/
export const formatNumber = (
    value: number,
    fixed: number = 6
): string => value.toFixed(fixed).replace(/\.?0+$/, '');