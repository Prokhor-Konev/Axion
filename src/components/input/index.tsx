import type React from "react";
import { useEffect, useMemo, useRef, useState } from 'react';
import { RoughSVG } from 'react-rough-fiber';
import { v4 } from 'uuid';

import s from './styles.module.scss';

type CommonProps = {
    label?: string;
    labelWidth?: string | number;
    width?: string | number;
    type?: 'text' | 'number' | 'date';
    placeholder?: string;
    invalid?: boolean;
    innerButton?: string;
}

type OnValue<T = string> = {
    value: T;
    onChange: (value: T) => void;
}

type TextProps = { type: 'text'; } & OnValue;

type NumberProps = { type: 'number' } & OnValue<number>;

type DateProps = { type: 'date' } & OnValue<Date>;

type Props = CommonProps & (TextProps | NumberProps | DateProps);

const BORDER_RADIUS = 16;

export const Input: React.FC<Props> = (props: Props) => {
    const { type, invalid = false, label, placeholder, value, onChange, innerButton, labelWidth, width } = props;

    const ref = useRef<HTMLInputElement>(null);
    const innerButtonRef = useRef<HTMLDivElement>(null);

    const [bgWidth, setBgWidth] = useState<number | null>(null);
    const [innerPadding, setInnerPadding] = useState<number | null>(null);
    const [focused, setFocused] = useState(false);
    const [hovered, setHovered] = useState(false);

    const uuid = useMemo(() => v4(), []);

    useEffect(() => {
        if (!ref.current) return;
        const applyWidth = (el: HTMLInputElement | null) => {
            if (!el) return null;
            setBgWidth(el.getBoundingClientRect().width);
        }
        applyWidth(ref.current);
        const resizeObserver = new ResizeObserver(() => applyWidth(ref.current));
        resizeObserver.observe(ref.current);
        return () => {
            resizeObserver.disconnect();
        }
    }, [ref])

    useEffect(() => {
        if (!innerButton) return setInnerPadding(null);
        if (!innerButtonRef.current) return setInnerPadding(null);
        const applyWidth = (el: HTMLDivElement | null) => {
            if (!el) return setInnerPadding(null);
            setInnerPadding(el.getBoundingClientRect().width);
        }
        applyWidth(innerButtonRef.current);
        const resizeObserver = new ResizeObserver(() => applyWidth(innerButtonRef.current));
        resizeObserver.observe(innerButtonRef.current);
        return () => {
            resizeObserver.disconnect();
        }
    }, [innerButton, innerButtonRef])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        switch (type) {
            case "number":
                return onChange(Number(e.target.value));
            case "text":
                return onChange(e.target.value);
            case "date":
                return onChange(new Date(e.target.value));
        }
    }

    return (
        <div className={s.container} style={{ width }}>
            {!!label
                ? <label
                    className={s.label}
                    style={{ width: labelWidth }}
                    htmlFor={uuid}
                >
                    {label}
                </label>
                : null
            }
            <div
                className={s['input-wrapper']}
                onMouseEnter={() => !focused && setHovered(true)}
                onMouseLeave={() => setHovered(false)}
            >
                {bgWidth !== null
                    ? <RoughSVG
                        className={s.background}
                        options={{
                            roughness: 2,
                            seed: 1,
                            strokeWidth: 1,
                            bowing: 0,
                            fillWeight: 0
                        }}
                    >
                        <svg
                            viewBox={`0 0 ${bgWidth} 32`}
                            overflow='visible'
                            xmlns="http://www.w3.org/2000/svg"
                            width={bgWidth}
                            height={32}
                            color={`var(--${focused ? 'accent' : hovered ? 'accent-1' : invalid ? 'danger' : 'stroke'})`}
                            stroke={'currentColor'}
                            fill={'var(--bg)'}
                        >
                            <path
                                strokeWidth={2}
                                d={`M 0 ${BORDER_RADIUS} Q 0 0 ${BORDER_RADIUS} 0 L ${bgWidth - BORDER_RADIUS} 0 Q ${bgWidth} 0 ${bgWidth} ${BORDER_RADIUS} L ${bgWidth} ${32 - BORDER_RADIUS} Q ${bgWidth} ${32} ${bgWidth - BORDER_RADIUS} ${32} L ${BORDER_RADIUS} ${32} Q 0 ${32} 0 ${32 - BORDER_RADIUS} L 0 ${BORDER_RADIUS} 'Z'`}
                            />
                        </svg>
                    </RoughSVG>
                    : null
                }
                <input
                    id={uuid}
                    ref={ref}
                    className={`${s.input} ${invalid ? s.invalid : ''}`}
                    type={type}
                    placeholder={placeholder}
                    value={type === 'date' ? new Date(value).toDateString() : value}
                    onChange={handleChange}
                    onFocus={() => { setFocused(true); setHovered(false) }}
                    onBlur={() => setFocused(false)}
                    style={{ paddingRight: (innerPadding ?? 0) + 16 }}
                />
                {innerButton
                    ? <div
                        ref={innerButtonRef}
                        className={`${s['inner-button']} ${hovered && s.hover} ${focused && s.focus}`}
                    >
                        <RoughSVG
                            options={{
                                roughness: 2,
                                seed: 1,
                                strokeWidth: 1,
                                bowing: 0,
                                fillWeight: 0
                            }}
                        >
                            <svg
                                viewBox="0 0 2 32"
                                overflow='visible'
                                width={2}
                                height={32}
                                color={`var(--${focused ? 'accent' : hovered ? 'accent-1' : invalid ? 'danger' : 'stroke'})`}
                                stroke="currentColor"
                                fill="currentColor"
                            >
                                <path strokeWidth={2} d="M 0 0 L 0 32 Z" />
                            </svg>
                        </RoughSVG>
                        {innerButton}
                    </div>
                    : null
                }
            </div>
        </div>
    )
}