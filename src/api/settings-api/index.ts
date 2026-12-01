import { transport } from '@api/transport';

import { SettingsConfig } from './types';


export const SettingsApi = {
    get: () => transport.execute<{ config: SettingsConfig }>('settings.get')
}