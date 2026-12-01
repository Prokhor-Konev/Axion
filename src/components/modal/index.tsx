import React, { useEffect, useRef, useState } from 'react';

import { Button } from '@components/button';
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
    submit: ModalButtonProps;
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
    const [closeHover, setCloseHover] = useState(false);
    const [closeFocus, setCloseFocus] = useState(false);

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
            <div className={s.backdrop} style={{ zIndex: zIndex }} />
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
                        <div
                            className={s['close-button']}
                            tabIndex={0}
                            onFocus={() => setCloseFocus(true)}
                            onBlur={() => setCloseFocus(false)}
                            onPointerEnter={() => setCloseHover(true)}
                            onPointerLeave={() => setCloseHover(false)}
                            onClick={() => props.cancel.onClick?.()}
                        >
                            <Icon
                                type='caption-close'
                                size={24}
                                color={closeHover || closeFocus ? 'var(--accent)' : 'var(--stroke)'}
                                style={{
                                    transform: closeHover || closeFocus ? 'scale(1.2)' : undefined
                                }}
                                randomSeed={closeHover || closeFocus}
                            />
                        </div>
                    </div>
                    <div className={`${s.content} ${!content && !!description ? s['description'] : ''}`}>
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
        </>
    )
}