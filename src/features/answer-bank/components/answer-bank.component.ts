
import { Component, computed, signal, type OnInit } from '@angular/core';

import type {
    Answer,
    AnswerCategory,
} from '../answer-bank.types';

import { createAnswerBankMessageService } from '../answer-bank-message.service';

@Component({
    selector: 'app-answer-bank',
    standalone: true,
    template: `
        <main class="answer-bank">
            <header class="page-header">
                <div>
                    <h1>Answer Bank</h1>
                    <p>Manage reusable answers for your job applications.</p>
                </div>
            </header>

            @if (isLoading()) {
                <p class="status-message">Loading your answers...</p>
            } @else if (errorMessage()) {
                <p class="error-message">{{ errorMessage() }}</p>
                <button type="button" (click)="loadCategories()">Retry</button>
            } @else {
                <div class="content-layout">
                    <aside class="category-panel">
                        <h2>Categories</h2>

                        <input
                            type="search"
                            placeholder="Search categories and answers..."
                            aria-label="Search categories and answers"
                            [value]="searchQuery()"
                            (input)="onSearch($event)"
                        />

                        <div class="category-list">
                            @for (category of visibleCategories(); track category.id) {
                                <button
                                    type="button"
                                    class="category-button"
                                    [class.active]="selectedCategoryId() === category.id"
                                    (click)="selectCategory(category.id)"
                                >
                                    <span>{{ category.name }}</span>
                                    <span class="answer-count">
                                        {{ category.answers.length }}
                                    </span>
                                </button>
                            } @empty {
                                <p class="empty-message">No matching categories.</p>
                            }
                        </div>

                        <div class="category-create">
                            <h3>Create custom category</h3>

                            <input
                                type="text"
                                placeholder="Category name"
                                [value]="newCategoryName()"
                                (input)="newCategoryName.set(inputValue($event))"
                                (keydown.enter)="createCategory()"
                            />

                            <button
                                type="button"
                                [disabled]="!newCategoryName().trim() || isSaving()"
                                (click)="createCategory()"
                            >
                                Create Category
                            </button>
                        </div>
                    </aside>

                    <section class="answers-panel">
                        @if (selectedCategory(); as category) {
                            <header class="category-header">
                                <div>
                                    @if (editingCategory()) {
                                        <div class="inline-edit">
                                            <input
                                                type="text"
                                                [value]="editCategoryName()"
                                                (input)="editCategoryName.set(inputValue($event))"
                                            />
                                            <button
                                                type="button"
                                                [disabled]="!editCategoryName().trim() || isSaving()"
                                                (click)="renameCategory()"
                                            >
                                                Save
                                            </button>
                                            <button
                                                type="button"
                                                class="secondary"
                                                (click)="editingCategory.set(false)"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    } @else {
                                        <h2>{{ category.name }}</h2>
                                        <p>{{ category.description }}</p>
                                    }
                                </div>

                                <div class="category-actions">
                                    <span class="category-type">
                                        {{ category.type === 'PREDEFINED'
                                            ? 'Default category'
                                            : 'Custom category' }}
                                    </span>

                                    @if (category.type === 'CUSTOM' && !editingCategory()) {
                                        <button
                                            type="button"
                                            class="secondary"
                                            (click)="startRenameCategory(category)"
                                        >
                                            Rename
                                        </button>
                                        <button
                                            type="button"
                                            class="danger"
                                            [disabled]="isSaving()"
                                            (click)="deleteCategory(category)"
                                        >
                                            Delete
                                        </button>
                                    }
                                </div>
                            </header>

                            @if (actionMessage()) {
                                <p class="success-message">{{ actionMessage() }}</p>
                            }

                            @if (actionError()) {
                                <p class="error-message">{{ actionError() }}</p>
                            }

                            <section class="add-answer-form">
                                <h3>Add a new answer</h3>

                                <textarea
                                    rows="4"
                                    placeholder="Write your reusable job application answer..."
                                    [value]="newAnswerText()"
                                    (input)="newAnswerText.set(inputValue($event))"
                                ></textarea>

                                <button
                                    type="button"
                                    [disabled]="!newAnswerText().trim() || isSaving()"
                                    (click)="addAnswer()"
                                >
                                    {{ isSaving() ? 'Saving...' : 'Save Answer' }}
                                </button>
                            </section>

                            <section class="answers-list">
                                <h3>Saved answers ({{ category.answers.length }})</h3>

                                @for (answer of category.answers; track answer.id) {
                                    <article
                                        class="answer-card"
                                        [class.disabled]="!answer.isEnabled"
                                    >
                                        <div class="answer-card-header">
                                            <div class="answer-status">
                                                @if (answer.isPreferred) {
                                                    <span class="preferred">Preferred</span>
                                                }
                                                @if (!answer.isEnabled) {
                                                    <span class="disabled-label">Disabled</span>
                                                }
                                            </div>

                                            <div class="answer-actions">
                                                @if (!answer.isPreferred && answer.isEnabled) {
                                                    <button
                                                        type="button"
                                                        class="secondary"
                                                        [disabled]="isSaving()"
                                                        (click)="setPreferred(category.id, answer)"
                                                    >
                                                        Set preferred
                                                    </button>
                                                }

                                                <button
                                                    type="button"
                                                    class="secondary"
                                                    [disabled]="isSaving()"
                                                    (click)="toggleAnswer(category.id, answer)"
                                                >
                                                    {{ answer.isEnabled ? 'Disable' : 'Enable' }}
                                                </button>

                                                <button
                                                    type="button"
                                                    class="secondary"
                                                    [disabled]="isSaving()"
                                                    (click)="startEditAnswer(answer)"
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    class="danger"
                                                    [disabled]="isSaving()"
                                                    (click)="deleteAnswer(category.id, answer)"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </div>

                                        @if (editingAnswerId() === answer.id) {
                                            <textarea
                                                rows="4"
                                                [value]="editAnswerText()"
                                                (input)="editAnswerText.set(inputValue($event))"
                                            ></textarea>

                                            <div class="inline-actions">
                                                <button
                                                    type="button"
                                                    [disabled]="!editAnswerText().trim() || isSaving()"
                                                    (click)="saveAnswer(category.id, answer)"
                                                >
                                                    Save changes
                                                </button>
                                                <button
                                                    type="button"
                                                    class="secondary"
                                                    (click)="cancelEditAnswer()"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        } @else {
                                            <p class="answer-text">{{ answer.text }}</p>
                                        }
                                    </article>
                                } @empty {
                                    <div class="empty-state">
                                        <h3>No answers yet</h3>
                                        <p>Add a reusable answer to this category.</p>
                                    </div>
                                }
                            </section>
                        } @else {
                            <div class="empty-state">
                                <h3>Select a category</h3>
                                <p>Choose a category to manage its saved answers.</p>
                            </div>
                        }
                    </section>
                </div>
            }
        </main>
    `,
    styles: `
        :host {
            display: block;
            width: 100%;
        }

        * {
            box-sizing: border-box;
        }

        button, input, textarea {
            font: inherit;
        }

        button {
            padding: 9px 12px;
            border: 0;
            border-radius: 6px;
            background: #2563eb;
            color: white;
            cursor: pointer;
        }

        button:disabled {
            opacity: .5;
            cursor: not-allowed;
        }

        input, textarea {
            width: 100%;
            padding: 11px;
            border: 1px solid #d1d5db;
            border-radius: 6px;
            background: white;
        }

        input:focus, textarea:focus {
            outline: 2px solid #bfdbfe;
            border-color: #2563eb;
        }

        .answer-bank {
            width: 100%;
            max-width: 1100px;
            margin: 0 auto;
        }

        .page-header {
            margin-bottom: 28px;
        }

        .page-header h1 {
            margin: 0 0 8px;
            font-size: 26px;
            color: #111827;
        }

        .page-header p, .category-header p {
            margin: 0;
            color: #6b7280;
        }

        .content-layout {
            display: grid;
            grid-template-columns: 260px minmax(0, 1fr);
            gap: 20px;
            align-items: start;
        }

        .category-panel, .answers-panel {
            min-width: 0;
            padding: 20px;
            background: white;
            border: 1px solid #e5e7eb;
            border-radius: 10px;
        }

        .category-panel h2, .answers-list h3 {
            margin: 0 0 16px;
            font-size: 16px;
            color: #111827;
        }

        .category-list {
            margin-top: 12px;
        }

        .category-button {
            display: flex;
            justify-content: space-between;
            width: 100%;
            margin-bottom: 5px;
            padding: 11px;
            background: transparent;
            color: #374151;
            text-align: left;
        }

        .category-button:hover {
            background: #f3f4f6;
        }

        .category-button.active {
            background: #eff6ff;
            color: #1d4ed8;
            font-weight: 600;
        }

        .answer-count {
            color: #6b7280;
            font-size: 12px;
        }

        .category-create {
            display: grid;
            gap: 10px;
            margin-top: 24px;
            padding-top: 18px;
            border-top: 1px solid #e5e7eb;
        }

        .category-create h3 {
            margin: 0;
            font-size: 14px;
        }

        .category-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            gap: 16px;
            margin-bottom: 24px;
        }

        .category-header h2 {
            margin: 0 0 8px;
            font-size: 20px;
        }

        .category-actions, .answer-actions, .inline-actions {
            display: flex;
            align-items: center;
            flex-wrap: wrap;
            gap: 7px;
        }

        .category-type, .preferred, .disabled-label {
            padding: 5px 9px;
            border-radius: 20px;
            background: #f3f4f6;
            color: #4b5563;
            font-size: 12px;
        }

        .preferred {
            background: #dcfce7;
            color: #166534;
        }

        .disabled-label {
            background: #fee2e2;
            color: #991b1b;
        }

        .secondary {
            background: #e5e7eb;
            color: #374151;
        }

        .danger {
            background: #fee2e2;
            color: #991b1b;
        }

        .add-answer-form {
            display: grid;
            gap: 12px;
            margin-bottom: 28px;
            padding: 18px;
            background: #f9fafb;
            border: 1px solid #e5e7eb;
            border-radius: 8px;
        }

        .add-answer-form h3 {
            margin: 0;
            font-size: 15px;
        }

        .add-answer-form button {
            justify-self: start;
        }

        .answers-list > h3 {
            margin-bottom: 16px;
        }

        .answer-card {
            margin-bottom: 12px;
            padding: 16px;
            border: 1px solid #e5e7eb;
            border-radius: 8px;
        }

        .answer-card.disabled {
            opacity: .6;
        }

        .answer-card-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            gap: 12px;
            flex-wrap: wrap;
        }

        .answer-status {
            display: flex;
            gap: 7px;
        }

        .answer-text {
            margin: 14px 0 0;
            color: #374151;
            line-height: 1.6;
            white-space: pre-wrap;
        }

        .answer-card textarea {
            margin-top: 14px;
        }

        .inline-actions {
            margin-top: 10px;
        }

        .inline-edit {
            display: grid;
            gap: 8px;
        }

        .empty-state {
            padding: 40px 20px;
            text-align: center;
            background: #f9fafb;
            border: 1px dashed #d1d5db;
            border-radius: 8px;
        }

        .empty-state h3 {
            margin: 0 0 8px;
        }

        .empty-state p, .empty-message {
            color: #6b7280;
            font-size: 14px;
        }

        .status-message, .error-message, .success-message {
            padding: 12px;
            border-radius: 6px;
        }

        .error-message {
            color: #991b1b;
            background: #fee2e2;
        }

        .success-message {
            color: #166534;
            background: #dcfce7;
        }

        @media (max-width: 850px) {
            .content-layout {
                grid-template-columns: 1fr;
            }

            .category-header {
                flex-direction: column;
            }
        }
    `,
})
export class AnswerBankComponent implements OnInit {
    private readonly answerBankService = createAnswerBankMessageService();
    private searchRequestId = 0;

