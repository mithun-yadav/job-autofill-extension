
import { describe, expect, it, vi } from 'vitest';

import type { StorageAdapter } from '../../core/storage/storage.adapter';
import type { AnswerBankData } from './answer-bank.types';

import { AnswerBankRepositoryImpl } from './answer-bank.repository.impl';

describe('AnswerBankRepositoryImpl', () => {
    const createStorageMock = (): StorageAdapter => ({
        get: vi.fn(),
        set: vi.fn(),
        remove: vi.fn(),
    });

    it('should retrieve Answer Bank data', async () => {
        const storage = createStorageMock();

        const expectedData: AnswerBankData = {
            schemaVersion: 1,
            categories: [],
        };

        vi.mocked(storage.get).mockResolvedValue(expectedData);

        const repository = new AnswerBankRepositoryImpl(storage);

        const result = await repository.get();

        expect(result).toEqual(expectedData);
        expect(storage.get).toHaveBeenCalledWith('answerBank');
    });

    it('should return null when no data exists', async () => {
        const storage = createStorageMock();

        vi.mocked(storage.get).mockResolvedValue(null);

        const repository = new AnswerBankRepositoryImpl(storage);

        const result = await repository.get();

        expect(result).toBeNull();
    });

    it('should save Answer Bank data', async () => {
        const storage = createStorageMock();

        const data: AnswerBankData = {
            schemaVersion: 1,
            categories: [],
        };

        const repository = new AnswerBankRepositoryImpl(storage);

        await repository.save(data);

        expect(storage.set).toHaveBeenCalledWith(
            'answerBank',
            data,
        );
    });

    it('should propagate storage errors when reading', async () => {
        const storage = createStorageMock();

        vi.mocked(storage.get).mockRejectedValue(
            new Error('Storage unavailable'),
        );

        const repository = new AnswerBankRepositoryImpl(storage);

        await expect(repository.get()).rejects.toThrow(
            'Storage unavailable',
        );
    });

    it('should propagate storage errors when saving', async () => {
        const storage = createStorageMock();

        vi.mocked(storage.set).mockRejectedValue(
            new Error('Storage unavailable'),
        );

        const repository = new AnswerBankRepositoryImpl(storage);

        await expect(
            repository.save({
                schemaVersion: 1,
                categories: [],
            }),
        ).rejects.toThrow('Storage unavailable');
    });
});
