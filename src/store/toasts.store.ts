import { v4 } from 'uuid';
import { useShallow } from 'zustand/shallow';

import { createStoreHook, DispatchApiErrorsType } from './create-store-hook';


export interface Toast {
    /** Идентификатор оповещения */
    id: string;
    /** Тип оповещения */
    type: 'info' | 'error' | 'success' | 'warning';
    /** Заголовок оповещения */
    title: string;
    /** Описание оповещения */
    description?: string;
    /** Длительность оповещения в мс. По умолчанию `3000` мс */
    duration?: number;
}

export const useToastsStore = createStoreHook<{
    toasts: Toast[];
    queue: Toast[];
    sendToast: (toast: Omit<Toast, 'id'>) => string;
    deleteToast: (id: string) => void;
    moveFromQueue: (id: string) => void;
}>()((set, get) => ({
    toasts: [],
    queue: [],
    sendToast: toast => {
        const id = v4();
        set(state => ({ queue: state.queue.concat([{ ...toast, id }]) }));
        return id;
    },
    deleteToast: id => set(state => ({
        queue: state.queue.filter(t => t.id !== id),
        toasts: state.toasts.filter(t => t.id !== id)
    })),
    moveFromQueue: id => {
        const existing = get().queue.find(t => t.id === id);
        if (!existing) return;
        get().deleteToast(id);
        set(state => ({ toasts: state.toasts.concat([{ ...existing }]) }));
    }
}), () => ({}));

export const useSendToast = () => {
    return useToastsStore(useShallow(s => s.sendToast));
}

export const dispatchErrors: DispatchApiErrorsType = (errors) => (Array.isArray(errors) ? errors : [errors])
    .forEach(e => useToastsStore.getState().sendToast({
        title: 'Ошибка',
        type: 'error',
        description: e.message
    }))

export const dispatchWarnings: DispatchApiErrorsType = (errors) => (Array.isArray(errors) ? errors : [errors])
    .forEach(e => useToastsStore.getState().sendToast({
        title: 'Предупреждение',
        type: 'warning',
        description: e.message
    }))