    readonly categories = signal<AnswerCategory[]>([]);
    readonly visibleCategories = signal<AnswerCategory[]>([]);
    readonly selectedCategoryId = signal<string | null>(null);

    readonly isLoading = signal(true);
    readonly isSaving = signal(false);

    readonly errorMessage = signal('');
    readonly actionError = signal('');
    readonly actionMessage = signal('');

    readonly searchQuery = signal('');
    readonly newCategoryName = signal('');
    readonly newAnswerText = signal('');

    readonly editingCategory = signal(false);
    readonly editCategoryName = signal('');

    readonly editingAnswerId = signal<string | null>(null);
    readonly editAnswerText = signal('');

    readonly selectedCategory = computed(() => {
        const id = this.selectedCategoryId();

        return this.categories().find(
            (category) => category.id === id,
        ) ?? null;
    });

    async ngOnInit(): Promise<void> {
        await this.loadCategories();
    }

    inputValue(event: Event): string {
        return (event.target as HTMLInputElement | HTMLTextAreaElement).value;
    }

    selectCategory(categoryId: string): void {
        this.selectedCategoryId.set(categoryId);
        this.clearMessages();
        this.cancelEditAnswer();
        this.editingCategory.set(false);
    }


    async loadCategories(): Promise<boolean> {
        this.isLoading.set(true);
        this.errorMessage.set('');

        try {
            const data = await this.answerBankService.initialize();
            this.categories.set(data.categories);

            const selectedId = this.selectedCategoryId();
            const selectionExists = data.categories.some(
                category => category.id === selectedId,
            );

            if (!selectionExists) {
                this.selectedCategoryId.set(data.categories[0]?.id ?? null);
            }

            await this.refreshSearch();

            return true;
        } catch (error) {
            console.error('Failed to load Answer Bank:', error);
            this.errorMessage.set(
                'Unable to load your Answer Bank. Please try again.',
            );

            return false;
        } finally {
            this.isLoading.set(false);
        }
    }


