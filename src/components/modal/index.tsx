import React, { useEffect, useRef, useState } from 'react';

import { Button } from '@components/button';
import { IconButton } from '@components/icon-button';
import { MotionDiv } from '@components/motion-div';
import { RoughSurface } from '@components/rough-surface';
import { AvailableIcons } from '@icons/icons-config';
import { Icon } from '@icons/index';

import s from './styles.module.scss';


export type ModalButtonProps = {
    title: string;
    onClick?: () => void;
}

type CommonModalProps = {
    /** Тип модального окна. По умолчанию: 'info', доступно 'custom' */
    type?: 'info' | 'custom';
    /** Заголовок модального окна */
    title: string;
    /** Настройки кнопки отмены */
    cancel: ModalButtonProps;
    /** Настройки кнопки отправки */
    submit: ModalButtonProps & {
        /** Автоматическое закрытие при нажатии. По умолчанию `true` */
        autoClose?: boolean;
    };
    /** Описание модального окна (без контента) */
    description?: React.ReactNode;
    /** Контент модального окна (без описания) */
    content?: React.ReactNode;
}

type InfoModalProps = {
    type: 'info';
}

type CustomModalProps = {
    type: 'custom';
    icon?: AvailableIcons;
}

export type ModalProps = CommonModalProps & (InfoModalProps | CustomModalProps);

type Props = ModalProps & {
    open: boolean;
    zIndex: number;
}

const MAX_MODAL_HEIGHT = 420;

export const Modal: React.FC<Props> = (props) => {
    const { type, title, submit, cancel, open, content, description, zIndex } = props;

    const containerRef = useRef<HTMLDivElement>(null);

    const [height, setHeight] = useState<number | null>(null);

    useEffect(() => {
        if (!containerRef.current || !open) return;
        const observer = new ResizeObserver(([entry]) => (
            setHeight(Math.min(entry.contentRect.height, MAX_MODAL_HEIGHT))
        ))
        observer.observe(containerRef.current);
        return () => observer.disconnect();
    }, [open, containerRef])

    if (!open) return null;

    return (
        <>
            <div
                className={s.backdrop}
                style={{ zIndex: zIndex }}
                onClick={() => props.cancel.onClick?.()}
            />
            <MotionDiv>
                <RoughSurface
                    className={s.surface}
                    renderPath={'rect'}
                    needHover={false}
                    style={{ zIndex: zIndex + 1, height: !height ? 'fit-content' : height }}
                    states={{ normal: { fill: 'bg-2', stroke: 'stroke' } }}
                    rough={{ roughness: 3, bow: 3 }}
                >
                    <div
                        className={s.container}
                        ref={containerRef}
                        style={{ height: !height ? 'fit-content' : height }}
                    >
                        <div className={s.header}>
                            <div className={s['header-info']}>
                                {type === 'info' || props.icon
                                    ? <div className={s.icon}>
                                        <Icon
                                            type={type === 'info' ? 'trash' : props.icon!}
                                            color='var(--accent)'
                                            size={32}
                                        />
                                    </div>
                                    : null
                                }
                                <div className={s.title}>{title}</div>
                            </div>
                            <IconButton
                                iconType='caption-close'
                                iconSize={24}
                                size={24}
                                onClick={() => props.cancel.onClick?.()}
                                base={{
                                    fill: 'transparent',
                                    stroke: 'transparent',
                                    iconColor: 'stroke'
                                }}
                                active={{
                                    fill: 'transparent',
                                    stroke: 'transparent',
                                    iconColor: 'accent',
                                    style: { transform: `scale(1.1)` }
                                }}
                            />
                        </div>
                        <div className={s.content}>
                            {content ?? description ?? null}
                        </div>
                        <div className={s.actions}>
                            <Button
                                color='stroke'
                                type='secondary'
                                style={{ background: 'none' }}
                                onClick={props.cancel.onClick}
                            >
                                {cancel.title}
                            </Button>
                            <Button
                                onClick={props.submit.onClick}
                            >
                                {submit.title}
                            </Button>
                        </div>
                    </div>
                </RoughSurface>
            </MotionDiv>
        </>
    )
}