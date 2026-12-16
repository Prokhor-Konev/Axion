
import { clamp } from 'lodash';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { RoughSVG } from 'react-rough-fiber';
import { v4 } from 'uuid';

import s from './styles.module.scss';


type CommonProps = {
    label?: string;
    labelWidth?: string | number;
    width?: string | number;
    type?: 'text' | 'number' | 'date';
    layout?: 'vertical' | 'horizontal';
    placeholder?: string;
    invalid?: boolean;
    innerText?: string;
    innerButton?: React.ReactNode;
    inputClassName?: string;
    inputStyles?: React.CSSProperties;
    onBlur?: () => void;
    onFocus?: () => void;
    readonly?: boolean;
};

type OnValue<T = string> = {
    value: T;
    onChange: (value: T) => void;
};

type TextProps = { type: 'text' } & OnValue<string>;

type NumberProps = {
    type: 'number';
    min?: number;
    step?: number;
    max?: number;
} & OnValue<number>;

type DateProps = { type: 'date' } & OnValue<Date>;

type Props = CommonProps & (TextProps | NumberProps | DateProps);

const BORDER_RADIUS = 12;
const INPUT_HEIGHT = 48;

const formatDate = (date: Date): string => {
    if (Number.isNaN(date.getTime())) return '';
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const parseNumber = (value: string): number | null => {
    if (!value.trim()) return null;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
};

const sanitizeNumberInput = (value: string): string => {
    return value
        .replace(/[eEуУеЕ]/g, 'e')
        .replace(/,/g, '.')
        .replace(/[^0-9e.+-]/g, '');
};

export const Input: React.FC<Props> = (props) => {
    const {
        type,
        invalid = false,
        label,
        layout = 'horizontal',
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
        onFocus,
        readonly
    } = props;

    const wrapperRef = useRef<HTMLDivElement>(null);
    const innerTextRef = useRef<HTMLDivElement>(null);
    const focusedRef = useRef(false);

    const [bgWidth, setBgWidth] = useState<number | null>(null);
    const [innerPadding, setInnerPadding] = useState<number | null>(null);
    const [focused, setFocused] = useState(false);
    const [hovered, setHovered] = useState(false);
    const [draft, setDraft] = useState(() => {
        if (type === 'date') return formatDate(value as Date);
        return String(value ?? '');
    });

    const uuid = useMemo(() => v4(), []);

    const externalValue = useMemo(() => {
        if (type === 'date') return formatDate(value as Date);
        return String(value ?? '');
    }, [type, value]);

    useEffect(() => {
        if (!focusedRef.current) setDraft(externalValue);
    }, [externalValue]);

    useLayoutEffect(() => {
        if (!wrapperRef.current) return;
        const observer = new ResizeObserver(([entry]) => setBgWidth(entry.borderBoxSize[0].inlineSize));
        observer.observe(wrapperRef.current);
        return () => observer.disconnect();
    }, []);

    useLayoutEffect(() => {
        if (!innerTextRef.current) return setInnerPadding(null);
        setInnerPadding(innerTextRef.current.getBoundingClientRect().width);
        const observer = new ResizeObserver(([entry]) => setInnerPadding(entry.borderBoxSize[0].inlineSize));
        observer.observe(innerTextRef.current);
        return () => observer.disconnect();
    }, [innerText, innerButton]);

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        let next = e.target.value;
        if (props.type === 'number') next = sanitizeNumberInput(next);
        setDraft(next);
        switch (type) {
            case 'text':
                onChange(next);
                break;
            case 'number': {
                const parsed = parseNumber(next);
                if (parsed !== null) {
                    const { min, max } = props;
                    onChange(clamp(parsed, min ?? -Infinity, max ?? Infinity));
                }
                break;
            }
            case 'date': {
                if (!next) return;
                const [year, month, day] = next.split('-').map(Number);
                const date = new Date(year, month - 1, day);
                if (date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day) onChange(date);
                break;
            }
        }
    }, [type, onChange]);

    const handleFocus = useCallback(() => {
        focusedRef.current = true;
        setFocused(true);
        setHovered(false);
        onFocus?.();
    }, [onFocus]);

    const handleBlur = useCallback(() => {
        focusedRef.current = false;
        setFocused(false);
        if (type === 'number') {
            const parsed = parseNumber(draft);
            if (parsed === null) setDraft(String(value ?? ''));
            else {
                const { min, max } = props;
                const clamped = clamp(parsed, min ?? -Infinity, max ?? Infinity);
                setDraft(String(clamped));

                if (clamped !== value) onChange(clamped);
            }
        }
        if (type === 'date') setDraft(externalValue);
        onBlur?.();
    }, [type, draft, value, props, onChange, onBlur, externalValue]);

    return (
        <div className={`${s.container} ${s[layout]}`} style={{ width }}>
            {!!label && (
                <label
                    className={s.label}
                    style={{ width: labelWidth }}
                    htmlFor={uuid}
                >
                    {label}:
                </label>
            )}

            <div
                ref={wrapperRef}
                className={s['input-wrapper']}
                onMouseEnter={() => !focused && setHovered(true)}
                onMouseLeave={() => setHovered(false)}
            >
                {bgWidth !== null && (
                    <RoughSVG
                        key={bgWidth}
                        className={s.background}
                        options={{
                            roughness: 2,
                            seed: 1,
                            strokeWidth: 1,
                            bowing: 0,
                            fillWeight: 0,
                        }}
                    >
                        <svg
                            viewBox={`0 0 ${bgWidth} ${INPUT_HEIGHT}`}
                            overflow="visible"
                            xmlns="http://www.w3.org/2000/svg"
                            width={bgWidth}
                            height={INPUT_HEIGHT}
                            color={`var(--${focused ? 'accent' : hovered ? 'gray-1' : invalid ? 'danger' : 'stroke'})`}
                            stroke="currentColor"
                            fill="var(--bg)"
                        >
                            <path
                                strokeWidth={2}
                                d={`
                                    M 0 ${BORDER_RADIUS}
                                    Q 0 0 ${BORDER_RADIUS} 0
                                    L ${bgWidth - BORDER_RADIUS} 0
                                    Q ${bgWidth} 0 ${bgWidth} ${BORDER_RADIUS}
                                    L ${bgWidth} ${INPUT_HEIGHT - BORDER_RADIUS}
                                    Q ${bgWidth} ${INPUT_HEIGHT} ${bgWidth - BORDER_RADIUS} ${INPUT_HEIGHT}
                                    L ${BORDER_RADIUS} ${INPUT_HEIGHT}
                                    Q 0 ${INPUT_HEIGHT} 0 ${INPUT_HEIGHT - BORDER_RADIUS}
                                    L 0 ${BORDER_RADIUS} Z
                                `}
                            />
                        </svg>
                    </RoughSVG>
                )}

                <input
                    id={uuid}
                    className={`${s.input} ${invalid ? s.invalid : ''} ${inputClassName ?? ''}`}
                    type={type === 'number' ? 'text' : type}
                    inputMode={type === 'number' ? 'decimal' : undefined}
                    placeholder={placeholder}
                    value={draft}
                    onChange={handleChange}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    style={{
                        paddingRight: (innerPadding ?? 0) + 16,
                        ...inputStyles,
                    }}
                    min={type === 'number' ? props.min : undefined}
                    step={type === 'number' ? props.step : undefined}
                    max={type === 'number' ? props.max : undefined}
                    readOnly={readonly}
                />

                {innerText && (
                    <div
                        ref={innerTextRef}
                        className={`${s['inner-text']} ${hovered ? s.hover : ''} ${focused ? s.focus : ''}`}
                    >
                        <RoughSVG
                            options={{
                                roughness: 2,
                                seed: 1,
                                strokeWidth: 1,
                                bowing: 0,
                                fillWeight: 0,
                            }}
                        >
                            <svg
                                viewBox={`0 0 2 ${INPUT_HEIGHT}`}
                                overflow="visible"
                                width={2}
                                height={INPUT_HEIGHT}
                                color={`var(--${focused ? 'accent' : hovered ? 'accent-1' : invalid ? 'danger' : 'stroke'})`}
                                stroke="currentColor"
                                fill="currentColor"
                            >
                                <path
                                    strokeWidth={2}
                                    d={`M 0 0 L 0 ${INPUT_HEIGHT} Z`}
                                />
                            </svg>
                        </RoughSVG>
                        {innerText}
                    </div>
                )}

                {innerButton && !innerText && (
                    <div
                        ref={innerTextRef}
                        className={s['inner-button']}
                    >
                        {innerButton}
                    </div>
                )}
            </div>
        </div>
    );
};
