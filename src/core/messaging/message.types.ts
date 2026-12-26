
export type MessageType =
    | 'START_AUTOFILL'
    | 'GET_AUTOFILL_STATUS'
    | 'AUTOFILL_COMPLETED';
import type { AutofillReviewData } from '../../features/autofill/autofill-review.types';


export interface MessagePayloadMap {
    START_AUTOFILL: undefined;

    GET_AUTOFILL_STATUS: undefined;

    AUTOFILL_COMPLETED: {
        filledFields: number;
        skippedFields: number;
    };
}



export type ExtensionMessage = {
    [K in MessageType]: {
        type: K;
        payload: MessagePayloadMap[K];
    };
}[MessageType];


export type MessageResponse<T = undefined> =
    | {
        success: true;
        data: T;
    }
    | {
        success: false;
        error: string;
    };


export type RequestMessageType = Exclude<
    MessageType,
    'AUTOFILL_COMPLETED'
>;

export interface MessageResponseMap {
    START_AUTOFILL: AutofillReviewData;

    GET_AUTOFILL_STATUS: {
        status:
        | 'IDLE'
        | 'RUNNING'
        | 'CONTEXT_READY'
        | 'COMPLETED'
        | 'FAILED';
    };
}

export type MessageResponseFor<
    K extends RequestMessageType
> = MessageResponse<MessageResponseMap[K]>;


export type MessageRequest = {
    [K in RequestMessageType]: {
        type: K;
        payload: MessagePayloadMap[K];
    };
}[RequestMessageType];

export type MessageEvent = Extract<
    ExtensionMessage,
    { type: 'AUTOFILL_COMPLETED' }
>;
