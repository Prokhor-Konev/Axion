import React from 'react';

import { AvailableColors, useTheme } from '@themes';


type Props = {
    className?: string;
    style?: React.CSSProperties;
    children: React.ReactNode;
    size?: 'xs' | 'sm' | 'base' | 'lg' | 'xl';
    borderColor: AvailableColors;
}

export const Text: React.FC<Props> = ({ children, className, style, size = 'base', borderColor }) => {
    const { theme } = useTheme();

    return (
        <span
            style={{
                fontSize: `var(--${size})`,
                textShadow: borderColor === 'transparent'
                    ? undefined
                    : [
                        `2px 0 ${theme.colors[borderColor]}`,
                        `-2px 0 ${theme.colors[borderColor]}`,
                        `0 2px ${theme.colors[borderColor]}`,
                        `0 -2px ${theme.colors[borderColor]}`,
                        `1px 1px ${theme.colors[borderColor]}`,
                        `-1px -1px ${theme.colors[borderColor]}`,
                        `1px -1px ${theme.colors[borderColor]}`,
                        `-1px 1px ${theme.colors[borderColor]}`,
                    ].join(', '),   
                ...style
            }}
            className={className}
        >
            {children}
        </span>
    )
}