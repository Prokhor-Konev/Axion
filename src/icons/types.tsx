import { CSSProperties } from 'react';

import { AvailableColors } from '@themes';

import { AvailableIcons } from './icons-config';


export interface IconProps {
    type: AvailableIcons;
    /** Размер иконки. По умолчанию: `32px` */
    size?: number;
    /** Цвет иконки. По умолчанию: `var(--stroke)` */
    color?: string;
    /** Флаг анимации случайных линий. По умолчанию: `false` */
    randomSeed?: boolean;
    /** Интервал между случайными линиями. Работает только при `randomSeed: true`. По умолчанию: `200` */
    randomSeedInterval?: number;
    /** Цвет обводки иконки (По умолчанию: `transparent`) */
    borderColor?: AvailableColors;
    /** Стили для иконки */
    style?: CSSProperties
}