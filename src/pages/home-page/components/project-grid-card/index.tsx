import moment from 'moment';
import { AnimatePresence } from 'motion/react';
import React, { useMemo, useState } from 'react';
import { useShallow } from 'zustand/shallow';

import { ProjectDTO } from '@api/projects-api/types';
import { IconButton } from '@components/icon-button';
import { MotionDiv } from '@components/motion-div';
import { RoughSurface } from '@components/rough-surface';
import { useProjectsStore } from '@src/store/projects.store';
import { useAppTabsStore } from '@src/store/tabs.store';

import s from './styles.module.scss';


type Props = {
    data: ProjectDTO;
}

export const ProjectGridCard: React.FC<Props> = ({ data }) => {
    const { openTab, addTab } = useAppTabsStore(useShallow(state => ({ ...state })));
    const { delete: deleteProject } = useProjectsStore(useShallow(state => ({ ...state })));

    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);

    const overlayVisible = useMemo(() => [hovered, focused].includes(true), [hovered, focused])

    const lastModifiedString = useMemo(() => {
        const created = moment(data.createdAt).format('DD.MM.YYYY HH:mm');
        const updated = moment(data.updatedAt).format('DD.MM.YYYY HH:mm');
        if (created === updated) return `Создано ${created}`;
        return `Обновлено ${updated}`;
    }, [data.createdAt, data.updatedAt])

    const handleOpen = () => {
        const createdTab = addTab({
            kind: 'project',
            closable: true,
            title: data.name,
            path: `/projects/${data.id}`
        });
        openTab(createdTab.id);
    }

    return (
        <MotionDiv>
            <RoughSurface
                renderPath={'rect'}
                baseSize={{ width: 256, height: 384 }}
                states={{
                    hover: { stroke: 'accent', maxScaleOffset: 0 },
                }}
                needFocus
                contentClassName={s.container}
                padding={0}
                on={{
                    hovered: () => setHovered(true),
                    unhovered: () => setHovered(false),
                    focused: () => setFocused(true),
                    blured: () => setFocused(false)
                }}
            >
                <div className={s['preview-container']}>
                    {data.previewUrl
                        ? <img
                            draggable={false}
                            className={s['preview-image']}
                            src={`data:image/png;base64,${data.previewUrl}`}
                            alt='Не нашли конструкцию'
                        />
                        : <RoughSurface
                            renderPath='rect'
                            baseSize={{ width: 224, height: 224 }}
                            states={{ normal: { fill: 'transparent', stroke: 'bg' } }}
                            needHover={false}
                            contentClassName={s['preview-empty']}
                            style={{ background: 'none' }}
                        >
                            Не нашли конструкцию
                        </RoughSurface>
                    }
                    <AnimatePresence>
                        {overlayVisible
                            ? <MotionDiv withScale={false} className={s['project-overlay']}>
                                <IconButton
                                    iconType='open-tab'
                                    iconSize={32}
                                    base={{ fill: 'transparent', stroke: 'transparent' }}
                                    active={{ fill: 'transparent', stroke: 'transparent', iconColor: 'accent' }}
                                    onClick={() => handleOpen()}
                                />
                                <IconButton
                                    iconType='edit'
                                    iconSize={32}
                                    base={{ fill: 'transparent', stroke: 'transparent' }}
                                    active={{ fill: 'transparent', stroke: 'transparent', iconColor: 'accent' }}
                                />
                                <IconButton
                                    iconType='trash'
                                    iconSize={32}
                                    base={{ fill: 'transparent', stroke: 'transparent' }}
                                    active={{ fill: 'transparent', stroke: 'transparent', iconColor: 'danger' }}
                                    onClick={() => deleteProject(data.id)}
                                />
                            </MotionDiv>
                            : null
                        }
                    </AnimatePresence>
                </div>
                <div className={s['name-container']}>{data.name}</div>
                <div className={s['updated-date-container']}>{lastModifiedString}</div>
            </RoughSurface>
        </MotionDiv>
    )
}