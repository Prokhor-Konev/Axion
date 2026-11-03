import { useEffect, useMemo, useState } from 'react';
import { RoughSVG } from 'react-rough-fiber';

import { useTheme } from '../hooks/useTheme';
import { ICONS_CONFIG } from './icons-config';
import { IconProps } from './types';


export const Icon: React.FC<IconProps> = ({ type, borderColor = 'transparent', size = 24, randomSeed, color, randomSeedInterval }) => {
    const { type: themeType, theme } = useTheme();
    const [seed, setSeed] = useState(2);
    const icon = useMemo(() => {
        const configIcon = ICONS_CONFIG[type][themeType];
        if (!configIcon) return null;
        if (typeof configIcon === 'string') {
            return <img
                draggable={false}
                className='app-rough-icon'
                style={{ width: size, height: size, userSelect: 'none' }}
                src={import.meta.resolve(`/src/assets/${configIcon}`)}
                alt={configIcon}
            />
        }
        const IconComponent = configIcon;
        return <IconComponent color={color ?? theme.stroke} size={size} />
    }, [type, themeType, theme.stroke, color, size, randomSeed, randomSeedInterval])

    useEffect(() => {
        if (!randomSeed) return;
        const intervalId = setInterval(() => setSeed(Math.random() * 2 ** 31), randomSeedInterval ?? 200)
        return () => clearInterval(intervalId);
    }, [randomSeed])

    if (!icon) return 'Иконка не найдена';

    if (['dark', 'light'].includes(themeType)) return (
        <RoughSVG
            containerType='div'
            className='app-rough-icon'
            style={{
                width: size,
                height: size,
                filter: borderColor !== 'transparent'
                    ? [
                        `drop-shadow(1px 0 ${theme[borderColor]})`,
                        `drop-shadow(-1px 0 ${theme[borderColor]})`,
                        `drop-shadow(0 1px ${theme[borderColor]})`,
                        `drop-shadow(0 -1px ${theme[borderColor]})`,
                    ].join(' ')
                    : undefined,
                }}
            options={{
                roughness: 1,
                bowing: 2,
                seed
            }}
        >
            {icon}
        </RoughSVG>
    )
}