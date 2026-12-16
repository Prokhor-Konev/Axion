import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useShallow } from 'zustand/shallow';

import { useSettingsStore } from '@src/store/settings.store';
import { DiagrammType } from '@store/editor-results.store';

import { THEMES } from './config';


export interface Theme {
    colors: {
        'bg': string;
        'bg-2': string;
        'accent': string;
        'accent-1': string;
        'stroke': string;
        'stroke-1': string;
        'gray': string;
        'gray-1': string;
        'gray-2': string;
        'warning': string;
        'danger': string;
        'success': string;
        'distributed': string;
        [DiagrammType.NX]: string;
        [DiagrammType.SIGMA_X]: string;
        [DiagrammType.UX]: string;
    },
    assets: {
        'home-background': string;
    }
}

export interface Themes {
    dark: Theme;
    light: Theme;
}

export type AvailableColors = keyof Theme['colors'] | 'transparent';

export type ThemeName = keyof Themes;

export interface ThemeContextValue {
    type: ThemeName;
    theme: Theme;
    setType: (key: ThemeName) => void;
    variables: React.CSSProperties;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export const ThemeProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
    const { config, initialized } = useSettingsStore(useShallow(state => ({ ...state })));

    const [type, setType] = useState<ThemeName>('light');

    const variables = useMemo(() => (
        Object.fromEntries(
            Object.entries(THEMES[type].colors).map(([key, value]) => [
                `--${key}`,
                value,
            ]),
        ) as React.CSSProperties
    ), [type]);

    const value = useMemo<ThemeContextValue>(() => ({
        type,
        theme: THEMES[type],
        setType,
        variables
    }), [type, variables])

    useEffect(() => {
        const media = window.matchMedia('(prefers-color-scheme:dark)')
        const applySystemScheme = (e: MediaQueryListEvent | MediaQueryList) => setType(e.matches ? 'dark' : 'light');
        applySystemScheme(media)
        media.addEventListener('change', applySystemScheme);
        return () => media.removeEventListener('change', applySystemScheme);
    }, [])

    useEffect(() => {
        if (!initialized) return;
        setType(config.theme);
    }, [config?.theme, initialized])

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export const useTheme = (): ThemeContextValue => {
    const context = useContext(ThemeContext);

    if (!context) throw new Error("useTheme может использоваться только внутри ThemeProvider");

    return context;
}

export const hexToRGB = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
        ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        }
        : null;
}