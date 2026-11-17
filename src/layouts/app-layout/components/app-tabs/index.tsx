import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useShallow } from 'zustand/shallow';

import { useAppTabsStore } from '@src/store/tabs.store';

import { AddTabButton } from '../add-tab-button';
import { AppTab } from '../app-tab';
import s from './styles.module.scss';


export type AppTabType = {
    id: string;
    kind: 'fixed' | 'project' | 'other';
    title?: string;
    icon?: React.ReactNode;
    closable?: boolean;
    path: string;
}

type Props = {
    onTabCreate?: () => void;
}

export const AppTabs: React.FC<Props> = ({ onTabCreate }) => {
    const { tabs: openedTabs, currentTabId, openTab, closeTab } = useAppTabsStore(useShallow(state => ({ ...state })));

    const location = useLocation();
    const navigate = useNavigate();

    const scrollableRef = useRef<HTMLDivElement>(null);

    const tabs = useMemo(() => [...openedTabs].sort((a, b) => Number(b.kind === 'fixed') - Number(a.kind === 'fixed')), [openedTabs])

    const tabSizes = useRef<Map<string, { width: number, height: number }>>(new Map());
    const [addButtonPos, setAddButtonPos] = useState<{ x: number, y: number }>({ x: 0, y: 0 });

    const activeTab = useMemo(() => {
        const openedTab = openedTabs.find(tab => tab.id === currentTabId);
        if (!openedTab) return openedTabs[0];
        return openedTab;
    }, [currentTabId])

    useEffect(() => {
        if (activeTab.path !== location.pathname) navigate(activeTab.path);
    }, [activeTab])

    useEffect(() => {
        if (!scrollableRef.current) return;
        handleTabResize('');
        const observer = new ResizeObserver(() => handleTabResize(''));
        observer.observe(scrollableRef.current);
        return () => observer.disconnect();
    }, [scrollableRef])

    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [activeTab, tabs])

    const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Tab' && e.ctrlKey && !e.shiftKey) {
            e.preventDefault();
            const currentIndex = tabs.findIndex(t => t.id === activeTab.id);
            if ([-1, tabs.length - 1].includes(currentIndex)) return;
            openTab(tabs[currentIndex + 1].id);
        }
        if (e.key === 'Tab' && e.ctrlKey && e.shiftKey) {
            e.preventDefault();
            const currentIndex = tabs.findIndex(t => t.id === activeTab.id);
            if ([-1, 0].includes(currentIndex)) return;
            openTab(tabs[currentIndex - 1].id);
        }
    }

    const handleTabResize = (id: string, size?: { width: number, height: number }) => {
        if (!scrollableRef.current) return;
        if (size !== undefined) tabSizes.current.set(id, size);
        else tabSizes.current.delete(id);
        let totalWidth = 16;
        for (const { width } of tabSizes.current.values()) totalWidth += width + 16;
        const { width } = scrollableRef.current.getBoundingClientRect();
        scrollableRef.current.offsetLeft
        const { offsetLeft, offsetTop } = scrollableRef.current;
        if (totalWidth <= width) setAddButtonPos({ x: offsetLeft + totalWidth, y: offsetTop });
        else setAddButtonPos({ x: offsetLeft + (width <= 33 ? 0 : width + 16), y: offsetTop });
    }

    const handleTabClose = (tab: AppTabType, i: number) => {
        const filteredTabs = tabs.filter(t => t.kind !== 'fixed');
        closeTab(tab.id)
        if (activeTab.id === tab.id) {
            if (i + 1 === filteredTabs.length && i > 0) {
                openTab(filteredTabs[i - 1].id);
            } else if (i + 1 < filteredTabs.length) {
                openTab(filteredTabs[i + 1].id);
            } else {
                openTab(tabs.filter(t => t.kind === 'fixed')[0].id)
            }
        }
        handleTabResize(tab.id)
    }

    return (
        <div className={s.container}>
            <div className={s['fixed-tabs']}>
                {tabs.filter(t => t.kind === 'fixed').map(tab => (
                    <AppTab
                        key={tab.id}
                        data={tab}
                        selected={activeTab.path === tab.path}
                        onClick={() => openTab(tab.id)}
                    />
                ))}
            </div>
            <div className={s.scrollable} ref={scrollableRef}>
                {tabs.filter(t => t.kind !== 'fixed').map((tab, i) => (
                    <AppTab
                        key={tab.id}
                        data={tab}
                        selected={activeTab.path === tab.path}
                        onClick={() => openTab(tab.id)}
                        onClose={() => handleTabClose(tab, i)}
                        onResize={size => handleTabResize(tab.id, size)}
                    />
                ))}
            </div>
            <div
                className={s['add-tab']}
                style={{
                    left: addButtonPos.x,
                    top: addButtonPos.y
                }}
            >
                <AddTabButton onClick={onTabCreate} />
            </div>
        </div>
    )
}