import React from 'react';

import { RoughSurface } from '@components/rough-surface';
import { Text } from '@components/text';


type Props = {
    type?: 'primary' | 'secondary';
    color?: 'accent' | 'danger' | 'warning';
    children?: React.ReactNode;
    onClick?: () => void;
}


export const Button: React.FC<Props> = ({
    children,
    color = 'accent',
    type = 'primary',
    onClick
}) => {


    return (
        <RoughSurface
            renderPath='rect'
            padding={'0 16px'}
            on={{ click: onClick }}
            rough={{
                fillWeight: type === 'primary' ? 1 : 0
            }}
            style={{ whiteSpace: 'nowrap' }}
            baseSize={{ width: 0, height: 32 }}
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
                    scale: 1.1,
                    randomSeed: true
                },
                focused: {
                    color: type !== 'secondary' ? 'stroke' : color,
                    fill: color,
                    stroke: color,
                    scale: 1.1,
                    randomSeed: true
                }
            }}
        >
            <Text borderColor={type === 'primary' ? 'bg' : 'transparent'}>{children}</Text>
        </RoughSurface>
    )
}