import React, { createContext, useContext, useState } from 'react';

import { RoughSurface } from '@components/rough-surface';
import { Text } from '@components/text';

import s from './styles.module.scss';


type ContextType<T> = {
    value: T;
    onChange: (value: T) => void;
    disabled?: boolean;
}

type GroupProps<T> = {
    value: T;
    onChange: (value: T) => void;
    label?: string;
    children?: React.ReactNode;
    labelClassName?: string;
    className?: string;
    disabled?: boolean;
    layout?: 'horizontal' | 'vertical';
}

type ButtonProps<T> = {
    value: T;
    children?: React.ReactNode;
    className?: string;
}

const RadioContext = createContext<ContextType<any> | null>(null);

const RadioContextProvider = <T,>({ value, children }: React.PropsWithChildren<{ value: ContextType<T> }>) => {
    return <RadioContext.Provider value={value}>{children}</RadioContext.Provider>
}

const useRadioContext = <T,>() => {
    const ctx = useContext<ContextType<T> | null>(RadioContext);
    if (!ctx) throw new Error('Radio.Button не может быть использована вне Radio.Group');
    return ctx;
}

const RadioGroup = <T,>({ children, value, onChange, disabled, label, className, labelClassName, layout }: GroupProps<T>) => {
    return (
        <RadioContextProvider value={{ value, onChange, disabled }}>
            <div className={`${s.container} ${className}`}>
                {label
                    ? <Text borderColor='bg' size='base' className={`${s.label} ${labelClassName}`}>{label}:</Text>
                    : null
                }
                <div className={`${s.group} ${s[layout ?? 'vertical']}`}>{children}</div>
            </div>
        </RadioContextProvider>
    )
}

const RadioButton = <T,>({ value, children, className }: ButtonProps<T>) => {
    const { value: selected, onChange, disabled } = useRadioContext();
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    return (
        <div
            className={`${s.button} ${selected === value ? s.selected : ''} ${hovered || focused ? s.hovered : ''}`}
            onPointerEnter={() => setHovered(true)}
            onPointerLeave={() => setHovered(false)}
            onClick={() => onChange(value)}
        >
            <RoughSurface
                renderPath='circle'
                baseSize={{ width: 24, height: 24 }}
                needFocus={selected !== value && !disabled}
                needHover={false}
                states={{
                    normal: {
                        fill: 'transparent',
                        stroke: disabled
                            ? 'gray-1'
                            : selected !== value
                                ? hovered || focused ? 'gray-1' : 'stroke'
                                : 'accent',
                        randomSeed: hovered || focused
                    },
                    focused: { fill: 'transparent', stroke: 'gray-1', scale: 1, randomSeed: true }
                }}
                clickThrough
                on={{
                    focused: () => setFocused(true),
                    blured: () => setFocused(false)
                }}
            >
                <RoughSurface
                    renderPath='circle'
                    needHover={false}
                    baseSize={{ width: 8, height: 8 }}
                    clickThrough
                    states={{
                        normal: {
                            fill: selected !== value
                                ? hovered || focused ? 'gray-1' : 'transparent'
                                : disabled ? 'gray-1' : 'accent',
                            stroke: selected !== value
                                ? hovered || focused ? 'gray-1' : 'transparent'
                                : disabled ? 'gray-1' : 'accent',
                            randomSeed: (hovered || focused) && selected !== value
                        }
                    }}
                />
            </RoughSurface>
            <div className={`${s.label} ${className}`}>{children}</div>
        </div>
    )
}

export const Radio = {
    Group: RadioGroup,
    Button: RadioButton
}