export type JavaProcessState =
    | 'starting'
    | 'ready'
    | 'restarting'
    | 'stopped'

export interface JavaProcessEvents {
    'state-change': [state: JavaProcessState],
    'message': [message: string],
    'exit': []
}
