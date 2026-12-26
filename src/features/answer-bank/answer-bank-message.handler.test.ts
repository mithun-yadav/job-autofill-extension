import { beforeEach, describe, expect, it, vi } from 'vitest';

const { answerBankServiceMock, createAnswerBankServiceMock } = vi.hoisted(
    () => {
        const service = {
            initialize: vi.fn(),
            getCategories: vi.fn(),
            createCategory: vi.fn(),
            renameCategory: vi.fn(),
            deleteCategory: vi.fn(),
            addAnswer: vi.fn(),
            updateAnswer: vi.fn(),
            deleteAnswer: vi.fn(),
            setPreferredAnswer: vi.fn(),
            setAnswerEnabled: vi.fn(),
            search: vi.fn(),
        };

        return {
            answerBankServiceMock: service,
            createAnswerBankServiceMock: vi.fn(() => service),
        };
    },
);

vi.mock('./answer-bank.factory', () => ({
    createAnswerBankService: createAnswerBankServiceMock,
}));

import { registerAnswerBankMessageHandlers } from './answer-bank-message.handler';

describe('AnswerBankMessageHandler', () => {
    let messageListener: (
        message: unknown,
        sender: chrome.runtime.MessageSender,
        sendResponse: (response?: unknown) => void,
    ) => boolean | void;

    beforeEach(() => {
        vi.clearAllMocks();

        vi.stubGlobal('chrome', {
            runtime: {
                id: 'test-extension-id',
                onMessage: {
                    addListener: vi.fn(
                        (listener) => {
                            messageListener = listener as typeof messageListener;
                        },
                    ),
                },
            },
        });

        registerAnswerBankMessageHandlers();
    });

    function sendMessage(
        message: unknown,
        sender: chrome.runtime.MessageSender = {
            id: 'test-extension-id',
            url: 'chrome-extension://test-extension-id/popup.html',
        },
    ): {
        result: boolean | void;
        response: ReturnType<typeof vi.fn>;
    } {
        const response = vi.fn();

        const result = messageListener(
            message,
            sender,
            response,
        );

        return { result, response };
    }

    it('should register the background message listener', () => {
        expect(
            chrome.runtime.onMessage.addListener,
        ).toHaveBeenCalledTimes(1);

        expect(createAnswerBankServiceMock).toHaveBeenCalledTimes(1);
    });

    it('should accept messages from trusted extension pages opened in tabs', async () => {
        const data = {
            schemaVersion: 1,
            categories: [],
        };

        answerBankServiceMock.initialize.mockResolvedValue(data);

        const { result, response } = sendMessage(
            {
                type: 'INITIALIZE_ANSWER_BANK',
                payload: undefined,
            },
            {
                id: 'test-extension-id',
                url: 'chrome-extension://test-extension-id/options.html',
                tab: { id: 123 } as chrome.tabs.Tab,
            },
        );

        expect(result).toBe(true);

        await vi.waitFor(() => {
            expect(response).toHaveBeenCalledWith({
                success: true,
                data,
            });
        });
    });

    it('should reject unknown message types', () => {
        const { result, response } = sendMessage({
            type: 'UNKNOWN_MESSAGE',
            payload: {},
        });

        expect(result).toBe(false);
        expect(response).not.toHaveBeenCalled();
    });

    it('should reject malformed message payloads', () => {
        const { result, response } = sendMessage({
            type: 'CREATE_ANSWER_CATEGORY',
            payload: {
                name: 123,
            },
        });

        expect(result).toBe(false);
        expect(response).not.toHaveBeenCalled();
        expect(
            answerBankServiceMock.createCategory,
        ).not.toHaveBeenCalled();
    });

    it('should handle initialization requests', async () => {
        const data = {
            schemaVersion: 1,
            categories: [],
        };

        answerBankServiceMock.initialize.mockResolvedValue(data);

        const { result, response } = sendMessage({
            type: 'INITIALIZE_ANSWER_BANK',
            payload: undefined,
        });

        expect(result).toBe(true);

        await vi.waitFor(() => {
            expect(response).toHaveBeenCalledWith({
                success: true,
                data,
            });
        });
    });

    it('should handle search requests', async () => {
        const categories = [{ id: 'category-1', name: 'React' }];

        answerBankServiceMock.search.mockResolvedValue(categories);

        const { response } = sendMessage({
            type: 'SEARCH_ANSWERS',
            payload: 'React',
        });

        await vi.waitFor(() => {
            expect(
                answerBankServiceMock.search,
            ).toHaveBeenCalledWith('React');

            expect(response).toHaveBeenCalledWith({
                success: true,
                data: categories,
            });
        });
    });

    it('should handle category creation requests', async () => {
        const category = {
            id: 'category-1',
            name: 'Technical Skills',
        };

        answerBankServiceMock.createCategory.mockResolvedValue(category);

        const { response } = sendMessage({
            type: 'CREATE_ANSWER_CATEGORY',
            payload: {
                name: 'Technical Skills',
            },
        });

        await vi.waitFor(() => {
            expect(
                answerBankServiceMock.createCategory,
            ).toHaveBeenCalledWith({
                name: 'Technical Skills',
            });

            expect(response).toHaveBeenCalledWith({
                success: true,
                data: category,
            });
        });
    });

    it('should return an error when the service operation fails', async () => {
        answerBankServiceMock.createCategory.mockRejectedValue(
            new Error('Category already exists.'),
        );

        const { response } = sendMessage({
            type: 'CREATE_ANSWER_CATEGORY',
            payload: {
                name: 'Existing Category',
            },
        });

        await vi.waitFor(() => {
            expect(response).toHaveBeenCalledWith({
                success: false,
                error: 'Category already exists.',
            });
        });
    });

    it('should handle operations without a return value', async () => {
        answerBankServiceMock.deleteCategory.mockResolvedValue(undefined);

        const { response } = sendMessage({
            type: 'DELETE_ANSWER_CATEGORY',
            payload: {
                categoryId: 'category-1',
            },
        });

        await vi.waitFor(() => {
            expect(
                answerBankServiceMock.deleteCategory,
            ).toHaveBeenCalledWith('category-1');

            expect(response).toHaveBeenCalledWith({
                success: true,
                data: undefined,
            });
        });
    });
    it('should handle category renaming', async () => {
        const category = { id: 'category-1', name: 'New Name' };

        answerBankServiceMock.renameCategory.mockResolvedValue(category);

        const { response } = sendMessage({
            type: 'RENAME_ANSWER_CATEGORY',
            payload: { categoryId: 'category-1', name: 'New Name' },
        });

        await vi.waitFor(() => {
            expect(answerBankServiceMock.renameCategory)
                .toHaveBeenCalledWith('category-1', 'New Name');

            expect(response).toHaveBeenCalledWith({
                success: true,
                data: category,
            });
        });
    });

    it('should handle adding an answer', async () => {
        const answer = { id: 'answer-1', text: 'My answer' };

        answerBankServiceMock.addAnswer.mockResolvedValue(answer);

        const { response } = sendMessage({
            type: 'ADD_ANSWER',
            payload: { categoryId: 'category-1', text: 'My answer' },
        });

        await vi.waitFor(() => {
            expect(answerBankServiceMock.addAnswer)
                .toHaveBeenCalledWith('category-1', 'My answer');

            expect(response).toHaveBeenCalledWith({
                success: true,
                data: answer,
            });
        });
    });

    it('should handle updating an answer', async () => {
        const answer = { id: 'answer-1', text: 'Updated answer' };

        answerBankServiceMock.updateAnswer.mockResolvedValue(answer);

        const { response } = sendMessage({
            type: 'UPDATE_ANSWER',
            payload: {
                categoryId: 'category-1',
                answerId: 'answer-1',
                text: 'Updated answer',
            },
        });

        await vi.waitFor(() => {
            expect(answerBankServiceMock.updateAnswer)
                .toHaveBeenCalledWith(
                    'category-1',
                    'answer-1',
                    'Updated answer',
                );

            expect(response).toHaveBeenCalledWith({
                success: true,
                data: answer,
            });
        });
    });

    it('should handle answer deletion', async () => {
        answerBankServiceMock.deleteAnswer.mockResolvedValue(undefined);

        const { response } = sendMessage({
            type: 'DELETE_ANSWER',
            payload: {
                categoryId: 'category-1',
                answerId: 'answer-1',
            },
        });

        await vi.waitFor(() => {
            expect(answerBankServiceMock.deleteAnswer)
                .toHaveBeenCalledWith('category-1', 'answer-1');

            expect(response).toHaveBeenCalledWith({
                success: true,
                data: undefined,
            });
        });
    });

    it('should handle setting a preferred answer', async () => {
        answerBankServiceMock.setPreferredAnswer.mockResolvedValue(undefined);

        const { response } = sendMessage({
            type: 'SET_PREFERRED_ANSWER',
            payload: {
                categoryId: 'category-1',
                answerId: 'answer-1',
            },
        });

        await vi.waitFor(() => {
            expect(answerBankServiceMock.setPreferredAnswer)
                .toHaveBeenCalledWith('category-1', 'answer-1');

            expect(response).toHaveBeenCalledWith({
                success: true,
                data: undefined,
            });
        });
    });

    it('should handle enabling or disabling an answer', async () => {
        const answer = {
            id: 'answer-1',
            text: 'My answer',
            isEnabled: false,
        };

        answerBankServiceMock.setAnswerEnabled.mockResolvedValue(answer);

        const { response } = sendMessage({
            type: 'SET_ANSWER_ENABLED',
            payload: {
                categoryId: 'category-1',
                answerId: 'answer-1',
                enabled: false,
            },
        });

        await vi.waitFor(() => {
            expect(answerBankServiceMock.setAnswerEnabled)
                .toHaveBeenCalledWith('category-1', 'answer-1', false);

            expect(response).toHaveBeenCalledWith({
                success: true,
                data: answer,
            });
        });
    });
    it('should reject messages from another extension', () => {
        const { result, response } = sendMessage(
            {
                type: 'INITIALIZE_ANSWER_BANK',
                payload: undefined,
            },
            {
                id: 'another-extension-id',
                url: 'chrome-extension://another-extension-id/popup.html',
            },
        );

        expect(result).toBe(false);
        expect(response).not.toHaveBeenCalled();
    });

    it('should reject messages without a trusted extension URL', () => {
        const { result, response } = sendMessage(
            {
                type: 'INITIALIZE_ANSWER_BANK',
                payload: undefined,
            },
            {
                id: 'test-extension-id',
                url: 'https://example.com',
            },
        );

        expect(result).toBe(false);
        expect(response).not.toHaveBeenCalled();
    });
});