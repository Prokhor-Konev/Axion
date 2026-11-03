import type React from "react";
import { useLayoutEffect, useState } from 'react';

import { CaptionCloseIcon } from '@icons/caption-close-icon';
import { CaptionMaximizeIcon } from '@icons/caption-maximize-icon';
import { CaptionMinimizeIcon } from '@icons/caption-minimize-icon';
import { CaptionRestoreIcon } from '@icons/caption-restore-icon';

import s from './styles.module.scss';

type CaptionButtons = 'minimize' | 'maximize' | 'close';

export const CaptionButtons: React.FC = () => {
    const [hoveredCaption, setHoveredCaption] = useState<CaptionButtons[]>([]);
    const [isMaximized, setIsMaximized] = useState(false);

    useLayoutEffect(() => {
        const checkMaximized = async () => {
            setIsMaximized(await window.app.window.isMaximized());
        }

        window.addEventListener('resize', checkMaximized);
        return () => window.removeEventListener('resize', checkMaximized);
    }, [])

    const setCaptionHover = (type: CaptionButtons, value: boolean) => setHoveredCaption(
        p => !value
            ? p.filter(t => t !== type)
            : p.includes(type) ? p : [...p, type]
    );
    
    return (
        <div className={s['caption-buttons']}>
            <div
                className={s['caption-button']}
                onMouseEnter={() => setCaptionHover("minimize", true)}
                onMouseLeave={() => setCaptionHover("minimize", false)}
                onClick={() => window.app.window.minimize()}
            >
                <CaptionMinimizeIcon
                    randomSeed={hoveredCaption.includes('minimize')}
                    color={hoveredCaption.includes('minimize') ? 'var(--accent)' : 'var(--stroke)'}
                />
            </div>
            <div
                className={s['caption-button']}
                onMouseEnter={() => setCaptionHover("maximize", true)}
                onMouseLeave={() => setCaptionHover("maximize", false)}
                onClick={() => window.app.window.toggleMaximize()}
            >
                {!isMaximized
                    ? <CaptionMaximizeIcon
                        randomSeed={hoveredCaption.includes('maximize')}
                        color={hoveredCaption.includes('maximize') ? 'var(--accent)' : 'var(--stroke)'}
                    />
                    : <CaptionRestoreIcon
                        randomSeed={hoveredCaption.includes('maximize')}
                        color={hoveredCaption.includes('maximize') ? 'var(--accent)' : 'var(--stroke)'}
                    />
                }
            </div>
            <div
                className={s['caption-button']}
                onMouseEnter={() => setCaptionHover("close", true)}
                onMouseLeave={() => setCaptionHover("close", false)}
                onClick={() => window.app.window.close()}
            >
                <CaptionCloseIcon
                    randomSeed={hoveredCaption.includes('close')}
                    color={hoveredCaption.includes('close') ? 'var(--accent)' : 'var(--stroke)'}
                />
            </div>
        </div>
    )
}