export enum EditorTool {
    SELECT = 'select',
    BAR = 'bar',
    SUPPORT = 'support',
    FORCE = 'force',
    DISTRIBUTED_LOAD = 'distributed-load',
    DIVIDE = 'divide',
    DELETE = 'delete'
}

export interface EditorToolItem {
    id: EditorTool;
    label: string;
    shortcut?: string;
}