import type { AnswerBankRepository } from "./answer-bank.repository";
import type {
    AnswerBankService,
    CreateAnswerCategoryInput,
} from "./answer-bank.service";

import type {
    Answer,
    AnswerBankData,
    AnswerCategory,
} from "./answer-bank.types";

import { PREDEFINED_CATEGORIES } from "./predefined-categories";

const SCHEMA_VERSION = 1;

export class AnswerBankServiceImpl implements AnswerBankService {
    constructor(private readonly repository: AnswerBankRepository) { }


    private operationQueue: Promise<void> = Promise.resolve();

    private async runExclusive<T>(
        operation: () => Promise<T>,
    ): Promise<T> {
        const previousOperation = this.operationQueue;

        let release!: () => void;

        this.operationQueue = new Promise<void>((resolve) => {
            release = resolve;
        });

        await previousOperation;

        try {
            return await operation();
        } finally {
            release();
        }
    }

    private validateStoredData(data: unknown): asserts data is AnswerBankData {
        const isRecord = (
            value: unknown,
        ): value is Record<string, unknown> =>
            typeof value === 'object' && value !== null && !Array.isArray(value);

        if (!isRecord(data)) {
            throw new Error('Invalid Answer Bank data.');
        }

        const schemaVersion = data['schemaVersion'];

        if (
            typeof schemaVersion !== 'number' ||
            !Number.isInteger(schemaVersion) ||
            schemaVersion < 1
        ) {
            throw new Error('Invalid Answer Bank data.');
        }

        if (schemaVersion > SCHEMA_VERSION) {
            throw new Error(
                `Unsupported Answer Bank schema version: ${schemaVersion}`,
            );
        }

        if (!Array.isArray(data['categories'])) {
            throw new Error('Invalid Answer Bank data.');
        }

        for (const category of data['categories']) {
            if (
                !isRecord(category) ||
                typeof category['id'] !== 'string' ||
                typeof category['name'] !== 'string' ||
                typeof category['description'] !== 'string' ||
                (category['type'] !== 'PREDEFINED' &&
                    category['type'] !== 'CUSTOM') ||
                !Array.isArray(category['matchingKeywords']) ||
                !category['matchingKeywords'].every(
                    (keyword) => typeof keyword === 'string',
                ) ||
                !Array.isArray(category['answers']) ||
                typeof category['createdAt'] !== 'string' ||
                typeof category['updatedAt'] !== 'string'
            ) {
                throw new Error('Invalid Answer Bank data.');
            }

            let preferredCount = 0;

            for (const answer of category['answers']) {
                if (
                    !isRecord(answer) ||
                    typeof answer['id'] !== 'string' ||
                    typeof answer['text'] !== 'string' ||
                    typeof answer['isPreferred'] !== 'boolean' ||
                    typeof answer['isEnabled'] !== 'boolean' ||
                    typeof answer['createdAt'] !== 'string' ||
                    typeof answer['updatedAt'] !== 'string'
                ) {
                    throw new Error('Invalid Answer Bank data.');
                }

                if (answer['isPreferred']) {
                    if (!answer['isEnabled']) {
                        throw new Error('Invalid Answer Bank data.');
                    }

                    preferredCount += 1;
                }
            }

            if (preferredCount > 1) {
                throw new Error('Invalid Answer Bank data.');
            }
        }
    }


    private async initializeInternal(): Promise<AnswerBankData> {
        const existingData = await this.repository.get();
        const hasExistingData =
            existingData !== null && existingData !== undefined;

        if (hasExistingData) {
            this.validateStoredData(existingData);
        }

        const data: AnswerBankData = hasExistingData
            ? {
                ...existingData,
                categories: structuredClone(existingData.categories),
            }
            : {
                schemaVersion: SCHEMA_VERSION,
                categories: [],
            };

        let hasChanges = !hasExistingData;

        for (const definition of PREDEFINED_CATEGORIES) {
            const alreadyExists = data.categories.some(
                (category) => category.id === definition.id,
            );

            if (alreadyExists) {
                continue;
            }

            const now = new Date().toISOString();

            data.categories.push({
                ...definition,
                answers: [],
                createdAt: now,
                updatedAt: now,
            });

            hasChanges = true;
        }

        if (data.schemaVersion !== SCHEMA_VERSION) {
            data.schemaVersion = SCHEMA_VERSION;
            hasChanges = true;
        }

        if (hasChanges) {
            await this.repository.save(data);
        }

        return data;
    }

    async initialize(): Promise<AnswerBankData> {
        return this.runExclusive(() => this.initializeInternal());
    }

    async getCategories(): Promise<AnswerCategory[]> {
        const data = await this.initialize();
        return data.categories;
    }

    async createCategory(
        input: CreateAnswerCategoryInput,
    ): Promise<AnswerCategory> {
        return this.runExclusive(async () => {
            const data = await this.initializeInternal();

            const name = this.normalizeRequiredText(input.name, "Category name");

            const duplicate = data.categories.some(
                (category) => category.name.toLowerCase() === name.toLowerCase(),
            );

            if (duplicate) {
                throw new Error("A category with this name already exists.");
            }

            const now = new Date().toISOString();

            const category: AnswerCategory = {
                id: crypto.randomUUID(),
                name,
                description: input.description?.trim() ?? "",
                type: "CUSTOM",
                matchingKeywords: this.normalizeKeywords(input.matchingKeywords ?? []),
                answers: [],
                createdAt: now,
                updatedAt: now,
            };

            data.categories.push(category);

            await this.repository.save(data);

            return category;
        });
    }
    async addAnswer(
        categoryId: string,
        text: string,
    ): Promise<Answer> {
        return this.runExclusive(async () => {
            const data = await this.initializeInternal();
            const category = this.getCategoryOrThrow(data, categoryId);

            const normalizedText = this.normalizeRequiredText(
                text,
                'Answer',
            );

            const now = new Date().toISOString();

            const answer: Answer = {
                id: crypto.randomUUID(),
                text: normalizedText,
                isPreferred: false,
                isEnabled: true,
                createdAt: now,
                updatedAt: now,
            };

            category.answers.push(answer);
            category.updatedAt = now;

            await this.repository.save(data);

            return answer;
        });
    }

