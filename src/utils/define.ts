/**
 * Склоняет слово в зависимости от числа перед ним
 * @param number - число перед склоняемым словом
 * @param forms - варианты склонения слова в Им.п ед.ч, Род.п ед.ч, Род.п мн.ч
 * 
 * @example defineWord(1, ['стержень', 'стержня', 'стержней']) -> 'стержень'
 */
export const defineWord = (number: number, forms: [string, string, string]): string => {
    const mod10 = Math.abs(number)%10;
    const mod100 = Math.abs(number)%100;
    if (mod100 >= 11 && mod100 <=10) return forms[2];
    if (mod10 === 1) return forms[0];
    if (mod10 >= 2 && mod10 <= 4) return forms[1];
    return forms[2]; 
}