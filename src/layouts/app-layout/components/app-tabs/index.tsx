import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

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
    filePath?: string;
}

type Props = {
    tabs: AppTabType[];
    onTabClose?: (tab: AppTabType) => void;
    onTabCreate?: () => void;
}

export const AppTabs: React.FC<Props> = ({ tabs: propsTabs, onTabClose, onTabCreate }) => {
    const location = useLocation();
    const navigate = useNavigate();

    const scrollableRef = useRef<HTMLDivElement>(null);

    const tabs = useMemo(() => [...propsTabs].sort((a, b) => Number(b.kind === 'fixed') - Number(a.kind === 'fixed')), [propsTabs])

    const tabSizes = useRef<Map<string, { width: number, height: number }>>(new Map());
    const [activeTab, setActiveTab] = useState(tabs.find(t => location.pathname === t.path) ?? tabs[0]);
    const [addButtonPos, setAddButtonPos] = useState<{ x: number, y: number }>({ x: 0, y: 0 });

    useEffect(() => {
        if (activeTab.path !== location.pathname) navigate(activeTab.path);
    }, [activeTab])

    useEffect(() => {
        console.log(tabSizes);
    }, [tabSizes])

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
            setActiveTab(tabs[currentIndex + 1]);
        }
        if (e.key === 'Tab' && e.ctrlKey && e.shiftKey) {
            e.preventDefault();
            const currentIndex = tabs.findIndex(t => t.id === activeTab.id);
            if ([-1, 0].includes(currentIndex)) return;
            setActiveTab(tabs[currentIndex - 1]);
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
        onTabClose?.(tab)
        if (activeTab.id === tab.id) {
            if (i + 1 === filteredTabs.length && i > 0) {
                setActiveTab(filteredTabs[i - 1]);
            } else if (i + 1 < filteredTabs.length) {
                setActiveTab(filteredTabs[i + 1]);
            } else {
                setActiveTab(tabs.filter(t => t.kind === 'fixed')[0])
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
                        onClick={() => setActiveTab(tab)}
                    />
                ))}
            </div>
            <div className={s.scrollable} ref={scrollableRef}>
                {tabs.filter(t => t.kind !== 'fixed').map((tab, i) => (
                    <AppTab
                        key={tab.id}
                        data={tab}
                        selected={activeTab.path === tab.path}
                        onClick={() => setActiveTab(tab)}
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