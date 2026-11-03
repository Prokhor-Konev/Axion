export interface IconProps {
    /** Размер иконки. По умолчанию: `32px` */
    size?: number;
    /** Цвет иконки. По умолчанию: `var(--stroke)` */
    color?: string;
    /** Флаг анимации случайных линий. По умолчанию: `false` */
    randomSeed?: boolean;
    /** Интервал между случайными линиями. Работает только при `randomSeed: true`. По умолчанию: `200` */
    randomSeedInterval?: number;
}