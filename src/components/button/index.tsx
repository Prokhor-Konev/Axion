import React, { CSSProperties } from 'react';

import { RoughSurface } from '@components/rough-surface';
import { Text } from '@components/text';

import s from './styles.module.scss';


type Props = {
    type?: 'primary' | 'secondary';
    color?: 'accent' | 'danger' | 'warning' | 'stroke';
    children?: React.ReactNode;
    onClick?: () => void;
    style?: CSSProperties;
    className?: string;
    contentClassName?: string;
    width?: number;
    height?: 32 | 40 | 48;
}


export const Button: React.FC<Props> = ({
    children,
    color = 'accent',
    type = 'primary',
    onClick,
    style,
    className,
    contentClassName,
    width,
    height = 32
}) => {
    return (
        <RoughSurface
            renderPath='rect'
            padding={'0 16px'}
            on={{ click: onClick }}
            rough={{
                fillWeight: type === 'primary' ? 1 : 0
            }}
            style={{ whiteSpace: 'nowrap', ...style ?? {} }}
            baseSize={{ width: width || 0, height }}
            states={{
                normal: {
                    color: type !== 'secondary' ? 'stroke' : color,
                    fill: color,
                    stroke: color
                },
                hover: {
                    color: type !== 'secondary' ? 'stroke' : color,
                    fill: color,
                    stroke: color,
                },
                focused: {
                    color: type !== 'secondary' ? 'stroke' : color,
                    fill: color,
                    stroke: color,
                }
            }}
            className={`${s.button} ${className}`}
            contentClassName={contentClassName}
            needFocus
        >
            <Text borderColor={type === 'primary' ? 'bg' : 'transparent'}>{children}</Text>
        </RoughSurface>
    )
}