import { Home } from 'react-feather';
import { RoughSVG } from 'react-rough-fiber';

import { useTheme } from '../hooks/useTheme';
import { IconProps } from './types';


export const HomeIcon: React.FC<IconProps> = ({ size = 32 }) => {
    const { type, theme: { stroke } } = useTheme();

    if (['dark', 'light'].includes(type)) return (
        <RoughSVG
            containerType='div'
            className='app-rough-icon'
            style={{ width: size, height: size }}
            options={{
                roughness: 1,
                bowing: 10,
                seed: 2,
                dashOffset: 1,
                dashGap: 0.5,
                hachureGap: 2,
            }}
        >
            <Home color={stroke} size={size} />
        </RoughSVG>
    )
}