    async onSearch(event: Event): Promise<void> {
        this.searchQuery.set(this.inputValue(event));
        await this.refreshSearch();
    }

    private async refreshSearch(): Promise<void> {
        const requestId = ++this.searchRequestId;
        const query = this.searchQuery().trim();

        try {
            const results = query
                ? await this.answerBankService.search(query)
                : this.categories();

            if (requestId !== this.searchRequestId) return;

            this.visibleCategories.set(results);

            const selectedId = this.selectedCategoryId();

            const selectionExists = results.some(
                category => category.id === selectedId,
            );

            if (!selectionExists) {
                this.selectedCategoryId.set(results[0]?.id ?? null);
                this.editingCategory.set(false);
                this.cancelEditAnswer();
            }
        } catch (error) {
            if (requestId !== this.searchRequestId) return;

            console.error('Answer Bank search failed:', error);
            this.actionError.set('Unable to search your answers.');
        }
    }

    private clearMessages(): void {
        this.actionError.set('');
        this.actionMessage.set('');
    }


    private async refreshAfterMutation(message: string): Promise<void> {
        const refreshed = await this.loadCategories();

        if (!refreshed) {
            this.actionMessage.set('');
            return;
        }

        this.actionMessage.set(message);
    }


    async createCategory(): Promise<void> {
        const name = this.newCategoryName().trim();
        if (!name || this.isSaving()) return;

        this.isSaving.set(true);
        this.clearMessages();

        try {
            const category = await this.answerBankService.createCategory({ name });
            this.newCategoryName.set('');
            this.searchQuery.set('');
            this.selectedCategoryId.set(category.id);
            await this.refreshAfterMutation('Category created successfully.');
        } catch (error) {
            this.actionError.set(
                error instanceof Error ? error.message : 'Unable to create category.',
            );
        } finally {
            this.isSaving.set(false);
        }
    }

