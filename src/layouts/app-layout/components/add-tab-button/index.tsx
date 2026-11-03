import React, { useState } from 'react';

import { RoughSurface } from '@components/rough-surface';
import { PlusIcon } from '@icons/plus-icon';

import s from './styles.module.scss';


type Props = {
    onClick?: () => void;
}

export const AddTabButton: React.FC<Props> = ({ onClick }) => {
    const [plusRandom, setPlusRandom] = useState<('focus' | 'hover')[]>([]);

    const togglePlusRandom = (type: 'focus' | 'hover') => {
        setPlusRandom(p => p.includes(type) ? p.filter(t => t !== type) : [...p, type]);
    }

    return (
        <RoughSurface
            baseSize={{ width: 32, height: 32 }}
            states={{
                normal: {
                    fill: 'transparent',
                    stroke: 'transparent'
                }
            }}
            renderPath={'circle'}
            on={{
                hovered: () => togglePlusRandom('hover'),
                unhovered: () => togglePlusRandom('hover'),
                focused: () => togglePlusRandom('focus'),
                blured: () => togglePlusRandom('focus'),
                click: () => onClick?.()
            }}
            contentClassName={s['plus-icon']}
        >
            <PlusIcon randomSeed={!!plusRandom.length} />
        </RoughSurface>
    )
}