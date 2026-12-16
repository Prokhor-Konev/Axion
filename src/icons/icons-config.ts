import React from 'react';
import {
    AlertTriangle, ArrowLeft, ArrowRight, BarChart2, CheckCircle, ChevronDown, Cpu, Edit2,
    ExternalLink, Grid, Home, Icon, Info, List, Maximize, Minimize, Minus, MousePointer, Package,
    Plus, Save, Scissors, Search, Trash2, X, XCircle, ZoomIn, ZoomOut
} from 'react-feather';

import appLogoDark from '@assets/logos/app-logo-dark.svg';
import appLogoLight from '@assets/logos/app-logo-light.svg';
import { Themes } from '@themes';

import { BarIcon } from './icons-svgs/BarIcon';
import { DistributedLoadIcon } from './icons-svgs/DistributedLoad';
import { ForceIcon } from './icons-svgs/ForceIcon';
import { SortAscending } from './icons-svgs/SortAscending';
import { SupportIcon } from './icons-svgs/SupportIcon';
import { ZoomCancelIcon } from './icons-svgs/ZoomCancel';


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
    'app-logo': { dark: appLogoDark, light: appLogoLight },
    'search': { dark: Search, light: Search },
    'open-tab': { dark: ExternalLink, light: ExternalLink },
    'trash': { dark: Trash2, light: Trash2 },
    'edit': { dark: Edit2, light: Edit2 },
    'info': { dark: Info, light: Info },
    'error': { dark: XCircle, light: XCircle },
    'warning': { dark: AlertTriangle, light: AlertTriangle },
    'success': { dark: CheckCircle, light: CheckCircle },
    'arrow-down': { dark: ChevronDown, light: ChevronDown },
    'cursor': { dark: MousePointer, light: MousePointer },
    'bar': { dark: BarIcon, light: BarIcon },
    'support': { dark: SupportIcon, light: SupportIcon },
    'force': { dark: ForceIcon, light: ForceIcon },
    'distributed-load': { dark: DistributedLoadIcon, light: DistributedLoadIcon },
    'divide': { dark: Scissors, light: Scissors },
    'zoom-in': { dark: ZoomIn, light: ZoomIn },
    'zoom-out': { dark: ZoomOut, light: ZoomOut },
    'reset-zoom': { dark: ZoomCancelIcon, light: ZoomCancelIcon },
    'save': { dark: Save, light: Save },
    'arrow-left': { dark: ArrowLeft, light: ArrowLeft },
    'arrow-right': { dark: ArrowRight, light: ArrowRight },
    'model': { dark: Package, light: Package },
    'results': { dark: BarChart2, light: BarChart2 },
    'solve': { dark: Cpu, light: Cpu }
} satisfies ConfigType<string>

export type AvailableIcons = keyof typeof CONFIG;

export type IconsConfigType = ConfigType<AvailableIcons>;

export const ICONS_CONFIG: IconsConfigType = CONFIG; 