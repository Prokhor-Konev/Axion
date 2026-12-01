import React, { useEffect } from 'react';

import { Modal, ModalProps } from '@components/modal';
import { useModalsStore } from '@src/store/modals.store';

import s from './styles.module.scss';


export type ModalTask = {
    id: string;
    props: ModalProps;
}

export const ModalManager: React.FC = () => {
    const modals = useModalsStore(state => state.modals);

    useEffect(() => console.log(modals), [modals])

    return (
        <div className={s.container}>
            {modals.map((task, i) => (
                <Modal
                    key={task.id}
                    zIndex={100 + i}
                    open={true}
                    {...task.props}
                />
            ))}
        </div>
    )
}