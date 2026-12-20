
import type { DocumentMetadata } from '../../core/models/document.types';

export interface DocumentRepository {
    getAll(): Promise<DocumentMetadata[]>;

    getById(id: string): Promise<DocumentMetadata | null>;

    save(
        metadata: DocumentMetadata,
        file: Blob,
    ): Promise<void>;

    update(
        metadata: DocumentMetadata,
    ): Promise<void>;

    delete(id: string): Promise<void>;

    getFile(id: string): Promise<Blob | null>;
}
