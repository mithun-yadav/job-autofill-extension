
import type { StorageAdapter } from '../../core/storage/storage.adapter';
import type { DocumentMetadata } from '../../core/models/document.types';

import type { DocumentRepository } from './document.repository';
import type { DocumentFileStorage } from './storage/document-file-storage';

const DOCUMENT_METADATA_KEY = 'documents';

export class DocumentRepositoryImpl implements DocumentRepository {
    constructor(
        private readonly metadataStorage: StorageAdapter,
        private readonly fileStorage: DocumentFileStorage,
    ) { }

    async getAll(): Promise<DocumentMetadata[]> {
        return this.getMetadata();
    }

    async getById(id: string): Promise<DocumentMetadata | null> {
        const documents = await this.getMetadata();

        return documents.find(document => document.id === id) ?? null;
    }

    async save(
        metadata: DocumentMetadata,
        file: Blob,
    ): Promise<void> {
        const existingDocument = await this.getById(metadata.id);

        if (existingDocument) {
            throw new Error(
                `Document with ID "${metadata.id}" already exists.`,
            );
        }

        // Save the binary file first.
        await this.fileStorage.save(metadata.id, file);

        try {
            const documents = await this.getMetadata();

            await this.metadataStorage.set(
                DOCUMENT_METADATA_KEY,
                [...documents, metadata],
            );
        } catch (error) {
            // Compensate if metadata persistence fails.
            try {
                await this.fileStorage.delete(metadata.id);
            } catch {
                // Preserve the original persistence error.
            }

            throw error;
        }
    }

    async update(metadata: DocumentMetadata): Promise<void> {
        const documents = await this.getMetadata();

        const documentExists = documents.some(
            document => document.id === metadata.id,
        );

        if (!documentExists) {
            throw new Error(
                `Document with ID "${metadata.id}" was not found.`,
            );
        }

        const updatedDocuments = documents.map(document =>
            document.id === metadata.id ? metadata : document,
        );

        await this.writeMetadata(updatedDocuments);
    }

    async delete(id: string): Promise<void> {
        const documents = await this.getMetadata();

        const documentExists = documents.some(
            document => document.id === id,
        );

        if (!documentExists) {
            // Also clean up a possible orphaned file.
            await this.fileStorage.delete(id);
            return;
        }

        // Keep a temporary reference for compensation.
        const existingFile = await this.fileStorage.get(id);

        await this.fileStorage.delete(id);

        try {
            const updatedDocuments = documents.filter(
                document => document.id !== id,
            );

            await this.writeMetadata(updatedDocuments);
        } catch (error) {
            // Restore the file if metadata deletion fails.
            if (existingFile) {
                try {
                    await this.fileStorage.save(id, existingFile);
                } catch {
                    // Preserve the original persistence error.
                }
            }

            throw error;
        }
    }

    async getFile(id: string): Promise<Blob | null> {
        return this.fileStorage.get(id);
    }

    private async getMetadata(): Promise<DocumentMetadata[]> {
        return (
            await this.metadataStorage.get<DocumentMetadata[]>(
                DOCUMENT_METADATA_KEY,
            )
        ) ?? [];
    }

    private async writeMetadata(
        documents: DocumentMetadata[],
    ): Promise<void> {
        if (documents.length === 0) {
            await this.metadataStorage.remove(DOCUMENT_METADATA_KEY);
            return;
        }

        await this.metadataStorage.set(
            DOCUMENT_METADATA_KEY,
            documents,
        );
    }
}
