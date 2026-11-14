import type React from "react";
import { useLayoutEffect, useRef, useState } from 'react';
import { RoughSVG } from 'react-rough-fiber';
import { Outlet } from 'react-router-dom';
import { v4 } from 'uuid';

import brushesBackground from '@assets/backgrounds/brushes-background.svg';
import { Icon } from '@icons/index';

import { AppTabs, AppTabType } from './components/app-tabs';
import { CaptionButtons } from './components/caption-buttons';
import { StatusBar } from './components/status-bar';
import s from './styles.module.scss';


export const AppLayout: React.FC = () => {
    const appRef = useRef<HTMLDivElement>(null);

    const [windowSize, setWindowSize] = useState({ width: window.innerWidth, height: window.innerHeight });

    const [tabs, setTabs] = useState<AppTabType[]>([
        { id: v4(), path: '/projects/1', kind: 'project', closable: true, title: 'Проект №1' },
        { id: v4(), path: '/projects/2', kind: 'project', closable: true, title: 'Проект №2' },
        { id: 'home-tab', path: '/', kind: 'fixed', icon: <Icon type="home" size={24} borderColor="bg" />, title: 'Главная' },
        { id: v4(), path: '/projects/3', kind: 'project', closable: true, title: 'Проект №3' },
    ])

    useLayoutEffect(() => {
        if (!appRef.current) return;
        const observer = new ResizeObserver(() => {
            if (!appRef.current) return;
            const { width, height } = appRef.current.getBoundingClientRect();
            setWindowSize({ width, height });
        })
        observer.observe(appRef.current);
        return () => observer.disconnect();
    }, [appRef])

    return (
        <main
            ref={appRef}
            className={s.app}
            style={{
                backgroundImage: `url(${brushesBackground})`
            }}
        >
            <section className={s['window-menu-container']}>
                <div className={s['window-menu']}>
                    <div className={s['left-container']}>
                        <div className={s['app-meta-container']}>
                            <Icon type="app-logo" size={32} borderColor="bg" />
                            <div className={s['app-name']}>Axion</div>
                        </div>
                        <div className={s['tab-container']}>
                            <AppTabs
                                tabs={tabs}
                                onTabCreate={() => setTabs(p => p.concat([{
                                    id: v4(),
                                    kind: 'project',
                                    path: v4(),
                                    closable: true,
                                    title: `Проект №${p.length + 1}`
                                }]))}
                                onTabClose={tab => setTabs(p => p.filter(t => t.id !== tab.id))}
                            />
                        </div>
                    </div>
                    <CaptionButtons />
                </div>
                <RoughSVG
                    className={s['window-menu-divider']}
                    options={{
                        roughness: 2,
                        bow: 1,
                        seed: Math.random(),
                        fillWeight: 0,
                        strokeWidth: 2
                    }}
                >
                    <svg
                        viewBox={`0 0 ${windowSize.width - 24} 2`}
                        overflow='visible'
                        width={windowSize.width - 24}
                        height={2}
                        stroke='var(--gray)'
                    >
                        <path strokeWidth={2} d={`M 0 1 L ${windowSize.width - 24} 1`} />
                    </svg>
                </RoughSVG>
            </section>
            <section className={s['app-viewport']}>
                <Outlet />
            </section>
            <section className={s['status-bar']}>
                <StatusBar />
            </section>
        </main>
    )
}