import { AnimatePresence } from 'motion/react';
import React, { useEffect, useMemo, useState } from 'react';
import { useShallow } from 'zustand/shallow';

import { IconButton } from '@components/icon-button';
import { Input } from '@components/input';
import { MotionDiv } from '@components/motion-div';
import { Icon } from '@icons/index';
import { useProjectsStore } from '@src/store/projects.store';

import { ProjectGridCard } from './components/project-grid-card';
import { ProjectsViewPicker } from './components/projects-view-picker';
import s from './styles.module.scss';


type SortType = 'asc' | 'desc';

const handleSearch = (searchIn: string, query: string): boolean => {
    if (!searchIn) return false;
    return searchIn.trim().toLowerCase().includes(query.trim().toLowerCase());
}

export const HomePage: React.FC = () => {
    const { projects, fetch, create } = useProjectsStore(useShallow(state => ({ ...state })));

    const [view, setView] = useState<'grid' | 'list'>('grid')
    const [sort, setSort] = useState<SortType>('desc');
    const [query, setQuery] = useState('');

    const data = useMemo(() => (
        [...projects]
            .sort((a, b) => {
                const aT = new Date(a.updatedAt).getTime();
                const bT = new Date(b.updatedAt).getTime();
                const coeff = sort === 'desc' ? -1 : 1;
                return coeff * (aT - bT);
            })
            .filter(p => handleSearch(p.name, query))
    ), [projects, sort, query])

    useEffect(() => void fetch(), [])

    return (
        <div className={s.container}>
            <div className={s.content}>
                <div className={s.header}>
                    <div className={s.title}>Добро пожаловать в Axion!</div>
                    <AnimatePresence>
                        {!!projects.length
                            ? <MotionDiv className={s['search-container']}>
                                <div className={s['search-field']}>
                                    <Input
                                        width={'100%'}
                                        value={query}
                                        onChange={setQuery}
                                        type='text'
                                        placeholder='Поиск по проектам...'
                                        innerButton={(
                                            <Icon
                                                type='search'
                                                color={!!query.trim() ? 'var(--accent)' : 'var(--stroke)'}
                                                size={32}
                                                randomSeed={!!query.trim()}
                                            />
                                        )}
                                    />
                                </div>
                                <div className={s['controls-container']}>
                                    <ProjectsViewPicker type={view} onChange={v => setView(v)} />
                                    <IconButton
                                        iconType={`sort-asc`}
                                        onClick={() => setSort(p => p === 'asc' ? 'desc' : 'asc')}
                                        base={{ style: { transform: `rotateX(${sort === 'desc' ? '180deg' : '0deg'})` } }}
                                        active={{ style: { transform: `rotateX(${sort === 'desc' ? '180deg' : '0deg'})` } }}
                                    />
                                </div>
                            </MotionDiv>
                            : null
                        }
                    </AnimatePresence>
                </div>
                <div className={s['projects-container']}>
                    {!!projects.length
                        ? <div className={s.title}>
                            Мои проекты
                            {` (${data.length} из ${projects.length}):`}
                        </div>
                        : null
                    }
                    {view === 'grid'
                        ? <div className={`${s['projects-grid']} ${!projects.length ? s['first-project'] : ''}`}>
                            <AnimatePresence mode='wait'>
                                {!query.trim()
                                    ? <MotionDiv className={s['project-card']}>
                                        <IconButton
                                            iconType='plus'
                                            iconSize={64}
                                            size={128}
                                            active={{ fill: 'transparent', stroke: 'accent', iconColor: 'accent' }}
                                            onClick={() => create({})}
                                        />
                                        <div className={s['add-button-text']}>
                                            {projects.length === 0
                                                ? 'Создайте свой первый проект!'
                                                : 'Создать новый проект'
                                            }
                                        </div>
                                    </MotionDiv>
                                    : null
                                }
                            </AnimatePresence>
                            {!!projects.length
                                ? <AnimatePresence mode='wait'>
                                    {!!data.length
                                        ? data.map(project => (
                                            <div className={s['project-card']} key={project.id}>
                                                <ProjectGridCard data={project} />
                                            </div>
                                        ))
                                        : null
                                    }
                                    {!data.length
                                        ? <MotionDiv className={s['search-empty']}>
                                            По результатам поиска не найдено ни одного проекта
                                        </MotionDiv>
                                        : null
                                    }
                                </AnimatePresence>
                                : null}
                        </div>
                        : <div className={s['projects-list']}>

                        </div>
                    }
                </div>
            </div>
        </div>
    )
}