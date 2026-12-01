import React, { useEffect, useMemo } from 'react';

import { IconButton } from '@components/icon-button';
import { MotionDiv } from '@components/motion-div';
import { RoughSurface } from '@components/rough-surface';
import { useProgress } from '@hooks/useProgress';
import { Icon } from '@icons/index';
import { Toast } from '@src/store/toasts.store';
import { hexToRGB, useTheme } from '@themes';

import s from './styles.module.scss';


type Props = {
    data: Toast;
    onClose: () => void;
}

const BASE_TOAST_DURATION = 5000;

export const ToastComponent: React.FC<Props> = ({ data, onClose }) => {
    const { theme } = useTheme();
    const progress = useProgress({ duration: data.duration || BASE_TOAST_DURATION });

    const toastColor = useMemo(() => {
        switch (data.type) {
            case 'info':
                return 'accent';
            case 'error':
                return 'danger';
            case 'success':
                return 'success';
            case 'warning':
                return 'warning';
        }
    }, [data.type])

    const rgb = useMemo(() => hexToRGB(theme.colors[toastColor]), [toastColor]);

    useEffect(() => {
        const id = setTimeout(() => onClose(), data.duration ?? BASE_TOAST_DURATION);
        return () => clearTimeout(id);
    }, [])

    return (
        <MotionDiv>
            <RoughSurface
                renderPath={'rect'}
                baseSize={{ width: 320, height: 56 }}
                states={{ normal: { fill: 'bg-2', stroke: toastColor } }}
                needHover={false}
            >
                <div
                    className={s.container}
                >
                    <div className={s['progress-background']}
                        style={{
                            background: rgb ? `linear-gradient(-90deg, rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.1) 80%, rgba(0,0,0,0) 100%)` : undefined,
                            right: -(1 - progress) * 320
                        }}
                    />
                    <div className={s['type-icon']}>
                        <Icon
                            type={data.type}
                            color={`var(--${toastColor})`}
                            size={32}
                        />
                    </div>
                    <div className={s.content}>
                        <div className={s.title}>{data.title}</div>
                        {data.description
                            ? <div className={s.description}>{data.description}</div>
                            : null
                        }
                    </div>
                    <div className={s['close-button']}>
                        <IconButton
                            iconType='caption-close'
                            iconSize={24}
                            base={{ iconColor: 'stroke', fill: 'transparent', stroke: 'transparent' }}
                            active={{ iconColor: toastColor, fill: 'transparent', stroke: 'transparent' }}
                            onClick={() => onClose()}
                        />
                    </div>
                </div>
            </RoughSurface>
        </MotionDiv>
    )
}