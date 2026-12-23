
import { Component, computed, signal, type OnInit } from '@angular/core';

import type {
    Answer,
    AnswerCategory,
} from '../answer-bank.types';

import { createAnswerBankService } from '../answer-bank.factory';

@Component({
    selector: 'app-answer-bank',
    standalone: true,
    template: `
        <div class="answer-bank">
            <header class="page-header">
                <div>
                    <h1>Answer Bank</h1>
                    <p>
                        Manage reusable answers for your job applications.
                    </p>
                </div>
            </header>

            @if (isLoading()) {
                <div class="status-message">Loading your answers...</div>
            } @else if (errorMessage()) {
                <div class="error-message">{{ errorMessage() }}</div>
            } @else {
                <div class="content-layout">
                    <aside class="category-panel">
                        <h2>Categories</h2>

                        @for (category of categories(); track category.id) {
                            <button
                                type="button"
                                class="category-button"
                                [class.active]="
                                    selectedCategoryId() === category.id
                                "
                                (click)="selectCategory(category.id)"
                            >
                                <span class="category-name">
                                    {{ category.name }}
                                </span>

                                <span class="answer-count">
                                    {{ category.answers.length }}
                                </span>
                            </button>
                        } @empty {
                            <p class="empty-message">
                                No categories available.
                            </p>
                        }
                    </aside>

                    <section class="answers-panel">
                        @if (selectedCategory(); as category) {
                            <div class="category-header">
                                <div>
                                    <h2>{{ category.name }}</h2>
                                    <p>{{ category.description }}</p>
                                </div>

                                <span class="category-type">
                                    {{ category.type === 'PREDEFINED'
                                        ? 'Default category'
                                        : 'Custom category' }}
                                </span>
                            </div>

                            <div class="add-answer-form">
    <h3>Add a new answer</h3>

    <textarea
        rows="4"
        placeholder="Write your reusable job application answer..."
        [value]="newAnswerText()"
        (input)="newAnswerText.set($any($event.target).value)"
    ></textarea>

    @if (actionError()) {
        <p class="action-error">{{ actionError() }}</p>
    }

    <button
        type="button"
        class="save-button"
        [disabled]="!newAnswerText().trim() || isSavingAnswer()"
        (click)="addAnswer()"
    >
        {{ isSavingAnswer() ? 'Saving...' : 'Save Answer' }}
    </button>
</div>

                            <div class="answers-list">
                                <h3>Saved answers</h3>

                                @for (
                                    answer of category.answers;
                                    track answer.id
                                ) {
                                    <article
                                        class="answer-card"
                                        [class.disabled]="!answer.isEnabled"
                                    >
                                        <div class="answer-card-header">
                                            <div class="answer-status">
                                                @if (answer.isPreferred) {
                                                    <span class="preferred">
                                                        Preferred
                                                    </span>
                                                }

                                                @if (!answer.isEnabled) {
                                                    <span class="disabled-label">
                                                        Disabled
                                                    </span>
                                                }
                                            </div>
                                        </div>

                                        <p class="answer-text">
                                            {{ answer.text }}
                                        </p>
                                    </article>
                                } @empty {
                                    <div class="empty-state">
                                        <h3>No answers yet</h3>
                                        <p>
                                            Add reusable answers to this
                                            category in the next step.
                                        </p>
                                    </div>
                                }
                            </div>
                        } @else {
                            <div class="empty-state">
                                <h3>Select a category</h3>
                                <p>
                                    Choose a category to view its saved answers.
                                </p>
                            </div>
                        }
                    </section>
                </div>
            }
        </div>
    `,
    styles: `
        :host {
            display: block;
            width: 100%;
        }

        .answer-bank {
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

        .page-header p,
        .category-header p {
            margin: 0;
            color: #6b7280;
        }

        .content-layout {
            display: grid;
            grid-template-columns: 260px minmax(0, 1fr);
            gap: 24px;
            align-items: start;
        }

        .category-panel,
        .answers-panel {
            background: white;
            border: 1px solid #e5e7eb;
            border-radius: 10px;
            padding: 20px;
        }

        .category-panel h2,
        .answers-list h3 {
            margin: 0 0 16px;
            font-size: 16px;
            color: #111827;
        }

        .category-button {
            display: flex;
            justify-content: space-between;
            align-items: center;
            width: 100%;
            padding: 11px 12px;
            margin-bottom: 5px;
            border: 0;
            border-radius: 6px;
            background: transparent;
            color: #374151;
            text-align: left;
            cursor: pointer;
            font: inherit;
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
            font-size: 12px;
            color: #6b7280;
        }

        .category-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            gap: 16px;
            margin-bottom: 28px;
        }

        .category-header h2 {
            margin: 0 0 8px;
            font-size: 20px;
            color: #111827;
        }

        .category-header p {
            font-size: 14px;
        }

        .category-type {
            flex-shrink: 0;
            padding: 5px 9px;
            border-radius: 20px;
            background: #f3f4f6;
            color: #4b5563;
            font-size: 12px;
        }

        .answer-card {
            padding: 16px;
            margin-bottom: 12px;
            border: 1px solid #e5e7eb;
            border-radius: 8px;
        }

        .answer-card.disabled {
            opacity: 0.55;
        }

        .answer-card-header,
        .answer-status {
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .preferred,
        .disabled-label {
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 11px;
            font-weight: 600;
        }

        .preferred {
            background: #dcfce7;
            color: #166534;
        }

        .disabled-label {
            background: #f3f4f6;
            color: #4b5563;
        }

        .answer-text {
            margin: 12px 0 0;
            color: #374151;
            line-height: 1.6;
            white-space: pre-wrap;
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
            color: #374151;
        }

        .empty-state p,
        .empty-message {
            color: #6b7280;
            font-size: 14px;
        }

        .status-message,
        .error-message {
            padding: 20px;
            background: white;
            border-radius: 8px;
        }

        .error-message {
            color: #b91c1c;
        }

        @media (max-width: 850px) {
            .content-layout {
                grid-template-columns: 1fr;
            }
        }
            .add-answer-form {
    margin-bottom: 28px;
    padding: 18px;
    background: #f9fafb;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
}

.add-answer-form h3 {
    margin: 0 0 12px;
    font-size: 15px;
    color: #111827;
}

.add-answer-form textarea {
    display: block;
    width: 100%;
    padding: 12px;
    border: 1px solid #d1d5db;
    border-radius: 6px;
    resize: vertical;
    font: inherit;
    line-height: 1.5;
    box-sizing: border-box;
}

.add-answer-form textarea:focus {
    outline: 2px solid #93c5fd;
    border-color: #2563eb;
}

.save-button {
    margin-top: 12px;
    padding: 10px 16px;
    background: #2563eb;
    color: white;
    border: 0;
    border-radius: 6px;
    cursor: pointer;
    font: inherit;
}

.save-button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

.action-error {
    margin: 10px 0 0;
    color: #b91c1c;
    font-size: 13px;
}
    `,
})
export class AnswerBankComponent implements OnInit {
    private readonly answerBankService = createAnswerBankService();