    startRenameCategory(category: AnswerCategory): void {
        this.editCategoryName.set(category.name);
        this.editingCategory.set(true);
        this.clearMessages();
    }

    async renameCategory(): Promise<void> {
        const category = this.selectedCategory();
        const name = this.editCategoryName().trim();

        if (!category || !name || this.isSaving()) return;

        this.isSaving.set(true);
        this.clearMessages();

        try {
            await this.answerBankService.renameCategory(category.id, name);
            this.editingCategory.set(false);
            await this.refreshAfterMutation('Category renamed successfully.');
        } catch (error) {
            this.actionError.set(
                error instanceof Error ? error.message : 'Unable to rename category.',
            );
        } finally {
            this.isSaving.set(false);
        }
    }

    async deleteCategory(category: AnswerCategory): Promise<void> {
        if (category.type !== 'CUSTOM' || this.isSaving()) return;

        const confirmed = window.confirm(
            `Delete "${category.name}" and all its saved answers? This cannot be undone.`,
        );

        if (!confirmed) return;

        this.isSaving.set(true);
        this.clearMessages();

        try {
            await this.answerBankService.deleteCategory(category.id);
            this.selectedCategoryId.set(null);
            await this.refreshAfterMutation('Category deleted successfully.');
        } catch (error) {
            this.actionError.set(
                error instanceof Error ? error.message : 'Unable to delete category.',
            );
        } finally {
            this.isSaving.set(false);
        }
    }

