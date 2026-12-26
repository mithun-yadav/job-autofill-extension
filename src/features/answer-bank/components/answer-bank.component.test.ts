import { beforeEach, describe, expect, it, vi } from 'vitest';

const { createAnswerBankMessageServiceMock } = vi.hoisted(() => ({
    createAnswerBankMessageServiceMock: vi.fn(),
}));

vi.mock('../answer-bank-message.service', () => ({
    createAnswerBankMessageService: createAnswerBankMessageServiceMock,
}));

import { AnswerBankComponent } from './answer-bank.component';
import type { AnswerBankService } from '../answer-bank.service';
import type { AnswerCategory } from '../answer-bank.types';

describe('AnswerBankComponent', () => {
    let component: AnswerBankComponent;
    let service: {
        [K in keyof AnswerBankService]: ReturnType<typeof vi.fn>;
    };

    const categoryA: AnswerCategory = {
        id: 'cat-a',
        name: 'Custom Alpha',
        description: 'Alpha description',
        type: 'CUSTOM',
        matchingKeywords: ['alpha'],
        answers: [
            {
                id: 'ans-1',
                text: 'Alpha answer',
                isPreferred: false,
                isEnabled: true,
                createdAt: '2026-01-01T00:00:00.000Z',
                updatedAt: '2026-01-01T00:00:00.000Z',
            },
        ],
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
    };

    const categoryB: AnswerCategory = {
        id: 'cat-b',
        name: 'Custom Beta',
        description: 'Beta description',
        type: 'CUSTOM',
        matchingKeywords: ['beta'],
        answers: [],
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
    };

    const makeInputEvent = (value: string): Event => {
        const input = document.createElement('input');
        input.value = value;
        return { target: input } as unknown as Event;
    };

    beforeEach(() => {
        service = {
            initialize: vi.fn().mockResolvedValue({
                schemaVersion: 1,
                categories: [categoryA, categoryB],
            }),
            getCategories: vi.fn(),
            createCategory: vi.fn(),
            renameCategory: vi.fn(),
            deleteCategory: vi.fn(),
            addAnswer: vi.fn(),
            updateAnswer: vi.fn(),
            deleteAnswer: vi.fn(),
            setPreferredAnswer: vi.fn(),
            setAnswerEnabled: vi.fn(),
            search: vi.fn().mockResolvedValue([categoryB]),
        };

        createAnswerBankMessageServiceMock.mockReturnValue(service);
        component = new AnswerBankComponent();
    });

    it('should clear edit state when search filters out the selected category', async () => {
        await component.loadCategories();

        expect(component.selectedCategoryId()).toBe('cat-a');

        component.startRenameCategory(categoryA);
        component.startEditAnswer(categoryA.answers[0]!);

        expect(component.editingCategory()).toBe(true);
        expect(component.editingAnswerId()).toBe('ans-1');

        await component.onSearch(makeInputEvent('beta'));

        expect(component.selectedCategoryId()).toBe('cat-b');
        expect(component.editingCategory()).toBe(false);
        expect(component.editingAnswerId()).toBeNull();
        expect(component.editAnswerText()).toBe('');
    });

    it('should ignore errors from stale search requests', async () => {
        await component.loadCategories();

        let rejectFirst!: (reason?: unknown) => void;
        const firstSearch = new Promise<AnswerCategory[]>((_, reject) => {
            rejectFirst = reject;
        });

        service.search
            .mockReturnValueOnce(firstSearch)
            .mockResolvedValueOnce([categoryB]);

        const consoleErrorSpy = vi
            .spyOn(console, 'error')
            .mockImplementation(() => {});

        try {
            const firstPromise = component.onSearch(makeInputEvent('a'));
            await component.onSearch(makeInputEvent('beta'));

            rejectFirst(new Error('Stale search failed'));
            await firstPromise;

            expect(component.visibleCategories()).toEqual([categoryB]);
            expect(component.actionError()).toBe('');
        } finally {
            consoleErrorSpy.mockRestore();
        }
    });
});
