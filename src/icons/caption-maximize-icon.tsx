import { useEffect, useState } from 'react';
import { Maximize } from 'react-feather';
import { RoughSVG } from 'react-rough-fiber';

import { useTheme } from '../hooks/useTheme';
import { IconProps } from './types';


export const CaptionMaximizeIcon: React.FC<IconProps> = ({ size = 24, randomSeed, color, randomSeedInterval }) => {
    const { type, theme: { stroke } } = useTheme();
    const [seed, setSeed] = useState(2);

    useEffect(() => {
        if (!randomSeed) return;
        const intervalId = setInterval(() => setSeed(Math.random() * 2 ** 31), randomSeedInterval ?? 200)
        return () => clearInterval(intervalId);
    }, [randomSeed])

    if (['dark', 'light'].includes(type)) return (
        <RoughSVG
            containerType='div'
            className='app-rough-icon'
            style={{ width: size, height: size }}
            options={{
                roughness: 1,
                bowing: 2,
                seed
            }}
        >
            <Maximize color={color ?? stroke} size={size} />
        </RoughSVG>
    )
}