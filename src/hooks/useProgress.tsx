import { useCallback, useEffect, useRef, useState } from 'react';


interface UseProgressProps {
    duration: number;
    paused?: boolean;
}

export const useProgress = ({ duration, paused = false }: UseProgressProps) => {
    const [progress, setProgress] = useState(1);

    const startTimeRef = useRef<number | null>(null);
    const elapsedRef = useRef(0);
    const frameRef = useRef<number | null>(null);

    const update = useCallback(() => {
        if (startTimeRef.current === null) return;
        const nextProgress = Math.max(0, 1 - (performance.now() - startTimeRef.current) / duration);
        setProgress(nextProgress);
        if (nextProgress > 0) frameRef.current = requestAnimationFrame(update);
    }, [duration]);

    useEffect(() => {
        if (paused) {
            if (startTimeRef.current !== null) {
                elapsedRef.current += performance.now() - startTimeRef.current;
                startTimeRef.current = null;
            }
            if (frameRef.current !== null) {
                cancelAnimationFrame(frameRef.current);
                frameRef.current = null;
            }
            return;
        } else {
            startTimeRef.current = performance.now();
            update();
        }
    }, [paused]);

    return progress;
};