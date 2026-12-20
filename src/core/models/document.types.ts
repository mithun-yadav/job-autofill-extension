export type DocumentCategory = 'RESUME' | 'COVER_LETTER';

export type SupportedDocumentFormat = 'PDF' | 'DOCX';

export interface DocumentMetadata {
    id: string;

    name: string;
    originalFileName: string;

    category: DocumentCategory;
    format: SupportedDocumentFormat;
    mimeType: string;

    size: number;

    createdAt: string;
    updatedAt: string;
}