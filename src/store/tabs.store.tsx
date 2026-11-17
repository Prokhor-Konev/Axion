



import { v4 } from 'uuid';

import { Icon } from '@icons/index';
import { AppTabType } from '@layouts/app-layout/components/app-tabs';

import { createStoreHook } from './create-store-hook';


export const useAppTabsStore = createStoreHook<{
    tabs: AppTabType[];
    currentTabId: string | null;
    initialized: boolean;
    openTab: (id: string) => void;
    closeTab: (id: string) => void;
    addTab: (params: Omit<AppTabType, 'id'>) => AppTabType;
}>()((set, get) => ({
    tabs: [],
    currentTabId: null,
    initialized: false,
    addTab: params => {
        const existingTab = get().tabs.find(t => t.path === params.path);
        if (existingTab) return existingTab;
        const newTab = { id: v4(), ...params };
        set(state => ({ tabs: state.tabs.concat(newTab) }));
        return newTab;
    },
    closeTab: id => {
        set(state => ({ tabs: state.tabs.filter(t => t.id !== id) }));
    },
    openTab: id => {
        const tabsIds = get().tabs.map(t => t.id);
        if (!tabsIds.includes(id)) return;
        set({ currentTabId: id });
    }
}), ({ set }) => ({
    initialize: async () => {
        set({
            tabs: [{
                id: 'home-tab',
                kind: 'fixed',
                path: '/',
                icon: <Icon type="home" size={24} borderColor="bg" />,
                title: 'Главная'
            }],
            currentTabId: 'home-tab',
            initialized: true
        })
    }
}));