
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { createDocumentServiceMock } = vi.hoisted(() => ({
    createDocumentServiceMock: vi.fn(),
}));

vi.mock('../document.factory', () => ({
    createDocumentService: createDocumentServiceMock,
}));

import { DocumentManagementComponent } from './document-management.component';
import type { DocumentService } from '../document.service';
import type { DocumentMetadata } from '../../../core/models/document.types';

describe('DocumentManagementComponent', () => {
    let component: DocumentManagementComponent;
    let service: {
        [K in keyof DocumentService]: ReturnType<typeof vi.fn>;
    };

    const sampleDocument: DocumentMetadata = {
        id: 'document-1',
        name: 'Full Stack Resume',
        originalFileName: 'resume.pdf',
        category: 'RESUME',
        format: 'PDF',
        mimeType: 'application/pdf',
        size: 1024,
        createdAt: '2026-12-23T10:00:00.000Z',
        updatedAt: '2026-12-23T10:00:00.000Z',
    };

    beforeEach(() => {
        service = {
            getAllDocuments: vi.fn().mockResolvedValue([sampleDocument]),
            getDocumentById: vi.fn(),
            uploadDocument: vi.fn().mockResolvedValue(sampleDocument),
            updateDocument: vi.fn().mockResolvedValue(sampleDocument),
            deleteDocument: vi.fn().mockResolvedValue(undefined),
            getDocumentFile: vi.fn().mockResolvedValue(
                new Blob(['test PDF content'], { type: 'application/pdf' }),
            ),
        };

        createDocumentServiceMock.mockReturnValue(service);

        component = new DocumentManagementComponent();
    });

    it('should create the component', () => {
        expect(component).toBeDefined();
    });

    it('should load documents on initialization', async () => {
        await component.loadDocuments();

        expect(service.getAllDocuments).toHaveBeenCalledOnce();
        expect(component.documents()).toEqual([sampleDocument]);
        expect(component.loading()).toBe(false);
    });

    it('should handle document loading errors', async () => {
        service.getAllDocuments.mockRejectedValue(new Error('Storage error'));

        await component.loadDocuments();

        expect(component.error()).toBe('Failed to load documents.');
        expect(component.loading()).toBe(false);
    });

    it('should select a file and generate its default name', () => {
        const file = new File(['PDF content'], 'resume.pdf', {
            type: 'application/pdf',
        });

        const input = document.createElement('input');
        Object.defineProperty(input, 'files', {
            value: [file],
        });

        component.onFileSelected({
            target: input,
        } as unknown as Event);

        expect(component.selectedFile()).toBe(file);
        expect(component.documentName()).toBe('resume');
    });

    it('should upload a selected document', async () => {
        const file = new File(['PDF content'], 'resume.pdf', {
            type: 'application/pdf',
        });

        component.selectedFile.set(file);
        component.documentName.set('My Resume');
        component.category.set('RESUME');

        const event = {
            preventDefault: vi.fn(),
        } as unknown as Event;

        await component.uploadDocument(event);

        expect(event.preventDefault).toHaveBeenCalledOnce();
        expect(service.uploadDocument).toHaveBeenCalledWith(
            file,
            'RESUME',
            'My Resume',
        );
        expect(component.selectedFile()).toBeNull();
        expect(component.documentName()).toBe('');
        expect(component.message()).toBe('Document uploaded successfully.');
    });

    it('should reject upload without a file or name', async () => {
        const event = {
            preventDefault: vi.fn(),
        } as unknown as Event;

        await component.uploadDocument(event);

        expect(service.uploadDocument).not.toHaveBeenCalled();
        expect(component.error()).toBe(
            'Please select a file and enter a document name.',
        );
    });

    it('should handle upload errors', async () => {
        const file = new File(['PDF content'], 'resume.pdf', {
            type: 'application/pdf',
        });

        service.uploadDocument.mockRejectedValue(new Error('Upload failed'));

        component.selectedFile.set(file);
        component.documentName.set('My Resume');

        await component.uploadDocument({
            preventDefault: vi.fn(),
        } as unknown as Event);

        expect(component.error()).toBe('Upload failed');
        expect(component.uploading()).toBe(false);
    });

    it('should initialize document editing', () => {
        component.startEdit(sampleDocument);

        expect(component.editingId()).toBe(sampleDocument.id);
        expect(component.editName()).toBe(sampleDocument.name);
        expect(component.editCategory()).toBe('RESUME');
    });

    it('should update document metadata', async () => {
        component.startEdit(sampleDocument);
        component.editName.set('Updated Resume');
        component.editCategory.set('COVER_LETTER');

        await component.saveDocument(sampleDocument.id);

        expect(service.updateDocument).toHaveBeenCalledWith(
            sampleDocument.id,
            {
                name: 'Updated Resume',
                category: 'COVER_LETTER',
            },
        );

        expect(component.editingId()).toBeNull();
        expect(component.message()).toBe('Document updated successfully.');
    });

    it('should reject an empty document name', async () => {
        component.startEdit(sampleDocument);
        component.editName.set('   ');

        await component.saveDocument(sampleDocument.id);

        expect(service.updateDocument).not.toHaveBeenCalled();
        expect(component.error()).toBe('Document name cannot be empty.');
    });

    it('should delete a document and remove it from the list', async () => {
        component.documents.set([sampleDocument]);
        component.confirmDeleteId.set(sampleDocument.id);

        await component.deleteDocument(sampleDocument.id);

        expect(service.deleteDocument).toHaveBeenCalledWith(sampleDocument.id);
        expect(component.documents()).toEqual([]);
        expect(component.confirmDeleteId()).toBeNull();
        expect(component.message()).toBe('Document deleted successfully.');
    });

    it('should handle deletion errors', async () => {
        service.deleteDocument.mockRejectedValue(new Error('Deletion failed'));

        await component.deleteDocument(sampleDocument.id);

        expect(component.error()).toBe('Deletion failed');
        expect(component.deletingId()).toBeNull();
    });

    it('should cancel document editing', () => {
        component.startEdit(sampleDocument);
        component.cancelEdit();

        expect(component.editingId()).toBeNull();
        expect(component.editName()).toBe('');
        expect(component.editCategory()).toBe('RESUME');
    });

    it('should format file sizes correctly', () => {
        expect(component.formatSize(500)).toBe('500 B');
        expect(component.formatSize(1024)).toBe('1.0 KB');
        expect(component.formatSize(1048576)).toBe('1.0 MB');
    });
});
