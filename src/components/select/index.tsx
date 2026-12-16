

import { AnimatePresence } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { MotionDiv } from '@components/motion-div';
import { RoughSurface } from '@components/rough-surface';
import { Icon } from '@icons/index';

import s from './styles.module.scss';


export type Option<T> = {
    title: string;
    value: T;
}

type Props<T> = {
    options: Option<T>[];
    value: T | null;
    onSelect: (v: T) => void;
    addOptionButton?: {
        content: React.ReactNode;
        onClick?: () => void;
    },
    disabled?: boolean;
    placeholder?: string;
    width?: number;
}

export const Select = <T,>(props: Props<T>) => {
    const { value, options, addOptionButton, disabled, placeholder = 'Выберите данные...', onSelect, width } = props;

    const containerRef = useRef<HTMLDivElement | null>(null);
    const optionsRef = useRef<HTMLDivElement | null>(null);

    const [option, setOption] = useState<Option<T> | null>(null);
    const [open, setOpen] = useState(false);
    const [position, setPosition] = useState({ left: 0, top: 0, width: 0 });

    const portalRoot = typeof document !== 'undefined'
        ? (document.getElementById('app') ?? document.body)
        : null;

    useEffect(() => {
        if (!value) return setOption(null);
        const existing = options.find(v => v.value === value);
        setOption(existing ?? null);
    }, [value])

    useEffect(() => {
        if (!containerRef.current) return;
        const updatePosition = () => {
            if (!containerRef.current) return;
            const { left, bottom, width } = containerRef.current.getBoundingClientRect();
            setPosition({ left, top: bottom + 8, width });
        };

        updatePosition();

        const observer = new ResizeObserver(updatePosition);
        observer.observe(containerRef.current);

        window.addEventListener('scroll', updatePosition, true);
        window.addEventListener('resize', updatePosition);

        return () => {
            observer.disconnect();
            window.removeEventListener('scroll', updatePosition, true);
            window.removeEventListener('resize', updatePosition);
        };
    }, [containerRef, open])

    useEffect(() => {
        window.addEventListener('click', handleOutsideClick);
        return () => window.removeEventListener('click', handleOutsideClick);
    }, [optionsRef, containerRef])

    const handleOutsideClick = (e: PointerEvent) => {
        if (containerRef.current && optionsRef.current
            && !(e.target as Node).contains(containerRef.current) && !(e.target as Node).contains(optionsRef.current)
        ) setOpen(false);
    }

    const handleSelect = (opt: Option<T>) => {
        if (opt.value === value) return;
        setOption(opt);
        onSelect(opt.value);
        setOpen(false);
    }

    return (
        <div ref={containerRef} className={s.container} style={{ width }}>
            <RoughSurface
                renderPath='rect'
                baseSize={{ width: 128, height: 32 }}
                needFocus={!disabled && !open}
                needHover={!disabled && !open}
                states={{
                    normal: { fill: 'transparent', stroke: open ? 'accent' : 'stroke' },
                    hover: { fill: 'transparent', stroke: 'gray-1', scale: 1 },
                    focused: { fill: 'transparent', stroke: 'accent', scale: 1 }
                }}
                on={{
                    click: () => setOpen(p => !p)
                }}
                className={s['field-container']}
                contentClassName={s['field-content']}
            >
                <div className={s.selected}>{option?.title ?? placeholder}</div>
                <div className={s.arrow}>
                    <Icon
                        type='arrow-down'
                        color={open ? 'var(--accent)' : 'var(--stroke)'}
                        style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}
                    />
                </div>
            </RoughSurface>
            {portalRoot && createPortal(
                <AnimatePresence>
                    {open
                        ? <MotionDiv
                            className={s['options-container']}
                            style={{
                                position: 'fixed',
                                left: position.left,
                                top: position.top,
                                width: position.width,
                                zIndex: 1100,
                                margin: 0
                            }}
                        >
                            <div ref={optionsRef}>
                                <RoughSurface
                                    renderPath='rect'
                                    baseSize={{ width: 128, height: 32 }}
                                    needHover={false}
                                    states={{
                                        normal: { fill: 'transparent', stroke: 'stroke' },
                                        hover: { fill: 'transparent', stroke: 'gray-1', scale: 1 },
                                        focused: { fill: 'transparent', stroke: 'accent', scale: 1 }
                                    }}
                                    on={{
                                        click: () => setOpen(p => !p)
                                    }}
                                    className={s['options-surface']}
                                    contentClassName={s['options-content']}
                                    backgroundClassName={s['options-background']}
                                >
                                    <div className={s.options}>
                                        {options.map((o, i) => (
                                            <RoughSurface
                                                key={i}
                                                renderPath={'rect'}
                                                baseSize={{ width: 128, height: 32 }}
                                                className={s.option}
                                                contentClassName={s['option-content']}
                                                on={{ click: () => handleSelect(o) }}
                                                needHover={o.value !== value}
                                                states={{
                                                    normal: { fill: 'transparent', stroke: o.value === value ? 'accent' : 'transparent' },
                                                    hover: { fill: 'transparent', stroke: 'stroke', scale: 1 }
                                                }}
                                            >

                                                {o.title}
                                            </RoughSurface>
                                        ))}
                                        {addOptionButton
                                            ? <RoughSurface
                                                renderPath={'rect'}
                                                baseSize={{ width: 128, height: 32 }}
                                                className={s.option}
                                                contentClassName={s['option-content']}
                                                on={{
                                                    click: () => {
                                                        addOptionButton?.onClick?.();
                                                        setOpen(false);
                                                    }
                                                }}
                                                states={{
                                                    normal: { fill: 'transparent', stroke: 'stroke' },
                                                    hover: { fill: 'transparent', stroke: 'accent', scale: 1 }
                                                }}
                                            >

                                                {addOptionButton.content || 'Добавить'}
                                            </RoughSurface>

                                            : null
                                        }
                                    </div>
                                </RoughSurface>
                            </div>
                        </MotionDiv>
                        : null
                    }
                </AnimatePresence>,
                portalRoot
            )}
        </div >
    )
}