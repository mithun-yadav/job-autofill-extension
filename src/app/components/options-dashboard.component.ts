import { Component, signal } from '@angular/core';
import { DocumentManagementComponent } from '../../features/documents/components/document-management.component';
import { AnswerBankComponent } from '../../features/answer-bank/components/answer-bank.component';

type DashboardSection = 'DOCUMENTS' | 'ANSWER_BANK' | 'PROFILE';

@Component({
    selector: 'app-options-dashboard',
    standalone: true,
    imports: [DocumentManagementComponent, AnswerBankComponent],
    template: `
        <div class="dashboard">
            <aside class="sidebar">
                <div class="brand">
                    <h2>Job Autofill</h2>
                    <span>Settings</span>
                </div>

                <nav>
                    <button
                        type="button"
                        [class.active]="activeSection() === 'DOCUMENTS'"
                        (click)="setActiveSection('DOCUMENTS')"
                    >
                        <span>Documents</span>
                    </button>

                    <button
                        type="button"
                        [class.active]="activeSection() === 'ANSWER_BANK'"
                        (click)="setActiveSection('ANSWER_BANK')"
                    >
                        <span>Answer Bank</span>
                    </button>

                    <button
                        type="button"
                        [class.active]="activeSection() === 'PROFILE'"
                        (click)="setActiveSection('PROFILE')"
                    >
                        <span>Profile</span>
                    </button>
                </nav>

                <div class="sidebar-footer">
                    <span>Job Application Assistant</span>
                    <small>Version 1.0.0</small>
                </div>
            </aside>

            <main class="main-content">
                @if (activeSection() === 'DOCUMENTS') {
                    <app-document-management />
                } @else if (activeSection() === 'ANSWER_BANK') {
    <app-answer-bank />
} @else {
                    <section class="placeholder">
                        <h1>Profile</h1>
                        <p>Your personal and professional profile settings will appear here.</p>
                    </section>
                }
            </main>
        </div>
    `,
    styles: `
        :host {
            display: block;
            min-height: 100vh;
        }

        .dashboard {
            display: flex;
            min-height: 100vh;
            background: #f8fafc;
        }

        .sidebar {
            width: 240px;
            flex-shrink: 0;
            display: flex;
            flex-direction: column;
            background: #111827;
            color: white;
            padding: 24px 16px;
            box-sizing: border-box;
        }

        .brand {
            padding: 0 12px 32px;
        }

        .brand h2 {
            margin: 0 0 4px;
            font-size: 20px;
        }

        .brand span,
        .sidebar-footer {
            color: #9ca3af;
            font-size: 13px;
        }

        nav {
            display: flex;
            flex-direction: column;
            gap: 6px;
        }

        nav button {
            width: 100%;
            padding: 12px;
            text-align: left;
            color: #d1d5db;
            background: transparent;
            border: 0;
            border-radius: 6px;
            cursor: pointer;
            font: inherit;
        }

        nav button:hover {
            background: #1f2937;
        }

        nav button.active {
            background: #2563eb;
            color: white;
        }

        .sidebar-footer {
            display: flex;
            flex-direction: column;
            gap: 6px;
            margin-top: auto;
            padding: 12px;
        }

        .main-content {
            flex: 1;
            min-width: 0;
            padding: 32px;
            box-sizing: border-box;
        }

        .placeholder {
            max-width: 900px;
            margin: 0 auto;
        }

        @media (max-width: 700px) {
            .sidebar {
                width: 180px;
            }

            .main-content {
                padding: 20px;
            }
        }
    `,
})
export class OptionsDashboardComponent {
    readonly activeSection = signal<DashboardSection>('DOCUMENTS');

    setActiveSection(section: DashboardSection): void {
        this.activeSection.set(section);
    }
}