    async renameCategory(
        categoryId: string,
        name: string,
    ): Promise<AnswerCategory> {
        return this.runExclusive(async () => {
            const data = await this.initializeInternal();
            const category = this.getCategoryOrThrow(data, categoryId);

            if (category.type === 'PREDEFINED') {
                throw new Error('Predefined categories cannot be renamed.');
            }

            const normalizedName = this.normalizeRequiredText(
                name,
                'Category name',
            );

            const duplicate = data.categories.some(
                (item) =>
                    item.id !== categoryId &&
                    item.name.toLowerCase() === normalizedName.toLowerCase(),
            );

            if (duplicate) {
                throw new Error('A category with this name already exists.');
            }

            category.name = normalizedName;
            category.updatedAt = new Date().toISOString();

            await this.repository.save(data);

            return category;
        });
    }

    async deleteCategory(categoryId: string): Promise<void> {
        return this.runExclusive(async () => {
            const data = await this.initializeInternal();
            const category = this.getCategoryOrThrow(data, categoryId);

            if (category.type === 'PREDEFINED') {
                throw new Error('Predefined categories cannot be deleted.');
            }

            data.categories = data.categories.filter(
                (item) => item.id !== categoryId,
            );

            await this.repository.save(data);
        });
    }

    async updateAnswer(
        categoryId: string,
        answerId: string,
        text: string,
    ): Promise<Answer> {
        return this.runExclusive(async () => {
            const data = await this.initializeInternal();
            const category = this.getCategoryOrThrow(data, categoryId);
            const answer = this.getAnswerOrThrow(category, answerId);

            answer.text = this.normalizeRequiredText(text, 'Answer');
            answer.updatedAt = new Date().toISOString();
            category.updatedAt = answer.updatedAt;

            await this.repository.save(data);

            return answer;
        });
    }

    async deleteAnswer(
        categoryId: string,
        answerId: string,
    ): Promise<void> {
        return this.runExclusive(async () => {
            const data = await this.initializeInternal();
            const category = this.getCategoryOrThrow(data, categoryId);

            this.getAnswerOrThrow(category, answerId);

            category.answers = category.answers.filter(
                (answer) => answer.id !== answerId,
            );

            category.updatedAt = new Date().toISOString();

            await this.repository.save(data);
        });
    }

    async setPreferredAnswer(
        categoryId: string,
        answerId: string,
    ): Promise<void> {
        return this.runExclusive(async () => {
            const data = await this.initializeInternal();
            const category = this.getCategoryOrThrow(data, categoryId);
            const selectedAnswer = this.getAnswerOrThrow(category, answerId);

            if (!selectedAnswer.isEnabled) {
                throw new Error('A disabled answer cannot be preferred.');
            }

            for (const answer of category.answers) {
                answer.isPreferred = answer.id === answerId;
            }

            category.updatedAt = new Date().toISOString();

            await this.repository.save(data);
        });
    }

    async setAnswerEnabled(
        categoryId: string,
        answerId: string,
        enabled: boolean,
    ): Promise<Answer> {
        return this.runExclusive(async () => {
            const data = await this.initializeInternal();
            const category = this.getCategoryOrThrow(data, categoryId);
            const answer = this.getAnswerOrThrow(category, answerId);

            answer.isEnabled = enabled;

            if (!enabled) {
                answer.isPreferred = false;
            }

            answer.updatedAt = new Date().toISOString();
            category.updatedAt = answer.updatedAt;

            await this.repository.save(data);

            return answer;
        });
    }

    async search(query: string): Promise<AnswerCategory[]> {
        const data = await this.initialize();
        const normalizedQuery = query.trim().toLowerCase();

        if (!normalizedQuery) {
            return data.categories;
        }

        return data.categories.filter((category) => {
            const categoryMatches =
                category.name.toLowerCase().includes(normalizedQuery) ||
                category.description.toLowerCase().includes(normalizedQuery) ||
                category.matchingKeywords.some((keyword) =>
                    keyword.toLowerCase().includes(normalizedQuery),
                );

            const answerMatches = category.answers.some((answer) =>
                answer.text.toLowerCase().includes(normalizedQuery),
            );

            return categoryMatches || answerMatches;
        });
    }

    private getCategoryOrThrow(
        data: AnswerBankData,
        categoryId: string,
    ): AnswerCategory {
        const category = data.categories.find((item) => item.id === categoryId);

        if (!category) {
            throw new Error(`Category not found: ${categoryId}`);
        }

        return category;
    }

    private getAnswerOrThrow(category: AnswerCategory, answerId: string): Answer {
        const answer = category.answers.find((item) => item.id === answerId);

        if (!answer) {
            throw new Error(`Answer not found: ${answerId}`);
        }

        return answer;
    }

    private normalizeRequiredText(value: string, fieldName: string): string {
        const normalized = value.trim();

        if (!normalized) {
            throw new Error(`${fieldName} cannot be empty.`);
        }

        return normalized;
    }

    private normalizeKeywords(keywords: string[]): string[] {
        return [
            ...new Set(
                keywords.map((keyword) => keyword.trim().toLowerCase()).filter(Boolean),
            ),
        ];
    }
}
