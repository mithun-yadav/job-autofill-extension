import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { StorageAdapter } from '../../core/storage/storage.adapter';
import type { DocumentMetadata } from '../../core/models/document.types';

import type { DocumentFileStorage } from './storage/document-file-storage';
import { DocumentRepositoryImpl } from './document.repository.impl';

describe('DocumentRepositoryImpl', () => {
    let metadataStorage: StorageAdapter;
    let fileStorage: DocumentFileStorage;
    let repository: DocumentRepositoryImpl;

    let documents: DocumentMetadata[];

    const sampleMetadata: DocumentMetadata = {
        id: 'document-1',
        name: 'My Resume',
        originalFileName: 'resume.pdf',
        category: 'RESUME',
        format: 'PDF',
        mimeType: 'application/pdf',
        size: 1024,
        createdAt: '2026-12-23T00:00:00.000Z',
        updatedAt: '2026-12-23T00:00:00.000Z',
    };

    const sampleFile = new Blob(['Resume content'], {
        type: 'application/pdf',
    });

    beforeEach(() => {
        documents = [];

        const getMock = vi.fn(
            async <T,>(_key: string): Promise<T | null> => {
                return documents as unknown as T | null;
            },
        );

        const setMock = vi.fn(
            async (_key: string, value: unknown): Promise<void> => {
                documents = value as DocumentMetadata[];
            },
        );

        const removeMock = vi.fn(
            async (_key: string): Promise<void> => {
                documents = [];
            },
        );

        metadataStorage = {
            get: getMock as StorageAdapter['get'],
            set: setMock as StorageAdapter['set'],
            remove: removeMock,
        };

        fileStorage = {
            save: vi.fn(async () => { }),
            get: vi.fn(async () => sampleFile),
            delete: vi.fn(async () => { }),
        };

        repository = new DocumentRepositoryImpl(
            metadataStorage,
            fileStorage,
        );
    });

    it('should return an empty array when no documents exist', async () => {
        const result = await repository.getAll();

        expect(result).toEqual([]);
    });

    it('should save document metadata and file', async () => {
        await repository.save(sampleMetadata, sampleFile);

        expect(fileStorage.save).toHaveBeenCalledWith(
            sampleMetadata.id,
            sampleFile,
        );

        expect(documents).toEqual([sampleMetadata]);
    });

    it('should retrieve a document by ID', async () => {
        documents = [sampleMetadata];

        const result = await repository.getById('document-1');

        expect(result).toEqual(sampleMetadata);
    });

    it('should return null for an unknown document ID', async () => {
        const result = await repository.getById('missing');

        expect(result).toBeNull();
    });

    it('should update existing document metadata', async () => {
        documents = [sampleMetadata];

        const updatedMetadata = {
            ...sampleMetadata,
            name: 'Updated Resume',
        };

        await repository.update(updatedMetadata);

        expect(documents).toEqual([updatedMetadata]);
    });

    it('should throw when updating a non-existent document', async () => {
        await expect(
            repository.update(sampleMetadata),
        ).rejects.toThrow('was not found');
    });

    it('should retrieve a document file', async () => {
        const result = await repository.getFile('document-1');

        expect(result).toBe(sampleFile);
        expect(fileStorage.get).toHaveBeenCalledWith('document-1');
    });

    it('should delete an existing document and its file', async () => {
        documents = [sampleMetadata];

        await repository.delete('document-1');

        expect(fileStorage.delete).toHaveBeenCalledWith('document-1');
        expect(documents).toEqual([]);
    });

    it('should reject duplicate document IDs', async () => {
        documents = [sampleMetadata];

        await expect(
            repository.save(sampleMetadata, sampleFile),
        ).rejects.toThrow('already exists');

        expect(fileStorage.save).not.toHaveBeenCalled();
    });

    it('should clean up the file if metadata saving fails', async () => {
        vi.mocked(metadataStorage.set).mockRejectedValueOnce(
            new Error('Storage failure'),
        );

        await expect(
            repository.save(sampleMetadata, sampleFile),
        ).rejects.toThrow('Storage failure');

        expect(fileStorage.delete).toHaveBeenCalledWith(
            sampleMetadata.id,
        );
    });
});