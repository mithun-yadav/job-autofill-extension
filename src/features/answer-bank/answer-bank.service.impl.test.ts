
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { AnswerBankRepository } from './answer-bank.repository';
import type { AnswerBankData } from './answer-bank.types';

import { AnswerBankServiceImpl } from './answer-bank.service.impl';
import { PREDEFINED_CATEGORIES } from './predefined-categories';

describe('AnswerBankServiceImpl', () => {
    let repository: AnswerBankRepository;
    let service: AnswerBankServiceImpl;
    let storedData: AnswerBankData | null;

    beforeEach(() => {
        storedData = null;

        repository = {
            get: vi.fn(async () => storedData),
            save: vi.fn(async (data: AnswerBankData) => {
                storedData = structuredClone(data);
            }),
        };

        service = new AnswerBankServiceImpl(repository);
    });

    describe('initialize', () => {
        it('should seed all predefined categories on first initialization', async () => {
            const result = await service.initialize();

            expect(result.schemaVersion).toBe(1);
            expect(result.categories).toHaveLength(
                PREDEFINED_CATEGORIES.length,
            );

            expect(repository.save).toHaveBeenCalledTimes(1);
        });

        it('should not duplicate predefined categories on repeated initialization', async () => {
            await service.initialize();

            const firstCount = storedData!.categories.length;

            await service.initialize();

            expect(storedData!.categories).toHaveLength(firstCount);
            expect(repository.save).toHaveBeenCalledTimes(1);
        });

        it('should preserve existing answers during initialization', async () => {
            await service.initialize();

            const category = storedData!.categories[0]!;

            category.answers.push({
                id: 'answer-1',
                text: 'My saved answer',
                isPreferred: true,
                isEnabled: true,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            });

            await service.initialize();

            const result = storedData!.categories.find(
                (item) => item.id === category.id,
            );

            expect(result!.answers).toHaveLength(1);
            expect(result!.answers[0]!.text).toBe('My saved answer');
        });

        it('should reject a future schema version without overwriting stored data', async () => {
            storedData = {
                schemaVersion: 2,
                categories: [],
            };

            await expect(service.initialize()).rejects.toThrow(
                'Unsupported Answer Bank schema version',
            );

            expect(storedData!.schemaVersion).toBe(2);
            expect(repository.save).not.toHaveBeenCalled();
        });

        it('should reject malformed stored category data without overwriting it', async () => {
            storedData = {
                schemaVersion: 1,
                categories: null,
            } as unknown as AnswerBankData;

            await expect(service.initialize()).rejects.toThrow(
                'Invalid Answer Bank data',
            );

            expect(repository.save).not.toHaveBeenCalled();
        });

        it('should reject a future schema version with an unknown payload shape without overwriting it', async () => {
            storedData = {
                schemaVersion: 2,
                categories: 'future-format',
            } as unknown as AnswerBankData;

            await expect(service.initialize()).rejects.toThrow(
                'Unsupported Answer Bank schema version: 2',
            );

            expect(repository.save).not.toHaveBeenCalled();
        });

        it.each([false, 0, ''])(
            'should reject falsy malformed stored value (%j) without overwriting it',
            async (corruptedValue) => {
                storedData = corruptedValue as unknown as AnswerBankData;

                await expect(service.initialize()).rejects.toThrow(
                    'Invalid Answer Bank data',
                );

                expect(repository.save).not.toHaveBeenCalled();
            },
        );

        it('should reject stored data with a disabled preferred answer', async () => {
            storedData = {
                schemaVersion: 1,
                categories: [
                    {
                        id: 'cat-1',
                        name: 'Custom',
                        description: '',
                        type: 'CUSTOM',
                        matchingKeywords: [],
                        answers: [
                            {
                                id: 'ans-1',
                                text: 'Answer',
                                isPreferred: true,
                                isEnabled: false,
                                createdAt: '2026-01-01T00:00:00.000Z',
                                updatedAt: '2026-01-01T00:00:00.000Z',
                            },
                        ],
                        createdAt: '2026-01-01T00:00:00.000Z',
                        updatedAt: '2026-01-01T00:00:00.000Z',
                    },
                ],
            };

            await expect(service.initialize()).rejects.toThrow(
                'Invalid Answer Bank data',
            );

            expect(repository.save).not.toHaveBeenCalled();
        });

        it('should reject stored data with multiple preferred answers in a category', async () => {
            storedData = {
                schemaVersion: 1,
                categories: [
                    {
                        id: 'cat-1',
                        name: 'Custom',
                        description: '',
                        type: 'CUSTOM',
                        matchingKeywords: [],
                        answers: [
                            {
                                id: 'ans-1',
                                text: 'First',
                                isPreferred: true,
                                isEnabled: true,
                                createdAt: '2026-01-01T00:00:00.000Z',
                                updatedAt: '2026-01-01T00:00:00.000Z',
                            },
                            {
                                id: 'ans-2',
                                text: 'Second',
                                isPreferred: true,
                                isEnabled: true,
                                createdAt: '2026-01-01T00:00:00.000Z',
                                updatedAt: '2026-01-01T00:00:00.000Z',
                            },
                        ],
                        createdAt: '2026-01-01T00:00:00.000Z',
                        updatedAt: '2026-01-01T00:00:00.000Z',
                    },
                ],
            };

            await expect(service.initialize()).rejects.toThrow(
                'Invalid Answer Bank data',
            );

            expect(repository.save).not.toHaveBeenCalled();
        });

    });

    describe('category management', () => {
        it('should create a custom category', async () => {
            const category = await service.createCategory({
                name: 'Technical Skills',
                description: 'Technical interview answers',
                matchingKeywords: ['React', 'Node.js'],
            });

            expect(category.name).toBe('Technical Skills');
            expect(category.type).toBe('CUSTOM');
            expect(category.matchingKeywords).toEqual([
                'react',
                'node.js',
            ]);
        });

        it('should reject duplicate category names', async () => {
            await service.createCategory({ name: 'Technical Skills' });

            await expect(
                service.createCategory({ name: 'technical skills' }),
            ).rejects.toThrow('already exists');
        });

        it('should reject empty category names', async () => {
            await expect(
                service.createCategory({ name: '   ' }),
            ).rejects.toThrow('cannot be empty');
        });

        it('should rename custom categories', async () => {
            const category = await service.createCategory({
                name: 'Old Name',
            });

            const updated = await service.renameCategory(
                category.id,
                'New Name',
            );

            expect(updated.name).toBe('New Name');
        });

        it('should not rename predefined categories', async () => {
            const categories = await service.getCategories();

            await expect(
                service.renameCategory(categories[0]!.id, 'Changed Name'),
            ).rejects.toThrow('cannot be renamed');
        });

        it('should delete custom categories and their associated answers', async () => {
            const category = await service.createCategory({
                name: 'Temporary Category',
            });

            await service.addAnswer(category.id, 'Associated answer');

            await service.deleteCategory(category.id);

            expect(
                storedData!.categories.some(
                    (item) => item.id === category.id,
                ),
            ).toBe(false);
        });

        it('should not delete predefined categories', async () => {
            const categories = await service.getCategories();

            await expect(
                service.deleteCategory(categories[0]!.id),
            ).rejects.toThrow('cannot be deleted');
        });

        it('should preserve categories created concurrently', async () => {
            const [first, second] = await Promise.all([
                service.createCategory({ name: 'Frontend Skills' }),
                service.createCategory({ name: 'Backend Skills' }),
            ]);

            expect(first.name).toBe('Frontend Skills');
            expect(second.name).toBe('Backend Skills');

            expect(
                storedData!.categories.some(
                    (category) => category.id === first.id,
                ),
            ).toBe(true);

            expect(
                storedData!.categories.some(
                    (category) => category.id === second.id,
                ),
            ).toBe(true);
        });

        it('should preserve a category rename during concurrent category creation', async () => {
            const category = await service.createCategory({
                name: 'Old Category',
            });

            const [renamed, created] = await Promise.all([
                service.renameCategory(category.id, 'New Category'),
                service.createCategory({ name: 'Another Category' }),
            ]);

            expect(renamed.name).toBe('New Category');
            expect(
                storedData!.categories.some(
                    (item) => item.id === category.id && item.name === 'New Category',
                ),
            ).toBe(true);
            expect(
                storedData!.categories.some((item) => item.id === created.id),
            ).toBe(true);
        });

        it('should preserve category deletion during concurrent category creation', async () => {
            const category = await service.createCategory({
                name: 'Temporary Category',
            });

            const [, created] = await Promise.all([
                service.deleteCategory(category.id),
                service.createCategory({ name: 'Another Category' }),
            ]);

            expect(
                storedData!.categories.some((item) => item.id === category.id),
            ).toBe(false);
            expect(
                storedData!.categories.some((item) => item.id === created.id),
            ).toBe(true);
        });

    });

    describe('answer management', () => {
        it('should add an answer to a category', async () => {
            const categories = await service.getCategories();

            const answer = await service.addAnswer(
                categories[0]!.id,
                'My expected salary is negotiable.',
            );

            expect(answer.text).toBe(
                'My expected salary is negotiable.',
            );
            expect(answer.isEnabled).toBe(true);
            expect(answer.isPreferred).toBe(false);
        });

        it('should reject empty answers', async () => {
            const categories = await service.getCategories();

            await expect(
                service.addAnswer(categories[0]!.id, '   '),
            ).rejects.toThrow('cannot be empty');
        });

        it('should update an existing answer', async () => {
            const categories = await service.getCategories();

            const answer = await service.addAnswer(
                categories[0]!.id,
                'Old answer',
            );

            const updated = await service.updateAnswer(
                categories[0]!.id,
                answer.id,
                'Updated answer',
            );

            expect(updated.text).toBe('Updated answer');
        });

        it('should delete an answer', async () => {
            const categories = await service.getCategories();

            const answer = await service.addAnswer(
                categories[0]!.id,
                'Temporary answer',
            );

            await service.deleteAnswer(categories[0]!.id, answer.id);

            expect(storedData!.categories[0]!.answers).toHaveLength(0);
        });

        it('should reject operations for unknown categories', async () => {
            await expect(
                service.addAnswer('unknown-category', 'Answer'),
            ).rejects.toThrow('Category not found');
        });
        it('should preserve answers added concurrently', async () => {
            const categories = await service.getCategories();
            const categoryId = categories[0]!.id;

            const [first, second] = await Promise.all([
                service.addAnswer(categoryId, 'First concurrent answer'),
                service.addAnswer(categoryId, 'Second concurrent answer'),
            ]);

            const savedCategory = storedData!.categories.find(
                (category) => category.id === categoryId,
            )!;

            expect(savedCategory.answers).toHaveLength(2);

            expect(
                savedCategory.answers.map((answer) => answer.id),
            ).toContain(first.id);

            expect(
                savedCategory.answers.map((answer) => answer.id),
            ).toContain(second.id);
        });

        it('should preserve an answer update during concurrent answer creation', async () => {
            const categories = await service.getCategories();
            const categoryId = categories[0]!.id;

            const answer = await service.addAnswer(categoryId, 'Original answer');

            const [, created] = await Promise.all([
                service.updateAnswer(categoryId, answer.id, 'Updated answer'),
                service.addAnswer(categoryId, 'Another answer'),
            ]);

            const savedAnswers = storedData!.categories.find(
                (item) => item.id === categoryId,
            )!.answers;

            expect(
                savedAnswers.find((item) => item.id === answer.id)!.text,
            ).toBe('Updated answer');

            expect(savedAnswers.some((item) => item.id === created.id)).toBe(true);
        });

        it('should preserve answer deletion during concurrent answer creation', async () => {
            const categories = await service.getCategories();
            const categoryId = categories[0]!.id;

            const answer = await service.addAnswer(categoryId, 'Temporary answer');

            const [, created] = await Promise.all([
                service.deleteAnswer(categoryId, answer.id),
                service.addAnswer(categoryId, 'Another answer'),
            ]);

            const savedAnswers = storedData!.categories.find(
                (item) => item.id === categoryId,
            )!.answers;

            expect(savedAnswers.some((item) => item.id === answer.id)).toBe(false);
            expect(savedAnswers.some((item) => item.id === created.id)).toBe(true);
        });

        it('should serialize concurrent answer enable and disable operations', async () => {
            const categories = await service.getCategories();
            const categoryId = categories[0]!.id;

            const answer = await service.addAnswer(categoryId, 'Test answer');

            await Promise.all([
                service.setAnswerEnabled(categoryId, answer.id, false),
                service.setAnswerEnabled(categoryId, answer.id, true),
            ]);

            const savedAnswer = storedData!.categories[0]!.answers.find(
                (item) => item.id === answer.id,
            )!;

            expect(savedAnswer.isEnabled).toBe(true);
        });

    });

    describe('preferred answer rules', () => {
        it('should allow only one preferred answer per category', async () => {
            const categories = await service.getCategories();
            const categoryId = categories[0]!.id;

            const first = await service.addAnswer(categoryId, 'First');
            const second = await service.addAnswer(categoryId, 'Second');

            await service.setPreferredAnswer(categoryId, first.id);
            await service.setPreferredAnswer(categoryId, second.id);

            const answers = storedData!.categories[0]!.answers;

            expect(
                answers.filter((answer) => answer.isPreferred),
            ).toHaveLength(1);

            expect(
                answers.find((answer) => answer.id === second.id)!
                    .isPreferred,
            ).toBe(true);
        });

        it('should reject disabled preferred answers', async () => {
            const categories = await service.getCategories();
            const categoryId = categories[0]!.id;

            const answer = await service.addAnswer(categoryId, 'Answer');

            await service.setAnswerEnabled(
                categoryId,
                answer.id,
                false,
            );

            await expect(
                service.setPreferredAnswer(categoryId, answer.id),
            ).rejects.toThrow('disabled answer');
        });

        it('should clear preferred status when disabling an answer', async () => {
            const categories = await service.getCategories();
            const categoryId = categories[0]!.id;

            const answer = await service.addAnswer(categoryId, 'Answer');

            await service.setPreferredAnswer(categoryId, answer.id);

            const updated = await service.setAnswerEnabled(
                categoryId,
                answer.id,
                false,
            );

            expect(updated.isEnabled).toBe(false);
            expect(updated.isPreferred).toBe(false);
        });
        it('should maintain exactly one preferred answer during concurrent updates', async () => {
            const categories = await service.getCategories();
            const categoryId = categories[0]!.id;

            const first = await service.addAnswer(categoryId, 'First answer');
            const second = await service.addAnswer(categoryId, 'Second answer');

            await Promise.all([
                service.setPreferredAnswer(categoryId, first.id),
                service.setPreferredAnswer(categoryId, second.id),
            ]);

            const savedCategory = storedData!.categories.find(
                (category) => category.id === categoryId,
            )!;

            const preferredAnswers = savedCategory.answers.filter(
                (answer) => answer.isPreferred,
            );

            expect(preferredAnswers).toHaveLength(1);
            expect(preferredAnswers[0]!.id).toBe(second.id);
        });
    });

    describe('search', () => {
        it('should search category names', async () => {
            const results = await service.search('salary');

            expect(results.some(
                (category) => category.name === 'Salary Expectation',
            )).toBe(true);
        });

        it('should search matching keywords', async () => {
            const results = await service.search('expected ctc');

            expect(results.some(
                (category) => category.id === 'predefined-salary-expectation',
            )).toBe(true);
        });

        it('should search answer text', async () => {
            const categories = await service.getCategories();

            await service.addAnswer(
                categories[0]!.id,
                'I am looking for a backend engineering role.',
            );

            const results = await service.search('backend engineering');

            expect(results.some(
                (category) => category.id === categories[0]!.id,
            )).toBe(true);
        });

        it('should return all categories for an empty query', async () => {
            const results = await service.search('   ');

            expect(results).toHaveLength(PREDEFINED_CATEGORIES.length);
        });
    });
});
