
import type {
    Answer,
    AnswerBankData,
    AnswerCategory,
} from './answer-bank.types';

import type { CreateAnswerCategoryInput } from './answer-bank.service';

export interface AnswerBankMessagePayloadMap {
    INITIALIZE_ANSWER_BANK: undefined;
    SEARCH_ANSWERS: string;
    CREATE_ANSWER_CATEGORY: CreateAnswerCategoryInput;
    RENAME_ANSWER_CATEGORY: {
        categoryId: string;
        name: string;
    };
    DELETE_ANSWER_CATEGORY: {
        categoryId: string;
    };
    ADD_ANSWER: {
        categoryId: string;
        text: string;
    };
    UPDATE_ANSWER: {
        categoryId: string;
        answerId: string;
        text: string;
    };
    DELETE_ANSWER: {
        categoryId: string;
        answerId: string;
    };
    SET_PREFERRED_ANSWER: {
        categoryId: string;
        answerId: string;
    };
    SET_ANSWER_ENABLED: {
        categoryId: string;
        answerId: string;
        enabled: boolean;
    };
}

export interface AnswerBankMessageResponseMap {
    INITIALIZE_ANSWER_BANK: AnswerBankData;
    SEARCH_ANSWERS: AnswerCategory[];
    CREATE_ANSWER_CATEGORY: AnswerCategory;
    RENAME_ANSWER_CATEGORY: AnswerCategory;
    DELETE_ANSWER_CATEGORY: void;
    ADD_ANSWER: Answer;
    UPDATE_ANSWER: Answer;
    DELETE_ANSWER: void;
    SET_PREFERRED_ANSWER: void;
    SET_ANSWER_ENABLED: Answer;
}

export type AnswerBankRequestType =
    keyof AnswerBankMessagePayloadMap;

export type AnswerBankRequest = {
    [K in AnswerBankRequestType]: {
        type: K;
        payload: AnswerBankMessagePayloadMap[K];
    };
}[AnswerBankRequestType];

export type AnswerBankResponseFor<
    K extends AnswerBankRequestType,
> =
    | {
        success: true;
        data: AnswerBankMessageResponseMap[K];
    }
    | {
        success: false;
        error: string;
    };
