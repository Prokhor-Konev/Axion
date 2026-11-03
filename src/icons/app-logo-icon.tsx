
import type React from 'react';
import appLogoDark from '@assets/app-logo-dark.svg';
import appLogoLight from '@assets/app-logo-light.svg';

import { useTheme } from '../hooks/useTheme';
import { IconProps } from './types';


export const AppLogoIcon: React.FC<Pick<IconProps, 'size'>> = ({ size = 24 }) => {
    const { type } = useTheme();

    if (['dark', 'light'].includes(type)) return (
        <img
            draggable={false}
            className='app-rough-icon'
            style={{ width: size, height: size, userSelect: 'none' }}
            src={type === 'dark' ? appLogoDark : appLogoLight}
            alt='Логотип приложения'
        />
    )
}