import { useEffect, useState } from 'react';

import { THEMES } from '../themes';


export interface Themes {
    dark: Theme;
    light: Theme;
    // vladCheckanin: Theme;
}

export type AvailableColors = keyof Theme | 'transparent';

interface Theme {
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
}

export const useTheme = () => {
    const [currentTheme, setCurrentTheme] = useState<keyof Themes>('light');

    useEffect(() => {
        const applySystemScheme = (e: MediaQueryListEvent | MediaQueryList) => setCurrentTheme(e.matches ? 'dark' : 'light');
        const systemTheme = window.matchMedia('(prefers-color-scheme:dark)')
        applySystemScheme(systemTheme)
        systemTheme.addEventListener('change', applySystemScheme);
    }, [])

    return {
        type: currentTheme,
        theme: THEMES[currentTheme]
    };
}