    readonly categories = signal<AnswerCategory[]>([]);
    readonly selectedCategoryId = signal<string | null>(null);
    readonly isLoading = signal(true);
    readonly errorMessage = signal('');
    readonly newAnswerText = signal('');
    readonly isSavingAnswer = signal(false);
    readonly actionError = signal('');

    readonly selectedCategory = computed(() => {
        const id = this.selectedCategoryId();

        return this.categories().find(
            (category) => category.id === id,
        ) ?? null;
    });

    async ngOnInit(): Promise<void> {
        await this.loadCategories();
    }

    selectCategory(categoryId: string): void {
        this.selectedCategoryId.set(categoryId);
    }

    private async loadCategories(): Promise<void> {
        this.isLoading.set(true);
        this.errorMessage.set('');

        try {
            const data = await this.answerBankService.initialize();

            this.categories.set(data.categories);

            const firstCategory = data.categories.at(0);

            if (firstCategory) {
                this.selectedCategoryId.set(firstCategory.id);
            }
        } catch (error) {
            console.error('Failed to load Answer Bank:', error);

            this.errorMessage.set(
                'Unable to load your Answer Bank. Please try again.',
            );
        } finally {
            this.isLoading.set(false);
        }
    }

    async addAnswer(): Promise<void> {
        const categoryId = this.selectedCategoryId();
        const text = this.newAnswerText().trim();

        if (!categoryId || !text || this.isSavingAnswer()) {
            return;
        }

        this.isSavingAnswer.set(true);
        this.actionError.set('');

        try {
            const answer = await this.answerBankService.addAnswer(
                categoryId,
                text,
            );

            this.categories.update((categories) =>
                categories.map((category) =>
                    category.id === categoryId
                        ? {
                            ...category,
                            answers: [...category.answers, answer],
                        }
                        : category,
                ),
            );

            this.newAnswerText.set('');
        } catch (error) {
            console.error('Failed to save answer:', error);

            this.actionError.set(
                error instanceof Error
                    ? error.message
                    : 'Unable to save this answer.',
            );
        } finally {
            this.isSavingAnswer.set(false);
        }
    }
}
