import { AnimatePresence } from 'motion/react';
import React, { useEffect, useRef, useState } from 'react';

import { MotionDiv } from '@components/motion-div';
import { RoughSurface } from '@components/rough-surface';

import s from './styles.module.scss';


type Props = {
    title: string;
    children: React.ReactElement<React.HTMLAttributes<HTMLElement>>;
    className?: string;
    position?: 'left' | 'top' | 'right' | 'bottom';
}

const ENTER_TIMEOUT = 300;
const LEAVE_TIMEOUT = 100;

export const Tooltip: React.FC<Props> = ({ title, children, className, position = 'bottom' }) => {
    const child = React.Children.only(children);

    const enterTimeout = useRef<number | null>(null);
    const leaveTimeout = useRef<number | null>(null);

    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => () => clearTimeouts())

    const clearTimeouts = () => {
        if (enterTimeout.current) clearTimeout(enterTimeout.current);
        if (leaveTimeout.current) clearTimeout(leaveTimeout.current);
        enterTimeout.current = null;
        leaveTimeout.current = null;
    }

    const handleShow = () => {
        clearTimeouts();
        enterTimeout.current = setTimeout(() => setIsVisible(true), ENTER_TIMEOUT);
    }

    const handleHide = () => {
        clearTimeouts();
        leaveTimeout.current = setTimeout(() => setIsVisible(false), LEAVE_TIMEOUT);
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Escape' && isVisible) setIsVisible(false);
    }

    return (
        <div className={`${s.container} ${className}`}>
            {React.cloneElement(child, {
                onPointerEnter: e => {
                    handleShow();
                    child.props.onPointerEnter?.(e);
                },
                onPointerLeave: e => {
                    handleHide();
                    child.props.onPointerLeave?.(e);
                },
                onKeyDown: e => {
                    handleKeyDown(e);
                    child.props.onKeyDown?.(e);
                },
                onFocus: e => {
                    handleShow();
                    child.props.onFocus?.(e);
                },
                onBlur: e => {
                    handleHide();
                    child.props?.onBlur?.(e);
                }
            })}

            <AnimatePresence>
                {isVisible
                    ? <MotionDiv className={`${s.tooltip} ${s[position]}`}>
                        <RoughSurface
                            baseSize={{ width: 64, height: 24 }}
                            style={{ maxWidth: '100%' }}
                            renderPath={'rect'}
                            needHover={false}
                            padding={8}
                            states={{
                                normal: { fill: 'bg-2', stroke: 'accent', color: 'stroke' }
                            }}
                            contentClassName={s.content}
                        >
                            {title}
                        </RoughSurface>
                    </MotionDiv>
                    : null
                }
            </AnimatePresence>
        </div>
    )
}