export interface Pixel {
    x: number;
    y: number;
}

export interface IncomingMessage {
    type: 'SET_USERNAME' | 'NEW_PATTERN';
    payload: string | Pixel[];
}

