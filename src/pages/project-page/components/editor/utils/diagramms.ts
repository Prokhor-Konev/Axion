import { Polynomial } from '@api/projects-api/types';

import { EDITOR_CONFIG } from '../config';
import { DiagrammDimensions, DiagrammPoint, Polynomials } from '../types';


/** Вычисляет значение полинома в точке X */
export const evaluatePolynomial = (
    { coefficients: [a0, a1, a2] }: Polynomial,
    x: number
): number => -(a0 + a1 * x + a2 * (x ** 2));

/** Строит параболу по двум точкам и контрольной точке Безье */
export const getPolynomialPoints = (polynomial: Polynomial, barLength: number, deltaX: number): DiagrammPoint[] => {
    if (barLength <= 0 || deltaX <= 0) return [];
    const [a0, a1, a2] = polynomial.coefficients;
    const start: DiagrammPoint = { x: 0, y: evaluatePolynomial(polynomial, 0) }
    const end: DiagrammPoint = { x: deltaX, y: evaluatePolynomial(polynomial, barLength) }
    if (a2 !== 0) start.q = { x: deltaX / 2, y: -(a0 + a1 * barLength / 2) };
    return [start, end]
}

export const getDiagrammDimensions = (polynomials: Polynomials, scaleY: number): DiagrammDimensions => {
    if (!polynomials.length) return { min: 0, max: 0, height: 0 };
    let min = 0;
    let max = 0;
    polynomials.forEach(p => {
        const range = getPolynomialRange(p.polynomial, p.barLength);
        min = Math.min(min, range.min);
        max = Math.max(max, range.max);
    })
    const { baseHeight } = EDITOR_CONFIG.diagramms;
    min *= baseHeight * scaleY;
    max *= baseHeight * scaleY;
    return { min, max, height: max - min };
}

export const getDiagrammPath = (points: DiagrammPoint[], scaleY: number): string => {
    if (!points.length) return '';
    const { baseHeight } = EDITOR_CONFIG.diagramms;
    const [start, end] = points;
    const startY = start.y * baseHeight * scaleY;
    const endY = end.y * baseHeight * scaleY;
    if (!start.q) return `M ${start.x} ${startY} L ${end.x} ${endY}`;
    const qY = start.q.y * baseHeight * scaleY;
    return `M ${start.x} ${startY} Q ${start.q.x} ${qY} ${end.x} ${endY}`;
}

export const getDiagrammHatchPoints = (
    polynomial: Polynomial,
    barLength: number,
    deltaX: number,
    scaleY: number
): DiagrammPoint[] => {
    const points: DiagrammPoint[] = [];
    const { hatchStep, baseHeight } = EDITOR_CONFIG.diagramms;
    const segments = Math.max(1, Math.floor(deltaX / hatchStep));
    for (let i = 0; i <= segments; i++) {
        const ratio = i / segments;
        points.push({
            x: deltaX * ratio,
            y: evaluatePolynomial(polynomial, barLength * ratio) * baseHeight * scaleY
        })
    }
    if (points.at(-1)?.x !== deltaX) {
        points.push({
            x: deltaX,
            y: baseHeight * scaleY * evaluatePolynomial(polynomial, barLength)
        })
    }
    return points;
}

export const getPolynomialRange = (polynomial: Polynomial, barLength: number): { min: number; max: number } => {
    const [, a1, a2] = polynomial.coefficients;
    const values = [evaluatePolynomial(polynomial, 0), evaluatePolynomial(polynomial, barLength)];
    if (a2 !== 0) {
        const vertexX = -a1 / (2 * a2);
        if (vertexX > 0 && vertexX < barLength) values.push(evaluatePolynomial(polynomial, vertexX));
    }
    return { min: Math.min(0, ...values), max: Math.max(0, ...values) };
};

export const getEffectiveDiagrammScale = (polynomials: Polynomials, scaleY: number): number => {
    if (!polynomials.length) return scaleY;
    let min = 0;
    let max = 0;
    polynomials.forEach(p => {
        const range = getPolynomialRange(p.polynomial, p.barLength);
        min = Math.min(min, range.min);
        max = Math.max(max, range.max);
    })
    const { baseHeight, maxBaseHeight } = EDITOR_CONFIG.diagramms;
    const height = (max - min) * baseHeight * scaleY;
    if (height <= maxBaseHeight || !height) return scaleY;
    return scaleY * (maxBaseHeight / height);
}