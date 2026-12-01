import { SettingsApi } from '@api/settings-api';
import { SettingsConfig } from '@api/settings-api/types';

import { createStoreHook } from './create-store-hook';
import { dispatchErrors, dispatchWarnings } from './toasts.store';


type CommonProps = {
    initialized: boolean;
    config: SettingsConfig | null;
}

type InitializedProps = {
    initialized: true;
    config: SettingsConfig;
}

type NonInitializedProps = {
    initialized: false;
    config: null;
}


export const useSettingsStore = createStoreHook<CommonProps & (InitializedProps | NonInitializedProps)>()(() => ({
    initialized: false,
    config: null
}), ({ set }) => ({
    getConfig: async () => {
        const response = await SettingsApi.get();
        if (response.success) {
            set({ initialized: true, config: response.data.config });
            if (response.warnings) dispatchWarnings(response.warnings);
        } else dispatchErrors(response.error);
    }
}));