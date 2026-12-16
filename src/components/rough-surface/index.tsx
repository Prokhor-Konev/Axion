import { merge } from 'lodash';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { RoughSVG } from 'react-rough-fiber';

import { NonPartial } from '@src/types';
import { AvailableColors, useTheme } from '@themes';

import s from './styles.module.scss';


export type RoughSurfaceStates = 'normal' | 'hover' | 'focused';

export interface RoughSurfaceState {
    /** Цвет заполнения фигуры */
    fill?: AvailableColors;
    /** Цвет контуров фигуры */
    stroke?: AvailableColors;
    /** Цвет текста в children, при наличии */
    color?: AvailableColors;
    /** Включить перерисовку линий фигуры */
    randomSeed?: boolean;
    /** Скорость перерисовки линий фигуры */
    randomSpeed?: number;
    /** Максимальное добавляемое к масштабу значение в `px` */
    maxScaleOffset?: number;
    /** Коэффициент масштаба */
    scale?: number;
}

export interface RoughSurfaceSize {
    /** Ширина */
    width: number;
    /** Высота */
    height: number;
}

export type RoughSurfaceEvents = 'hovered' | 'focused' | 'unhovered' | 'blured' | 'click' | 'mount' | 'resize' | 'keydown';

const RENDER_PATH_TYPES = ['rect', 'circle', 'line', 'rect-top-round'] as const;
type SurfaceRenderPathes = typeof RENDER_PATH_TYPES[number];

interface Props {
    /** Базовый размер подложки */
    baseSize?: RoughSurfaceSize;
    /** Фигура для отрисовки. Заготовленный `rect` или собственный path */
    renderPath: SurfaceRenderPathes | ((size: RoughSurfaceSize) => React.ReactNode);
    /** Border radius для заготовленного `rect` */
    radius?: number;
    /** Отступ внтури контейнера */
    padding?: string | number;
    /** Контент внутри подложки */
    children?: React.ReactNode;
    /** Класс контейнера */
    className?: string;
    /** Класс фоновой подложки */
    backgroundClassName?: string;
    /** Класс контента */
    contentClassName?: string;
    /** Настройки рисованной подложки */
    rough?: RoughOptions;
    /** Состояния рисованной подложки и контейнера */
    states?: Partial<Record<RoughSurfaceStates, RoughSurfaceState>>
    /** Стили контейнера */
    style?: React.CSSProperties;
    /** События surface */
    on?: Partial<Record<RoughSurfaceEvents, (...args: any[]) => void>>;
    /** Требуется ли поддержка фокуса на элементе */
    needFocus?: boolean;
    /** Требуется ли поддержка наведения на элементе */
    needHover?: boolean;
    /** Нажатие работает сквозь surface (отключает stopPropogation). По умолчанию `false` */
    clickThrough?: boolean;
}

interface RoughOptions {
    /** Степень случайности от -2^31 до 2^31 */
    roughness?: number;
    /** Степень изогнутости */
    bow?: number;
    /** Толщина контуров */
    strokeWeight?: number;
    /** Толщина линий заполнения */
    fillWeight?: number;
}

const DEFAULT_STATES: Record<RoughSurfaceStates, NonPartial<RoughSurfaceState>> = {
    normal: {
        color: 'stroke',
        stroke: 'gray',
        fill: 'gray',
        randomSeed: false,
        randomSpeed: 200,
        maxScaleOffset: 0,
        scale: 1
    },
    hover: {
        color: 'stroke',
        stroke: 'gray',
        fill: 'gray',
        randomSeed: true,
        randomSpeed: 200,
        maxScaleOffset: 16,
        scale: 1.1
    },
    focused: {
        color: 'stroke',
        stroke: 'gray',
        fill: 'gray',
        randomSeed: true,
        randomSpeed: 200,
        maxScaleOffset: 16,
        scale: 1.1
    }
}

