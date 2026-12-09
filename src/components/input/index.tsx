import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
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
    innerText?: string;
    innerButton?: React.ReactNode;
    inputClassName?: string;
    inputStyles?: React.CSSProperties;
    onBlur?: () => void;
    onFocus?: () => void;
}

type OnValue<T = string> = {
    value: T;
    onChange: (value: T) => void;
}

type TextProps = { type: 'text'; } & OnValue;

type NumberProps = { type: 'number' } & OnValue<number> & {
    min?: number;
    step?: number;
    max?: number;
};

type DateProps = { type: 'date' } & OnValue<Date>;

type Props = CommonProps & (TextProps | NumberProps | DateProps);

const BORDER_RADIUS = 12;
const INPUT_HEIGHT = 48;

export const Input: React.FC<Props> = (props: Props) => {
    const {
        type,
        invalid = false,
        label,
        placeholder,
        value,
        onChange,
        innerText,
        labelWidth,
        width,
        innerButton,
        inputClassName,
        inputStyles,
        onBlur,
        onFocus
    } = props;

    const wrapperRef = useRef<HTMLDivElement>(null);
    const innerTextRef = useRef<HTMLDivElement>(null);

    const [bgWidth, setBgWidth] = useState<number | null>(null);
    const [innerPadding, setInnerPadding] = useState<number | null>(null);
    const [focused, setFocused] = useState(false);
    const [hovered, setHovered] = useState(false);

    const uuid = useMemo(() => v4(), []);

    useLayoutEffect(() => {
        if (!wrapperRef.current) return;
        const updateWidth = (width: number) => setBgWidth(width);
        const observer = new ResizeObserver(([entry]) => updateWidth(entry.borderBoxSize[0].inlineSize));
        observer.observe(wrapperRef.current);
        return () => observer.disconnect();
    }, [wrapperRef]);

    useEffect(() => {
        if (!innerText && !innerButton) return setInnerPadding(null);
        if (!innerTextRef.current) return setInnerPadding(null);
        const applyWidth = (el: HTMLDivElement | null) => {
            if (!el) return setInnerPadding(null);
            setInnerPadding(el.getBoundingClientRect().width);
        }
        applyWidth(innerTextRef.current);
        const resizeObserver = new ResizeObserver(() => applyWidth(innerTextRef.current));
        resizeObserver.observe(innerTextRef.current);
        return () => resizeObserver.disconnect();
    }, [innerText, innerButton, innerTextRef])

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
                    {label}:
                </label>
                : null
            }
            <div
                ref={wrapperRef}
                className={s['input-wrapper']}
                onMouseEnter={() => !focused && setHovered(true)}
                onMouseLeave={() => setHovered(false)}
            >
                {bgWidth !== null
                    ? <RoughSVG
                        key={bgWidth}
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
                            viewBox={`0 0 ${bgWidth} ${INPUT_HEIGHT}`}
                            overflow='visible'
                            xmlns="http://www.w3.org/2000/svg"
                            width={bgWidth}
                            height={INPUT_HEIGHT}
                            color={`var(--${focused ? 'accent' : hovered ? 'gray-1' : invalid ? 'danger' : 'stroke'})`}
                            stroke={'currentColor'}
                            fill={'var(--bg)'}
                        >
                            <path
                                strokeWidth={2}
                                d={`M 0 ${BORDER_RADIUS} Q 0 0 ${BORDER_RADIUS} 0 L ${bgWidth - BORDER_RADIUS} 0 Q ${bgWidth} 0 ${bgWidth} ${BORDER_RADIUS} L ${bgWidth} ${INPUT_HEIGHT - BORDER_RADIUS} Q ${bgWidth} ${INPUT_HEIGHT} ${bgWidth - BORDER_RADIUS} ${INPUT_HEIGHT} L ${BORDER_RADIUS} ${INPUT_HEIGHT} Q 0 ${INPUT_HEIGHT} 0 ${INPUT_HEIGHT - BORDER_RADIUS} L 0 ${BORDER_RADIUS} Z`}
                            />
                        </svg>
                    </RoughSVG>
                    : null
                }
                <input
                    id={uuid}
                    className={`${s.input} ${invalid ? s.invalid : ''} ${inputClassName}`}
                    type={type}
                    placeholder={placeholder}
                    value={type === 'date' ? new Date(value).toDateString() : value}
                    onChange={handleChange}
                    onFocus={() => { setFocused(true); setHovered(false); onFocus?.(); }}
                    onBlur={() => { setFocused(false); onBlur?.(); }}
                    style={{ paddingRight: (innerPadding ?? 0) + 16, ...inputStyles ?? {} }}
                    min={type === 'number' ? props.min : undefined}
                    step={type === 'number' ? props.step : undefined}
                    max={type === 'number' ? props.max : undefined}
                />
                {innerText
                    ? <div
                        ref={innerTextRef}
                        className={`${s['inner-text']} ${hovered && s.hover} ${focused && s.focus}`}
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
                                viewBox={`0 0 2 ${INPUT_HEIGHT}`}
                                overflow='visible'
                                width={2}
                                height={INPUT_HEIGHT}
                                color={`var(--${focused ? 'accent' : hovered ? 'accent-1' : invalid ? 'danger' : 'stroke'})`}
                                stroke="currentColor"
                                fill="currentColor"
                            >
                                <path strokeWidth={2} d={`M 0 0 L 0 ${INPUT_HEIGHT} Z`} />
                            </svg>
                        </RoughSVG>
                        {innerText}
                    </div>
                    : null
                }
                {innerButton && !innerText
                    ? <div
                        ref={innerTextRef}
                        className={s['inner-button']}
                    >
                        {innerButton}
                    </div>
                    : null
                }
            </div>
        </div>
    )
}