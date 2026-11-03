import { Home, Icon, Maximize, Minimize, Minus, Plus, X } from 'react-feather';

import { Themes } from '@hooks/useTheme';


type ConfigType<T extends string> = Record<T, Partial<Record<keyof Themes, Icon | string>>>

const CONFIG = {
    'caption-close': { dark: X, light: X },
    'caption-maximize': { dark: Maximize, light: Maximize },
    'caption-minimize': { dark: Minus, light: Minus },
    'caption-restore': { dark: Minimize, light: Minimize },
    'home': { dark: Home, light: Home },
    'plus': { dark: Plus, light: Plus },
    'app-logo': { dark: 'logos/app-logo-dark.svg', light: 'logos/app-logo-light.svg' }
} satisfies ConfigType<string>

export type AvailableIcons = keyof typeof CONFIG;

export type IconsConfigType = ConfigType<AvailableIcons>;

export const ICONS_CONFIG: IconsConfigType = CONFIG; 