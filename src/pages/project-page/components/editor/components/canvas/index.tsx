import React from 'react';

import { hexToRGB, useTheme } from '@themes';

import s from './styles.module.scss';


export const EditorCanvas: React.FC = () => {
    const { theme } = useTheme();

    const rgbBG = hexToRGB(theme.colors.bg);
    return (
        <div className={s.container}>
            <svg
                className={s.grid}
                xmlns='http://www.w3.org/2000/svg'
                style={{ background: rgbBG ? `rgba(${rgbBG.r}, ${rgbBG.g}, ${rgbBG.b}, 0.7)` : undefined }}
            >
                <defs>
                    <pattern
                        id='editor-grid-small'
                        width='24'
                        height='24'
                        patternUnits='userSpaceOnUse'
                    >
                        <path
                            d='M 24 0 L 0 0 0 24'
                            fill='none'
                            stroke='var(--stroke)'
                            strokeWidth='0.5'
                            opacity='0.1'
                        />
                    </pattern>

                    <pattern
                        id='editor-grid-large'
                        width='120'
                        height='120'
                        patternUnits='userSpaceOnUse'
                    >
                        <rect
                            width='120'
                            height='120'
                            fill='url(#editor-grid-small)'
                        />
                        <path
                            d='M 120 0 L 0 0 0 120'
                            fill='none'
                            stroke='var(--stroke)'
                            strokeWidth='1'
                            opacity='0.15'
                        />
                    </pattern>
                </defs>

                <rect
                    width='100%'
                    height='100%'
                    fill='url(#editor-grid-large)'
                />
            </svg>

            <div className={s.hint}>
                <span>Рабочая область Axion</span>
                <span>Выберите инструмент для начала работы</span>
            </div>
        </div>
    );
};  