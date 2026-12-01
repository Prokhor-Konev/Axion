import type React from "react";
import { useLayoutEffect, useState } from 'react';

import { Icon } from '@icons/index';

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
                <Icon
                    type="caption-minimize"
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
                <Icon type={!isMaximized ? 'caption-maximize' : 'caption-restore'}
                    randomSeed={hoveredCaption.includes('maximize')}
                    color={hoveredCaption.includes('maximize') ? 'var(--accent)' : 'var(--stroke)'}
                />
            </div>
            <div
                className={s['caption-button']}
                onMouseEnter={() => setCaptionHover("close", true)}
                onMouseLeave={() => setCaptionHover("close", false)}
                onClick={() => window.app.window.close()}
            >
                <Icon
                    type="caption-close"
                    randomSeed={hoveredCaption.includes('close')}
                    color={hoveredCaption.includes('close') ? 'var(--danger)' : 'var(--stroke)'}
                />
            </div>
        </div>
    )
}