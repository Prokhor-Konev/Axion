import React from 'react';

import { RoughSurface } from '@components/rough-surface';

import { EditorCanvas } from './components/canvas';
import s from './styles.module.scss';


export const Editor: React.FC = () => {
    return (
        <div className={s.container}>
            <EditorCanvas />

            <div className={s.toolbar}>
                <RoughSurface
                    renderPath='rect'
                    needHover={false}
                    baseSize={{width: 256, height: 64}}
                    states={{
                        normal: {
                            fill: 'bg-2',
                            stroke: 'stroke'
                        }
                    }}
                    padding={0}
                    className={s['toolbar-surface']}
                    contentClassName={s['toolbar-content']}
                >
                    Панель инструментов
                </RoughSurface>
            </div>
        </div>
    );
};