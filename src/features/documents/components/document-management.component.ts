
import { Component, signal, type OnInit } from '@angular/core';
import type { DocumentCategory, DocumentMetadata } from '../../../core/models/document.types';
import { createDocumentService } from '../document.factory';

@Component({
    selector: 'app-document-management',
    standalone: true,
    template: `
        <section class="documents">
            <h2>My Documents</h2>
            <p>Manage your resumes and cover letters.</p>

            <form (submit)="uploadDocument($event)">
                <label for="documentName">Document name</label>
                <input
                    id="documentName"
                    type="text"
                    [value]="documentName()"
                    (input)="documentName.set($any($event.target).value)"
                    placeholder="e.g. Full Stack Developer Resume"
                    required
                />

                <label for="documentCategory">Category</label>
                <select
                    id="documentCategory"
                    [value]="category()"
                    (change)="category.set($any($event.target).value)"
                >
                    <option value="RESUME">Resume</option>
                    <option value="COVER_LETTER">Cover Letter</option>
                </select>

                <label for="documentFile">Choose PDF or DOCX</label>
                <input
                    id="documentFile"
                    type="file"
                    accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    (change)="onFileSelected($event)"
                    required
                />

                @if (selectedFile()) {
                    <p>Selected: {{ selectedFile()!.name }}</p>
                }

                <button
                    type="submit"
                    [disabled]="uploading() || !selectedFile() || !documentName().trim()"
                >
                    {{ uploading() ? 'Uploading...' : 'Upload Document' }}
                </button>
            </form>

            @if (loading()) {
                <p>Loading documents...</p>
            } @else if (documents().length === 0) {
                <p>No documents uploaded yet.</p>
            } @else {
                <h3>Uploaded Documents</h3>

                @for (document of documents(); track document.id) {
                    <article class="document-item">
                        
<div class="document-details">
    @if (editingId() === document.id) {
        <input
            type="text"
            [value]="editName()"
            (input)="editName.set($any($event.target).value)"
            placeholder="Document name"
        />

        <select
            [value]="editCategory()"
            (change)="editCategory.set($any($event.target).value)"
        >
            <option value="RESUME">Resume</option>
            <option value="COVER_LETTER">Cover Letter</option>
        </select>

        <button
            type="button"
            (click)="saveDocument(document.id)"
            [disabled]="savingEdit()"
        >
            {{ savingEdit() ? 'Saving...' : 'Save' }}
        </button>

        <button
            type="button"
            class="secondary"
            (click)="cancelEdit()"
        >
            Cancel
        </button>
    } @else {
        <strong>{{ document.name }}</strong>

        <p>
            {{ document.category === 'RESUME' ? 'Resume' : 'Cover Letter' }}
            · {{ document.format }}
            · {{ formatSize(document.size) }}
        </p>

        <button
            type="button"
            class="secondary"
            (click)="startEdit(document)"
        >
            Edit
        </button>
        <button
    type="button"
    class="secondary"
    (click)="downloadDocument(document)"
>
    Download
</button>
<button
    type="button"
    class="danger"
    (click)="confirmDeleteId.set(document.id)"
>
    Delete
</button>
    }
</div>

@if (confirmDeleteId() === document.id) {
    <div class="delete-confirmation">
        <p>Delete "{{ document.name }}" permanently?</p>

        <button
            type="button"
            class="danger"
            [disabled]="deletingId() === document.id"
            (click)="deleteDocument(document.id)"
        >
            {{ deletingId() === document.id ? 'Deleting...' : 'Yes, Delete' }}
        </button>

        <button
            type="button"
            class="secondary"
            [disabled]="deletingId() === document.id"
            (click)="confirmDeleteId.set(null)"
        >
            Cancel
        </button>
    </div>
}

                    </article>
                }
            }

            @if (error()) {
                <p class="error">{{ error() }}</p>
            }

            @if (message()) {
                <p class="message">{{ message() }}</p>
            }
        </section>
    `,
    styles: `
        .documents {
            margin-top: 24px;
            padding-top: 16px;
            border-top: 1px solid #ddd;
        }

        form {
            display: flex;
            flex-direction: column;
            gap: 8px;
        }

        label {
            font-size: 13px;
            font-weight: 600;
        }

        input, select {
            width: 100%;
            box-sizing: border-box;
            padding: 9px;
            border: 1px solid #ccc;
            border-radius: 5px;
            font: inherit;
        }

        .document-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 8px;
            padding: 10px 0;
            border-bottom: 1px solid #eee;
        }

        .document-item p {
            margin: 4px 0;
            font-size: 12px;
        }

        button {
            padding: 8px 12px;
            border: 0;
            border-radius: 5px;
            background: #2563eb;
            color: white;
            cursor: pointer;
        }

        button:disabled {
            opacity: 0.6;
            cursor: not-allowed;
        }

        .danger {
            background: #dc2626;
        }

        .error {
            color: #dc2626;
        }

        .message {
            color: #15803d;
        }
            .delete-confirmation {
    padding: 10px;
    margin-top: 8px;
    border: 1px solid #dc2626;
    border-radius: 6px;
}

.delete-confirmation p {
    font-size: 13px;
}
    `,
})
export class DocumentManagementComponent implements OnInit {
    private readonly documentService = createDocumentService();