export const RoughSurface: React.FC<Props> = ({
    renderPath: renderShape,
    baseSize = { width: 0, height: 0 },
    children,
    className,
    backgroundClassName,
    contentClassName,
    on,
    radius = 8,
    padding = 0,
    rough,
    states,
    style,
    needFocus = false,
    needHover = true,
    clickThrough = false
}) => {
    const { theme } = useTheme();

    const ref = useRef<HTMLDivElement>(null);


    const [seed, setSeed] = useState(1);
    const [hover, setHover] = useState(false);
    const [focus, setFocus] = useState(false);
    const [size, setSize] = useState<RoughSurfaceSize>({ ...baseSize });

    const pointerInside = useRef(false);
    const previousFocus = useRef(focus);
    const previousHover = useRef(hover);

    const state = useMemo<NonPartial<RoughSurfaceState>>(() => {
        const normal = merge({ ...DEFAULT_STATES.normal }, { ...states?.normal ?? {} });
        if (focus && needFocus) return merge({ ...DEFAULT_STATES.focused }, { ...states?.focused ?? states?.hover ?? states?.normal ?? {} });
        else if (focus && !needFocus) return normal;
        if (hover && needHover) return merge({ ...DEFAULT_STATES.hover }, { ...states?.hover ?? states?.normal ?? {} });
        return normal;
    }, [hover, focus, states, needFocus, needHover])

    const stateScale = useMemo(() => {
        const maxSize = Math.max(size.width, size.height);
        const computedScale = Math.max((maxSize + state.maxScaleOffset) / maxSize, 0);
        return Math.min(computedScale, state.scale);
    }, [state, size])

    useEffect(() => {
        if (!ref.current || children === undefined) return;
        const updateSize = () => {
            if (!ref.current) return;
            const width = Math.max(baseSize.width, ref.current.offsetWidth);
            const height = Math.max(baseSize.height, ref.current.offsetHeight);

            setSize(p => {
                if (p.width === width && p.height === height) return p;
                on?.resize?.({ width, height });
                return { width, height };
            });
        };
        updateSize();
        const observer = new ResizeObserver(updateSize);
        observer.observe(ref.current);
        return () => observer.disconnect();
    }, [children, baseSize.width, baseSize.height, padding]);

    useEffect(() => {
        if (!state.randomSeed) return;
        const intervalId = setInterval(() => setSeed(Math.random() * 2 ** 31), state.randomSpeed);
        return () => clearInterval(intervalId);
    }, [state])

    useEffect(() => {
        if (previousFocus.current === focus) return;
        previousFocus.current = focus;
        on?.[focus ? 'focused' : 'blured']?.();
    }, [focus, on]);

    useEffect(() => {
        if (previousHover.current === hover) return;
        previousHover.current = hover;
        on?.[hover ? 'hovered' : 'unhovered']?.();
    }, [hover, on]);

    const finishInteraction = () => {
        setHover(false);
        setFocus(false);
        ref.current?.blur();
    };

    const handlePointerEnter = () => {
        if (!needHover) return;
        pointerInside.current = true;
        setHover(true);
    };

    const handlePointerLeave = () => {
        pointerInside.current = false;
        setHover(false);
    };

    const handleFocus = () => {
        if (!needFocus) return;
        setFocus(true);
    };

    const handleBlur = () => {
        setFocus(false);
    };

    const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!clickThrough) e.stopPropagation();
        finishInteraction();
        on?.click?.();
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        on?.keydown?.(e);

        if (e.target !== e.currentTarget) return;

        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            finishInteraction();
            on?.click?.();
        }

        if (e.key === 'Escape') {
            finishInteraction();
        }
    };

    return (
        <div
            tabIndex={needFocus ? 0 : -1}
            className={`${s.container} ${className ?? ''} ${!needHover ? s['no-hover'] : ''} ${!needFocus ? s['no-focus'] : ''}`}
            style={{
                transform: `scale(${stateScale})`,
                width: size.width,
                height: size.height,
                background: theme.colors['bg'],
                borderRadius: radius,
                ...style,
            }}
            onPointerEnter={handlePointerEnter}
            onPointerLeave={handlePointerLeave}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onClick={handleClick}
            onKeyDown={handleKeyDown}
        >
            <RoughSVG
                className={`${s.background} ${backgroundClassName ?? ''}`}
                options={{
                    roughness: 1,
                    bow: 1,
                    seed,
                    strokeWeight: 2,
                    fillWeight: 1,
                    ...(rough ?? {})
                }}
            >
                <svg
                    viewBox={`0 0 ${size.width} ${size.height}`}
                    overflow='visible'
                    xmlns="http://www.w3.org/2000/svg"
                    width={size.width}
                    height={size.height || 0}
                    stroke={state.stroke !== 'transparent' ? theme.colors[state.stroke] : 'transparent'}
                    fill={state.fill !== 'transparent' ? theme.colors[state.fill] : 'transparent'}
                >
                    {renderShape === 'rect'
                        ? <path strokeWidth={2} d={`
                            M 0 ${radius} 
                            Q 0 0 ${radius} 0 
                            L ${size.width - radius} 0 
                            Q ${size.width} 0 ${size.width} ${radius} 
                            L ${size.width} ${size.height - radius} 
                            Q ${size.width} ${size.height} ${size.width - radius} ${size.height} 
                            L ${radius} ${size.height} 
                            Q 0 ${size.height} 0 ${size.height - radius} 
                            L 0 ${radius} 
                            Z
                        `} />
                        : null
                    }
                    {renderShape === 'rect-top-round'
                        ? <path strokeWidth={2} d={`
                            M 0 ${radius} 
                            Q 0 0 ${radius} 0 
                            L ${size.width - radius} 0 
                            Q ${size.width} 0 ${size.width} ${radius} 
                            L ${size.width} ${size.height} 
                            L ${0} ${size.height} 
                            L 0 ${radius} 
                            Z
                        `} />
                        : null
                    }
                    {renderShape === 'circle'
                        ? <path strokeWidth={2} d={`
                                M 0 ${size.height / 2} 
                                Q 0 0 ${size.width / 2} 0
                                Q ${size.width} 0 ${size.width} ${size.height / 2}
                                Q ${size.width} ${size.height} ${size.width / 2} ${size.height}
                                Q 0 ${size.height} 0 ${size.height / 2}
                                Z   
                            `} />
                        : null
                    }
                    {renderShape === 'line'
                        ? <path
                            strokeWidth={2}
                            d={`M 0 ${size.height} L ${size.width} ${size.height} Z`}
                        />
                        : null
                    }

                    {typeof renderShape !== 'string'
                        ? renderShape(size)
                        : null
                    }
                </svg>
            </RoughSVG>
            <div
                ref={ref}
                className={`${s.content} ${contentClassName ?? ''}`}
                style={{ padding, color: state.color !== 'transparent' ? theme.colors[state.color] : 'transparent' }}
            >
                {children}
            </div>
        </div>
    )
}