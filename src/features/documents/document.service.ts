import type {
    DocumentCategory,
    DocumentMetadata,
} from '../../core/models/document.types';

export interface DocumentService {
    getAllDocuments(): Promise<DocumentMetadata[]>;

    getDocumentById(id: string): Promise<DocumentMetadata | null>;

    uploadDocument(
        file: File,
        category: DocumentCategory,
        name: string,
    ): Promise<DocumentMetadata>;

    updateDocument(
        id: string,
        updates: {
            name?: string;
            category?: DocumentCategory;
        },
    ): Promise<DocumentMetadata>;

    deleteDocument(id: string): Promise<void>;

    getDocumentFile(id: string): Promise<Blob | null>;
}