import { beforeEach, describe, expect, it, vi } from 'vitest';

import type {
    DocumentCategory,
    DocumentMetadata,
} from '../../core/models/document.types';

import type { DocumentRepository } from './document.repository';
import { DocumentServiceImpl } from './document.service.impl';

describe('DocumentServiceImpl', () => {
    let repository: DocumentRepository;
    let service: DocumentServiceImpl;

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

    const createPdfFile = (
        name = 'resume.pdf',
        type = 'application/pdf',
        content = 'Resume content',
    ): File => new File([content], name, { type });

    const createDocxFile = (): File =>
        new File(
            ['DOCX content'],
            'resume.docx',
            {
                type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            },
        );

    beforeEach(() => {
        repository = {
            getAll: vi.fn(async () => []),
            getById: vi.fn(async () => sampleMetadata),
            save: vi.fn(async () => { }),
            update: vi.fn(async () => { }),
            delete: vi.fn(async () => { }),
            getFile: vi.fn(async () => null),
        };

        service = new DocumentServiceImpl(repository);
    });

    it('should upload a valid PDF document', async () => {
        const file = createPdfFile();

        const result = await service.uploadDocument(
            file,
            'RESUME',
            'My Resume',
        );

        expect(result.name).toBe('My Resume');
        expect(result.format).toBe('PDF');
        expect(result.mimeType).toBe('application/pdf');
        expect(result.category).toBe('RESUME');

        expect(repository.save).toHaveBeenCalledWith(
            result,
            file,
        );
    });

    it('should upload a valid DOCX document', async () => {
        const file = createDocxFile();

        const result = await service.uploadDocument(
            file,
            'RESUME',
            'My DOCX Resume',
        );

        expect(result.format).toBe('DOCX');

        expect(repository.save).toHaveBeenCalledWith(
            result,
            file,
        );
    });

    it('should accept uppercase file extensions', async () => {
        const file = createPdfFile(
            'RESUME.PDF',
            'application/pdf',
        );

        const result = await service.uploadDocument(
            file,
            'RESUME',
            'My Resume',
        );

        expect(result.format).toBe('PDF');
    });

    it('should generate a document ID and timestamps', async () => {
        const result = await service.uploadDocument(
            createPdfFile(),
            'RESUME',
            'My Resume',
        );

        expect(result.id).toBeTruthy();
        expect(result.createdAt).toBeTruthy();
        expect(result.updatedAt).toBe(result.createdAt);
    });

    it('should reject unsupported file formats', async () => {
        const file = new File(
            ['Executable content'],
            'resume.exe',
            { type: 'application/octet-stream' },
        );

        await expect(
            service.uploadDocument(file, 'RESUME', 'Resume'),
        ).rejects.toThrow('Unsupported file format');

        expect(repository.save).not.toHaveBeenCalled();
    });

    it('should reject mismatched MIME types', async () => {
        const file = createPdfFile(
            'resume.pdf',
            'application/msword',
        );

        await expect(
            service.uploadDocument(file, 'RESUME', 'Resume'),
        ).rejects.toThrow('MIME type do not match');

        expect(repository.save).not.toHaveBeenCalled();
    });

    it('should reject empty files', async () => {
        const file = new File([], 'resume.pdf', {
            type: 'application/pdf',
        });

        await expect(
            service.uploadDocument(file, 'RESUME', 'Resume'),
        ).rejects.toThrow('Empty files');

        expect(repository.save).not.toHaveBeenCalled();
    });

    it('should reject files larger than 10 MB', async () => {
        const content = new Uint8Array(10 * 1024 * 1024 + 1);

        const file = new File(
            [content],
            'large-resume.pdf',
            { type: 'application/pdf' },
        );

        await expect(
            service.uploadDocument(file, 'RESUME', 'Resume'),
        ).rejects.toThrow('10 MB');

        expect(repository.save).not.toHaveBeenCalled();
    });

    it('should accept files exactly 10 MB in size', async () => {
        const content = new Uint8Array(10 * 1024 * 1024);

        const file = new File(
            [content],
            'resume.pdf',
            { type: 'application/pdf' },
        );

        const result = await service.uploadDocument(
            file,
            'RESUME',
            'Resume',
        );

        expect(result.size).toBe(10 * 1024 * 1024);
        expect(repository.save).toHaveBeenCalled();
    });

    it('should reject an empty document name', async () => {
        await expect(
            service.uploadDocument(
                createPdfFile(),
                'RESUME',
                '   ',
            ),
        ).rejects.toThrow('Document name cannot be empty.');

        expect(repository.save).not.toHaveBeenCalled();
    });

    it('should reject an invalid document category', async () => {
        await expect(
            service.uploadDocument(
                createPdfFile(),
                'INVALID' as DocumentCategory,
                'Resume',
            ),
        ).rejects.toThrow('Invalid document category.');

        expect(repository.save).not.toHaveBeenCalled();
    });

    it('should retrieve all documents', async () => {
        vi.mocked(repository.getAll).mockResolvedValue([
            sampleMetadata,
        ]);

        const result = await service.getAllDocuments();

        expect(result).toEqual([sampleMetadata]);
        expect(repository.getAll).toHaveBeenCalled();
    });

    it('should update document metadata', async () => {
        const result = await service.updateDocument(
            'document-1',
            { name: 'Updated Resume' },
        );

        expect(result.name).toBe('Updated Resume');
        expect(repository.update).toHaveBeenCalledWith(result);
    });

    it('should reject updating a missing document', async () => {
        vi.mocked(repository.getById).mockResolvedValue(null);

        await expect(
            service.updateDocument('missing', {
                name: 'Updated Resume',
            }),
        ).rejects.toThrow('was not found');

        expect(repository.update).not.toHaveBeenCalled();
    });

    it('should delete an existing document', async () => {
        await service.deleteDocument('document-1');

        expect(repository.delete).toHaveBeenCalledWith('document-1');
    });

    it('should reject deleting a missing document', async () => {
        vi.mocked(repository.getById).mockResolvedValue(null);

        await expect(
            service.deleteDocument('missing'),
        ).rejects.toThrow('was not found');

        expect(repository.delete).not.toHaveBeenCalled();
    });

    it('should retrieve a document file', async () => {
        const file = createPdfFile();

        vi.mocked(repository.getFile).mockResolvedValue(file);

        const result = await service.getDocumentFile('document-1');

        expect(result).toBe(file);
        expect(repository.getFile).toHaveBeenCalledWith('document-1');
    });

    it('should reject an empty document ID', async () => {
        await expect(
            service.getDocumentById(''),
        ).rejects.toThrow('Document ID cannot be empty.');
    });
});