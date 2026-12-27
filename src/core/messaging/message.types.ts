
import type { AutofillReviewData } from '../../features/autofill/autofill-review.types';

export type MessageType =
    | 'START_AUTOFILL'
    | 'GET_AUTOFILL_STATUS'
    | 'APPLY_AUTOFILL'
    | 'AUTOFILL_COMPLETED';

export interface ApplyAutofillField {
    fieldId: string;
    value: string;
    checked?: boolean;
}

export interface ApplyAutofillPayload {
    fields: ApplyAutofillField[];
}

export interface ApplyAutofillResult {
    filledFields: number;
    skippedFields: number;
    results: {
        fieldId: string;
        status: 'FILLED' | 'SKIPPED';
        reason?: string;
    }[];
}

export interface MessagePayloadMap {
    START_AUTOFILL: undefined;
    GET_AUTOFILL_STATUS: undefined;
    APPLY_AUTOFILL: ApplyAutofillPayload;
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

    APPLY_AUTOFILL: ApplyAutofillResult;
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
