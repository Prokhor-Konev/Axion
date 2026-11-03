import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { AddTabButton } from '../add-tab-button';
import { AppTab } from '../app-tab';
import s from './styles.module.scss';


export type AppTabType = {
    id: string;
    kind: 'home' | 'project' | 'other';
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

export const AppTabs: React.FC<Props> = ({ tabs, onTabClose, onTabCreate }) => {
    const location = useLocation();
    const navigate = useNavigate();

    const scrollableRef = useRef<HTMLDivElement>(null);

    const tabSizes = useRef<Map<string, { width: number, height: number }>>(new Map());
    const [activeTab, setActiveTab] = useState(tabs.find(t => location.pathname === t.path) ?? tabs[0]);
    const [addButtonPos, setAddButtonPos] = useState<{ x: number, y: number }>({ x: 0, y: 0 });

    useEffect(() => {
        if (activeTab.path !== location.pathname) navigate(activeTab.path);
    }, [activeTab])

    useEffect(() => {
        if (!scrollableRef.current) return;
        const observer = new ResizeObserver(() => handleTabResize(''));
        observer.observe(scrollableRef.current);
        return () => observer.disconnect();
    }, [scrollableRef.current])

    const handleTabResize = (id: string, size?: { width: number, height: number }) => {
        if (!scrollableRef.current) return;
        if (size) tabSizes.current.set(id, size);
        else tabSizes.current.delete(id);
        let totalWidth = 16;
        for (const { width } of tabSizes.current.values()) totalWidth += width + 16;
        const { width } = scrollableRef.current.getBoundingClientRect();
        scrollableRef.current.offsetLeft
        const { offsetLeft, offsetTop } = scrollableRef.current;
        if (totalWidth <= width) {
            setAddButtonPos({ x: offsetLeft + totalWidth, y: offsetTop });
        }
        else setAddButtonPos({ x: offsetLeft + (width <= 33 ? 0 : width + 16), y: offsetTop });
    }

    const handleTabClose = (tab: AppTabType, i: number) => {
        const filteredTabs = tabs.filter(t => t.kind !== 'home');
        onTabClose?.(tab)
        if (activeTab.id === tab.id) {
            if (i + 1 === filteredTabs.length && i > 0) {
                setActiveTab(filteredTabs[i - 1]);
            } else if (i + 1 < filteredTabs.length) {
                setActiveTab(filteredTabs[i + 1]);
            } else {
                setActiveTab(tabs.filter(t => t.kind === 'home')[0])
            }
        }
        handleTabResize(tab.id)
    }

    return (
        <div className={s.container}>
            <div className={s['fixed-tabs']}>
                {tabs.filter(t => t.kind === 'home').map(tab => (
                    <AppTab
                        key={tab.id}
                        data={tab}
                        selected={activeTab.path === tab.path}
                        onClick={() => setActiveTab(tab)}
                    />
                ))}
            </div>
            <div className={s.scrollable} ref={scrollableRef}>
                {tabs.filter(t => t.kind !== 'home').map((tab, i) => (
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