    async addAnswer(): Promise<void> {
        const category = this.selectedCategory();
        const text = this.newAnswerText().trim();

        if (!category || !text || this.isSaving()) return;

        this.isSaving.set(true);
        this.clearMessages();

        try {
            await this.answerBankService.addAnswer(category.id, text);
            this.newAnswerText.set('');
            await this.refreshAfterMutation('Answer saved successfully.');
        } catch (error) {
            this.actionError.set(
                error instanceof Error ? error.message : 'Unable to save answer.',
            );
        } finally {
            this.isSaving.set(false);
        }
    }

    startEditAnswer(answer: Answer): void {
        this.editingAnswerId.set(answer.id);
        this.editAnswerText.set(answer.text);
        this.clearMessages();
    }

    cancelEditAnswer(): void {
        this.editingAnswerId.set(null);
        this.editAnswerText.set('');
    }

    async saveAnswer(categoryId: string, answer: Answer): Promise<void> {
        const text = this.editAnswerText().trim();

        if (!text || this.isSaving()) return;

        this.isSaving.set(true);
        this.clearMessages();

        try {
            await this.answerBankService.updateAnswer(
                categoryId,
                answer.id,
                text,
            );

            this.cancelEditAnswer();
            await this.refreshAfterMutation('Answer updated successfully.');
        } catch (error) {
            this.actionError.set(
                error instanceof Error ? error.message : 'Unable to update answer.',
            );
        } finally {
            this.isSaving.set(false);
        }
    }

    async deleteAnswer(categoryId: string, answer: Answer): Promise<void> {
        if (this.isSaving()) return;

        if (!window.confirm('Delete this saved answer permanently?')) return;

        this.isSaving.set(true);
        this.clearMessages();

        try {
            await this.answerBankService.deleteAnswer(categoryId, answer.id);

            if (this.editingAnswerId() === answer.id) {
                this.cancelEditAnswer();
            }

            await this.refreshAfterMutation('Answer deleted successfully.');
        } catch (error) {
            this.actionError.set(
                error instanceof Error ? error.message : 'Unable to delete answer.',
            );
        } finally {
            this.isSaving.set(false);
        }
    }

    async setPreferred(categoryId: string, answer: Answer): Promise<void> {
        if (!answer.isEnabled || this.isSaving()) return;

        this.isSaving.set(true);
        this.clearMessages();

        try {
            await this.answerBankService.setPreferredAnswer(
                categoryId,
                answer.id,
            );

            await this.refreshAfterMutation('Preferred answer updated.');
        } catch (error) {
            this.actionError.set(
                error instanceof Error ? error.message : 'Unable to set preferred answer.',
            );
        } finally {
            this.isSaving.set(false);
        }
    }

    async toggleAnswer(categoryId: string, answer: Answer): Promise<void> {
        if (this.isSaving()) return;

        this.isSaving.set(true);
        this.clearMessages();

        try {
            await this.answerBankService.setAnswerEnabled(
                categoryId,
                answer.id,
                !answer.isEnabled,
            );

            await this.refreshAfterMutation(
                answer.isEnabled ? 'Answer disabled.' : 'Answer enabled.',
            );
        } catch (error) {
            this.actionError.set(
                error instanceof Error ? error.message : 'Unable to change answer status.',
            );
        } finally {
            this.isSaving.set(false);
        }
    }
}