    readonly documents = signal<DocumentMetadata[]>([]);
    readonly selectedFile = signal<File | null>(null);
    readonly documentName = signal('');
    readonly category = signal<DocumentCategory>('RESUME');

    readonly loading = signal(false);
    readonly uploading = signal(false);
    readonly deletingId = signal<string | null>(null);

    readonly error = signal('');
    readonly message = signal('');
    readonly editingId = signal<string | null>(null);
    readonly editName = signal('');
    readonly editCategory = signal<DocumentCategory>('RESUME');
    readonly savingEdit = signal(false);
    readonly confirmDeleteId = signal<string | null>(null);

    ngOnInit(): void {
        void this.loadDocuments();
    }

    onFileSelected(event: Event): void {
        const input = event.target as HTMLInputElement;
        const file = input.files?.[0] ?? null;

        this.selectedFile.set(file);
        this.error.set('');
        this.message.set('');

        if (file && !this.documentName().trim()) {
            this.documentName.set(
                file.name.replace(/\.[^.]+$/, ''),
            );
        }
    }

    async loadDocuments(): Promise<void> {
        this.loading.set(true);
        this.error.set('');

        try {
            const documents = await this.documentService.getAllDocuments();
            this.documents.set(documents);
        } catch {
            this.error.set('Failed to load documents.');
        } finally {
            this.loading.set(false);
        }
    }

    async uploadDocument(event: Event): Promise<void> {
        event.preventDefault();

        const file = this.selectedFile();
        const name = this.documentName().trim();

        if (!file || !name) {
            this.error.set('Please select a file and enter a document name.');
            return;
        }

        this.uploading.set(true);
        this.error.set('');
        this.message.set('');

        try {
            await this.documentService.uploadDocument(
                file,
                this.category(),
                name,
            );

            this.selectedFile.set(null);
            this.documentName.set('');
            this.message.set('Document uploaded successfully.');

            await this.loadDocuments();
        } catch (error: unknown) {
            this.error.set(
                error instanceof Error
                    ? error.message
                    : 'Failed to upload document.',
            );
        } finally {
            this.uploading.set(false);
        }
    }

    formatSize(bytes: number): string {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;

        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    }
    startEdit(document: DocumentMetadata): void {
        this.editingId.set(document.id);
        this.editName.set(document.name);
        this.editCategory.set(document.category);
        this.error.set('');
        this.message.set('');
    }

    cancelEdit(): void {
        this.editingId.set(null);
        this.editName.set('');
        this.editCategory.set('RESUME');
    }

    async saveDocument(id: string): Promise<void> {
        const name = this.editName().trim();

        if (!name) {
            this.error.set('Document name cannot be empty.');
            return;
        }

        this.savingEdit.set(true);
        this.error.set('');

        try {
            await this.documentService.updateDocument(id, {
                name,
                category: this.editCategory(),
            });

            await this.loadDocuments();

            this.cancelEdit();
            this.message.set('Document updated successfully.');
        } catch (error: unknown) {
            this.error.set(
                error instanceof Error
                    ? error.message
                    : 'Failed to update document.',
            );
        } finally {
            this.savingEdit.set(false);
        }
    }
    async downloadDocument(metadata: DocumentMetadata): Promise<void> {
        this.error.set('');
        this.message.set('');

        try {
            const file = await this.documentService.getDocumentFile(metadata.id);

            if (!file) {
                throw new Error('Document file not found in storage.');
            }

            const url = URL.createObjectURL(file);
            const anchor = globalThis.document.createElement('a');

            anchor.href = url;
            anchor.download = metadata.originalFileName;

            globalThis.document.body.appendChild(anchor);
            anchor.click();
            anchor.remove();

            setTimeout(() => URL.revokeObjectURL(url), 1000);

            this.message.set('Download started.');
        } catch (error: unknown) {
            this.error.set(
                error instanceof Error
                    ? error.message
                    : 'Failed to download document.',
            );
        }
    }
    async deleteDocument(id: string): Promise<void> {
        this.deletingId.set(id);
        this.error.set('');
        this.message.set('');

        try {
            await this.documentService.deleteDocument(id);

            this.documents.update(items =>
                items.filter(document => document.id !== id),
            );

            this.message.set('Document deleted successfully.');
            this.confirmDeleteId.set(null);
        } catch (error: unknown) {
            this.error.set(
                error instanceof Error
                    ? error.message
                    : 'Failed to delete document.',
            );
        } finally {
            this.deletingId.set(null);
        }
    }
}
