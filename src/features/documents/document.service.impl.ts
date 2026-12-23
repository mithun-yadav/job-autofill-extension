import type {
    DocumentCategory,
    DocumentMetadata,
    SupportedDocumentFormat,
} from '../../core/models/document.types';

import type { DocumentRepository } from './document.repository';
import type { DocumentService } from './document.service';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

const SUPPORTED_FORMATS: Record<
    string,
    {
        format: SupportedDocumentFormat;
        mimeType: string;
    }
> = {
    '.pdf': {
        format: 'PDF',
        mimeType: 'application/pdf',
    },
    '.docx': {
        format: 'DOCX',
        mimeType:
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    },
};

const VALID_CATEGORIES: DocumentCategory[] = [
    'RESUME',
    'COVER_LETTER',
];

export class DocumentServiceImpl implements DocumentService {
    constructor(
        private readonly repository: DocumentRepository,
    ) { }

    async getAllDocuments(): Promise<DocumentMetadata[]> {
        return this.repository.getAll();
    }

    async getDocumentById(
        id: string,
    ): Promise<DocumentMetadata | null> {
        this.validateId(id);

        return this.repository.getById(id);
    }

    async uploadDocument(
        file: File,
        category: DocumentCategory,
        name: string,
    ): Promise<DocumentMetadata> {
        this.validateFile(file);
        this.validateCategory(category);

        const documentName = name.trim();

        if (!documentName) {
            throw new Error('Document name cannot be empty.');
        }

        const extension = this.getFileExtension(file.name);
        const supportedFormat = SUPPORTED_FORMATS[extension];

        if (!supportedFormat) {
            throw new Error(
                'Unsupported file format. Only PDF and DOCX are allowed.',
            );
        }

        const now = new Date().toISOString();

        const metadata: DocumentMetadata = {
            id: crypto.randomUUID(),
            name: documentName,
            originalFileName: file.name,
            category,
            format: supportedFormat.format,
            mimeType: supportedFormat.mimeType,
            size: file.size,
            createdAt: now,
            updatedAt: now,
        };

        await this.repository.save(metadata, file);

        return metadata;
    }

    async updateDocument(
        id: string,
        updates: {
            name?: string;
            category?: DocumentCategory;
        },
    ): Promise<DocumentMetadata> {
        this.validateId(id);

        const existingDocument = await this.repository.getById(id);

        if (!existingDocument) {
            throw new Error(`Document with ID "${id}" was not found.`);
        }

        if (updates.name !== undefined && !updates.name.trim()) {
            throw new Error('Document name cannot be empty.');
        }

        if (updates.category !== undefined) {
            this.validateCategory(updates.category);
        }

        const updatedMetadata: DocumentMetadata = {
            ...existingDocument,
            ...(updates.name !== undefined && {
                name: updates.name.trim(),
            }),
            ...(updates.category !== undefined && {
                category: updates.category,
            }),
            updatedAt: new Date().toISOString(),
        };

        await this.repository.update(updatedMetadata);

        return updatedMetadata;
    }

    async deleteDocument(id: string): Promise<void> {
        const document = await this.repository.getById(id);

        if (!document) {
            throw new Error(`Document with ID "${id}" was not found.`);
        }

        await this.repository.delete(id);
    }

    async getDocumentFile(id: string): Promise<Blob | null> {
        this.validateId(id);

        return this.repository.getFile(id);
    }

    private validateFile(file: File): void {
        if (!file) {
            throw new Error('No file was provided.');
        }

        if (file.size === 0) {
            throw new Error('Empty files are not allowed.');
        }

        if (file.size > MAX_FILE_SIZE) {
            throw new Error('File size cannot exceed 10 MB.');
        }

        const extension = this.getFileExtension(file.name);
        const supportedFormat = SUPPORTED_FORMATS[extension];

        if (!supportedFormat) {
            throw new Error(
                'Unsupported file format. Only PDF and DOCX are allowed.',
            );
        }

        // Some browsers return an empty MIME type.
        // In that case, the validated extension is used.
        if (
            file.type &&
            file.type.toLowerCase() !== supportedFormat.mimeType
        ) {
            throw new Error(
                'File extension and MIME type do not match.',
            );
        }
    }

    private validateCategory(category: DocumentCategory): void {
        if (!VALID_CATEGORIES.includes(category)) {
            throw new Error('Invalid document category.');
        }
    }

    private validateId(id: string): void {
        if (!id || !id.trim()) {
            throw new Error('Document ID cannot be empty.');
        }
    }

    private getFileExtension(fileName: string): string {
        const lastDotIndex = fileName.lastIndexOf('.');

        if (lastDotIndex === -1) {
            return '';
        }

        return fileName.slice(lastDotIndex).toLowerCase();
    }
}