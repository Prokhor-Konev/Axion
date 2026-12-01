export interface SettingsConfig {
    theme: 'dark' | 'light';
    panels: PanelSetting[];
}

export interface PanelSetting {
    type: PanelType;
    position: PanelPositon;
    name: string;
    visible: boolean;
    collapsed: boolean;
    order: number;
}

export enum PanelType {
    TOOLS = "TOOLS",
    PROJECT = "PROJECT",
    PROPERTIES = "PROPERTIES",
    STRUCTURE = "STRUCTURE"
}

export enum PanelPositon {
    LEFT = "LEFT",
    RIGHT = "RIGHT"
}