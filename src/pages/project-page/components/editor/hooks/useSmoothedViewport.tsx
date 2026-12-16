import { useEffect, useState } from 'react';

import { EditorViewport } from '../types';


const SMOOTHING = 0.15;
const EPSILON = 0.1;

export const useSmoothedViewport = (target: EditorViewport): EditorViewport => {
    const [viewport, setViewport] = useState(target);

    useEffect(() => {
        let frameId: number;

        const animate = () => {
            setViewport(current => {
                const next = {
                    scale: current.scale + (target.scale - current.scale) * SMOOTHING,
                    offsetX: current.offsetX + (target.offsetX - current.offsetX) * SMOOTHING,
                    offsetY: current.offsetY + (target.offsetY - current.offsetY) * SMOOTHING,
                };

                const settled =
                    Math.abs(next.scale - target.scale) < EPSILON &&
                    Math.abs(next.offsetX - target.offsetX) < EPSILON &&
                    Math.abs(next.offsetY - target.offsetY) < EPSILON;

                if (settled) return target;

                frameId = requestAnimationFrame(animate);
                return next;
            });
        };
        frameId = requestAnimationFrame(animate);

        return () => cancelAnimationFrame(frameId);
    }, [target]);

    return viewport;
};