import { v4 } from 'uuid';

import { ModalProps } from '@components/modal';
import { ModalTask } from '@components/modal-manager';

import { createStoreHook } from './create-store-hook';


export const useModalsStore = createStoreHook<{
    modals: ModalTask[];
    openModal: (props: ModalProps) => string;
    closeModal: (id: string) => void;
}>()((set) => ({
    modals: [],
    openModal: props => {
        const id = v4();
        set(state => ({
            modals: state.modals.concat({
                id, props: {
                    ...props,
                    type: props.type ?? 'info',
                    cancel: {
                        ...props.cancel,
                        onClick: () => {
                            props.cancel.onClick?.();
                            state.closeModal(id);
                        }
                    },
                    submit: {
                        ...props.submit,
                        autoClose: props.submit.autoClose ?? true,
                        onClick: () => {
                            props.submit.onClick?.();
                            if (props.submit.autoClose !== false) state.closeModal(id);
                        }
                    }
                }
            })
        }));
        return id;
    },
    closeModal: id => set(state => ({ modals: state.modals.filter(m => m.id !== id) }))
}), () => ({}))