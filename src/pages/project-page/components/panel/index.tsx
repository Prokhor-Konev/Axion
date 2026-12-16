import React from 'react';

import { PanelSetting, PanelType } from '@api/settings-api/types';
import { IconButton } from '@components/icon-button';
import { RoughSurface } from '@components/rough-surface';

import { PanelProject } from './panel-project';
import { PanelProperties } from './panel-properties';
import { PanelStructure } from './panel-structure';
import s from './styles.module.scss';


type Props = {
    data: PanelSetting;
    sideCount: number;
}

export const Panel: React.FC<Props> = ({ data, sideCount }) => {
    return (
        <RoughSurface
            renderPath={'rect'}
            needHover={false}
            states={{ normal: { fill: 'bg-2', stroke: 'stroke' } }}
            padding={0}
            contentClassName={s.surface}
            style={{
                height: '100%',
                maxHeight: `calc(${sideCount > 0 ? 100 / sideCount : 100}% - ${sideCount > 1 ? (16 * (sideCount - 1)) / sideCount : 0}px)`,
                alignItems: 'flex-start'
            }}
        >
            <RoughSurface
                renderPath={'rect-top-round'}
                baseSize={{ width: 320, height: 44 }}
                needHover={false}
                states={{ normal: { stroke: 'stroke' } }}
            >
                <div className={s.header}>
                    <div className={s.title}>{data.name}</div>
                    <div className={s['collapse-button']}>
                        <IconButton
                            iconType='arrow-down'
                            iconSize={32}
                            base={{
                                fill: 'transparent',
                                stroke: 'transparent',
                                iconColor: 'stroke',
                                style: { transform: `scale(1) rotate(${data.collapsed ? 0 : -180}deg)` }
                            }}
                            active={{
                                fill: 'transparent',
                                stroke: 'transparent',
                                iconColor: 'accent',
                                style: { transform: `scale(1.2) rotate(${data.collapsed ? 0 : -180}deg)` }
                            }}
                        />
                    </div>
                </div>
            </RoughSurface>
            <div className={s.content} tabIndex={-1}>
                {data.type === PanelType.PROJECT
                    ? <PanelProject />
                    : null
                }
                {data.type === PanelType.STRUCTURE
                    ? <PanelStructure />
                    : null
                }
                {data.type === PanelType.PROPERTIES
                    ? <PanelProperties />
                    : null
                }
            </div>
        </RoughSurface>
    )
}