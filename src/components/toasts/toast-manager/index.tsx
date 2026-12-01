import { AnimatePresence } from 'motion/react';
import React, { useEffect } from 'react';
import { useShallow } from 'zustand/shallow';

import { useToastsStore } from '@src/store/toasts.store';

import { ToastComponent } from '../toast';
import s from './styles.module.scss';


const MAX_TOASTS_COUNT = 5;

export const ToastManager: React.FC = () => {
    const { queue, toasts, deleteToast, moveFromQueue } = useToastsStore(useShallow(s => ({ ...s })));

    useEffect(() => {
        if (toasts.length >= MAX_TOASTS_COUNT) return;
        if (!queue.length || !queue[0]) return;
        moveFromQueue(queue[0].id);
    }, [queue])

    const handleDelete = (id: string) => deleteToast(id);

    return (
        <div className={s.container}>

            <AnimatePresence mode='sync'>
                {toasts.map(t => (
                    <ToastComponent
                        key={t.id}
                        data={t}
                        onClose={() => handleDelete(t.id)}
                    />
                ))}
            </AnimatePresence>
        </div>
    )
}