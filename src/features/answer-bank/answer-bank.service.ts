
import type {
    Answer,
    AnswerCategory,
    AnswerBankData,
} from './answer-bank.types';

export interface CreateAnswerCategoryInput {
    name: string;
    description?: string;
    matchingKeywords?: string[];
}

export interface AnswerBankService {
    initialize(): Promise<AnswerBankData>;

    getCategories(): Promise<AnswerCategory[]>;

    createCategory(
        input: CreateAnswerCategoryInput,
    ): Promise<AnswerCategory>;

    renameCategory(
        categoryId: string,
        name: string,
    ): Promise<AnswerCategory>;

    deleteCategory(categoryId: string): Promise<void>;

    addAnswer(
        categoryId: string,
        text: string,
    ): Promise<Answer>;

    updateAnswer(
        categoryId: string,
        answerId: string,
        text: string,
    ): Promise<Answer>;

    deleteAnswer(
        categoryId: string,
        answerId: string,
    ): Promise<void>;

    setPreferredAnswer(
        categoryId: string,
        answerId: string,
    ): Promise<void>;

    setAnswerEnabled(
        categoryId: string,
        answerId: string,
        enabled: boolean,
    ): Promise<Answer>;

    search(query: string): Promise<AnswerCategory[]>;
}
