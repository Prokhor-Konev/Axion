import type React from "react";
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { RoughSVG } from 'react-rough-fiber';
import { Outlet } from 'react-router-dom';
import { useShallow } from 'zustand/shallow';

import brushesBackground from '@assets/backgrounds/brushes-background.svg';
import { Icon } from '@icons/index';
import { useAppTabsStore } from '@src/store/tabs.store';

import { AppTabs } from './components/app-tabs';
import { CaptionButtons } from './components/caption-buttons';
import { StatusBar } from './components/status-bar';
import s from './styles.module.scss';


export const AppLayout: React.FC = () => {
    const appRef = useRef<HTMLDivElement>(null);

    const [windowSize, setWindowSize] = useState({ width: window.innerWidth, height: window.innerHeight });

    const { initialize, initialized } = useAppTabsStore(useShallow(state => ({ ...state })));


    useEffect(() => void initialize(), [])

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

    if (!initialized) return;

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
                            <AppTabs />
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