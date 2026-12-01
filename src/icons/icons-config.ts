import React from 'react';
import {
    AlertTriangle, CheckCircle, ChevronDown, Edit2, ExternalLink, Grid, Home, Icon, Info, List,
    Maximize, Minimize, Minus, Plus, Search, Trash2, X, XCircle
} from 'react-feather';

import { Themes } from '@themes';

import { SortAscending } from './icons-svgs/SortAscending';


type CommonConfigItem = Record<keyof Themes, Icon | string | React.FC> & { type?: 'ant' | 'feather' | 'path' };

type ConfigType<T extends string> = Record<T, Partial<CommonConfigItem>>

const CONFIG = {
    'caption-close': { dark: X, light: X },
    'caption-maximize': { dark: Maximize, light: Maximize },
    'caption-minimize': { dark: Minus, light: Minus },
    'caption-restore': { dark: Minimize, light: Minimize },
    'home': { dark: Home, light: Home },
    'plus': { dark: Plus, light: Plus },
    'grid': { dark: Grid, light: Grid },
    'list': { dark: List, light: List },
    'sort-asc': { dark: SortAscending, light: SortAscending },
    'app-logo': { dark: 'logos/app-logo-dark.svg', light: 'logos/app-logo-light.svg' },
    'search': { dark: Search, light: Search },
    'open-tab': { dark: ExternalLink, light: ExternalLink },
    'trash': { dark: Trash2, light: Trash2 },
    'edit': { dark: Edit2, light: Edit2 },
    'info': { dark: Info, light: Info },
    'error': { dark: XCircle, light: XCircle },
    'warning': { dark: AlertTriangle, light: AlertTriangle },
    'success': { dark: CheckCircle, light: CheckCircle },
    'arrow-down': { dark: ChevronDown, light: ChevronDown }
} satisfies ConfigType<string>

export type AvailableIcons = keyof typeof CONFIG;

export type IconsConfigType = ConfigType<AvailableIcons>;

export const ICONS_CONFIG: IconsConfigType = CONFIG; 