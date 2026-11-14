import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

import { THEMES } from './config';


interface Theme {
    colors: {
        'bg': string;
        'accent': string;
        'accent-1': string;
        'stroke': string;
        'stroke-1': string;
        'gray': string;
        'gray-1': string;
        'gray-2': string;
        'warning': string;
        'danger': string;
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

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export const useTheme = (): ThemeContextValue => {
    const context = useContext(ThemeContext);

    if (!context) throw new Error("useTheme может использоваться только внутри ThemeProvider");

    return context;
}