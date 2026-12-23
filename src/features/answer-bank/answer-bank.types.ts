
export type AnswerCategoryType = 'PREDEFINED' | 'CUSTOM';

export interface Answer {
    id: string;
    text: string;
    isPreferred: boolean;
    isEnabled: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface AnswerCategory {
    id: string;
    name: string;
    description: string;
    type: AnswerCategoryType;
    matchingKeywords: string[];
    answers: Answer[];
    createdAt: string;
    updatedAt: string;
}

export interface AnswerBankData {
    schemaVersion: number;
    categories: AnswerCategory[];
}
