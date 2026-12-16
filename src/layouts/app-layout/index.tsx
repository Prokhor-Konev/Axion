import type React from "react";
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useShallow } from 'zustand/shallow';

import { Button } from '@components/button';
import { ModalManager } from '@components/modal-manager';
import { RoughSurface } from '@components/rough-surface';
import { ToastManager } from '@components/toasts/toast-manager';
import { Icon } from '@icons/index';
import { useSettingsStore } from '@src/store/settings.store';
import { useAppTabsStore } from '@src/store/tabs.store';
import { useTheme } from '@themes';

import { AppTabs } from './components/app-tabs';
import { CaptionButtons } from './components/caption-buttons';
import { StatusBar } from './components/status-bar';
import s from './styles.module.scss';


export const AppLayout: React.FC = () => {
    const { initialize, initialized } = useAppTabsStore(useShallow(state => ({ ...state })));
    const { initialized: configInitialized, getConfig } = useSettingsStore(useShallow(state => ({ ...state })));
    const { setType, type, theme } = useTheme();

    const [windowSize, setWindowSize] = useState({ width: window.innerWidth, height: window.innerHeight });

    const appRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        void initialize();
        void getConfig();
    }, []);

    useEffect(() => {
        if (!initialized || !configInitialized) return;
        window.app.ready();
    }, [initialized, configInitialized])

    useLayoutEffect(() => {
        if (!appRef.current) return;
        const observer = new ResizeObserver(([entry]) => {
            const [{ inlineSize: width, blockSize: height }] = entry.borderBoxSize;
            setWindowSize({ width, height });
        })
        observer.observe(appRef.current);
        return () => observer.disconnect();
    }, [appRef, initialized, configInitialized])

    if (!initialized || !configInitialized) return;

    return (
        <main
            id='app'
            ref={appRef}
            className={s.app}
            style={{
                backgroundImage: `url(${theme.assets["home-background"]})`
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
                    <Button
                        className={s['theme-button']}
                        onClick={() => setType(type === 'dark' ? 'light' : 'dark')}
                        color='warning'
                    >
                        Переключить тему
                    </Button>
                    <CaptionButtons />
                </div>
                <RoughSurface
                    renderPath={'line'}
                    baseSize={{ width: windowSize.width - 24, height: 2 }}
                    className={s['window-menu-divider']}
                >
                    <div style={{ width: 'calc(100vw - 24px)' }} />
                </RoughSurface>
            </section>
            <section className={s['app-viewport']}>
                <Outlet />
            </section>
            <section className={s['status-bar']}>
                <StatusBar />
            </section>
            <ModalManager />
            <ToastManager />
        </main>
    )
}