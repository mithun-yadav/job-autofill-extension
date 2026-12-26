import type { UserProfile } from '../../core/models/profile.types';
import type { DocumentMetadata } from '../../core/models/document.types';
import type { AnswerCategory } from '../answer-bank/answer-bank.types';

export interface AutofillContext {
    profile: UserProfile | null;
    answerCategories: AnswerCategory[];
    documents: DocumentMetadata[];
}

export interface AutofillContextMessagePayloadMap {
    GET_AUTOFILL_CONTEXT: undefined;
}

export interface AutofillContextMessageResponseMap {
    GET_AUTOFILL_CONTEXT: AutofillContext;
}

export type AutofillContextRequest = {
    [K in keyof AutofillContextMessagePayloadMap]: {
        type: K;
        payload: AutofillContextMessagePayloadMap[K];
    };
}[keyof AutofillContextMessagePayloadMap];

export type AutofillContextResponse =
    | {
        success: true;
        data: AutofillContext;
    }
    | {
        success: false;
        error: string;
    };