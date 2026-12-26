import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createAnswerBankMessageService } from './answer-bank-message.service';

describe('AnswerBankMessageService', () => {
    let sendMessage: ReturnType<typeof vi.fn>;
    let service: ReturnType<typeof createAnswerBankMessageService>;

    beforeEach(() => {
        sendMessage = vi.fn();

        vi.stubGlobal('chrome', {
            runtime: {
                sendMessage,
            },
        });

        service = createAnswerBankMessageService();
    });

    it('should initialize the Answer Bank through background messaging', async () => {
        const data = {
            schemaVersion: 1,
            categories: [],
        };

        sendMessage.mockResolvedValue({
            success: true,
            data,
        });

        const result = await service.initialize();

        expect(result).toEqual(data);
        expect(sendMessage).toHaveBeenCalledWith({
            type: 'INITIALIZE_ANSWER_BANK',
            payload: undefined,
        });
    });

    it('should retrieve categories through background messaging', async () => {
        const categories = [
            {
                id: 'category-1',
                name: 'Salary Expectation',
                answers: [],
            },
        ];

        sendMessage.mockResolvedValue({
            success: true,
            data: {
                schemaVersion: 1,
                categories,
            },
        });

        const result = await service.getCategories();

        expect(result).toEqual(categories);
    });

    it('should send category creation requests with the correct payload', async () => {
        const category = {
            id: 'category-1',
            name: 'Technical Skills',
            answers: [],
        };

        sendMessage.mockResolvedValue({
            success: true,
            data: category,
        });

        const result = await service.createCategory({
            name: 'Technical Skills',
        });

        expect(result).toEqual(category);
        expect(sendMessage).toHaveBeenCalledWith({
            type: 'CREATE_ANSWER_CATEGORY',
            payload: {
                name: 'Technical Skills',
            },
        });
    });

    it('should send search requests with the correct query', async () => {
        sendMessage.mockResolvedValue({
            success: true,
            data: [],
        });

        await service.search('React');

        expect(sendMessage).toHaveBeenCalledWith({
            type: 'SEARCH_ANSWERS',
            payload: 'React',
        });
    });

    it('should propagate errors returned by the background service', async () => {
        sendMessage.mockResolvedValue({
            success: false,
            error: 'Category already exists.',
        });

        await expect(
            service.createCategory({ name: 'Existing' }),
        ).rejects.toThrow('Category already exists.');
    });

    it('should reject malformed background responses', async () => {
        sendMessage.mockResolvedValue(null);

        await expect(
            service.initialize(),
        ).rejects.toThrow('Invalid response from the background service.');
    });

    it('should reject responses without a data property', async () => {
        sendMessage.mockResolvedValue({
            success: true,
        });

        await expect(
            service.initialize(),
        ).rejects.toThrow('Invalid response from the background service.');
    });

    it('should handle background communication failures', async () => {
        sendMessage.mockRejectedValue(
            new Error('Extension context unavailable'),
        );

        await expect(
            service.initialize(),
        ).rejects.toThrow(
            'Could not communicate with the extension background service.',
        );
    });
    it('should accept a successful preferred-answer response without data', async () => {
        sendMessage.mockResolvedValue({
            success: true,
        });

        await expect(
            service.setPreferredAnswer('category-1', 'answer-1'),
        ).resolves.toBeUndefined();
    });

    it('should accept a successful answer-deletion response without data', async () => {
        sendMessage.mockResolvedValue({
            success: true,
        });

        await expect(
            service.deleteAnswer('category-1', 'answer-1'),
        ).resolves.toBeUndefined();
    });

    it('should accept a successful category-deletion response without data', async () => {
        sendMessage.mockResolvedValue({
            success: true,
        });

        await expect(
            service.deleteCategory('category-1'),
        ).resolves.toBeUndefined();
    });

    it('should still reject missing data for operations that return a value', async () => {
        sendMessage.mockResolvedValue({
            success: true,
        });

        await expect(
            service.initialize(),
        ).rejects.toThrow(
            'Invalid response from the background service.',
        );
    });
});