
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

import type { Education } from '../../../core/models/profile.types';

@Component({
    selector: 'app-education-section',
    standalone: true,
    imports: [FormsModule],
    template: `
        <section class="education-section">
            <div class="section-header">
                <h2>Education</h2>

                <button
                    type="button"
                    (click)="showForm = !showForm"
                >
                    {{ showForm ? 'Cancel' : '+ Add Education' }}
                </button>
            </div>
            <div class="education-actions">
</div>

            @if (education.length === 0) {
                <p>No education added yet.</p>
            } @else {
                @for (item of education; track item.id) {
    <article class="education-card">
        <h3>{{ item.degree }}</h3>
        <p>{{ item.institution }}</p>
        <p>{{ item.fieldOfStudy }}</p>
        <p>{{ item.location || 'Location not provided' }}</p>

        <div class="education-actions">
            <button
                type="button"
                (click)="editEducation(item)"
            >
                Edit
            </button>
            <button
    type="button"
    (click)="deleteEducation(item.id)"
>
    Delete
</button>
        </div>
    </article>
}
            }

            @if (showForm) {
                <form (ngSubmit)="saveEducation()">
                    <h3>{{ editingId ? 'Edit Education' : 'Add Education' }}</h3>

                    <label>
                        Institution *
                        <input
                            type="text"
                            name="institution"
                            [(ngModel)]="form.institution"
                            required
                        />
                    </label>

                    <label>
                        Degree *
                        <input
                            type="text"
                            name="degree"
                            [(ngModel)]="form.degree"
                            required
                        />
                    </label>

                    <label>
                        Field of Study
                        <input
                            type="text"
                            name="fieldOfStudy"
                            [(ngModel)]="form.fieldOfStudy"
                        />
                    </label>

                    <label>
                        Location
                        <input
                            type="text"
                            name="location"
                            [(ngModel)]="form.location"
                        />
                    </label>

                    <label>
                        Start Date
                        <input
                            type="date"
                            name="startDate"
                            [(ngModel)]="form.startDate"
                        />
                    </label>

                    <label>
                        End Date
                        <input
                            type="date"
                            name="endDate"
                            [(ngModel)]="form.endDate"
                        />
                    </label>

                    <label>
                        Description
                        <textarea
                            name="description"
                            rows="4"
                            [(ngModel)]="form.description"
                        ></textarea>
                    </label>

                    <button
    type="submit"
    [disabled]="!form.institution.trim() || !form.degree.trim()"
>
    {{ editingId ? 'Update Education' : 'Save Education' }}
</button>

<button type="button" (click)="cancelForm()">
    Cancel
</button>
                </form>
            }
        </section>
    `,
    styles: `
        .education-section {
            margin-top: 24px;
        }

        .section-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
        }

        .education-card {
            padding: 12px;
            margin-bottom: 12px;
            border: 1px solid #ccc;
            border-radius: 6px;
        }

        h3 {
            margin-bottom: 4px;
        }

        form {
            display: flex;
            flex-direction: column;
            gap: 12px;
            margin-top: 16px;
        }

        label {
            display: flex;
            flex-direction: column;
            gap: 5px;
            font-size: 13px;
            font-weight: 600;
        }

        input,
        textarea {
            width: 100%;
            box-sizing: border-box;
            padding: 9px;
            border: 1px solid #ccc;
            border-radius: 5px;
            font: inherit;
        }

        button {
            padding: 10px 14px;
            border: 0;
            border-radius: 6px;
            background: #2563eb;
            color: white;
            cursor: pointer;
        }

        button:disabled {
            opacity: 0.5;
            cursor: not-allowed;
        }
    `,
})
export class EducationSectionComponent {
    @Input() education: Education[] = [];

    @Output() educationChange = new EventEmitter<Education[]>();

    showForm = false;

    form = this.createEmptyForm();

    private createEmptyForm(): Omit<Education, 'id'> {
        return {
            institution: '',
            degree: '',
            fieldOfStudy: '',
            location: '',
            startDate: '',
            endDate: '',
            description: '',
        };
    }

    editingId: string | null = null;

    editEducation(item: Education): void {
        this.form = {
            institution: item.institution,
            degree: item.degree,
            fieldOfStudy: item.fieldOfStudy,
            location: item.location,
            startDate: item.startDate,
            endDate: item.endDate,
            description: item.description,
        };

        this.editingId = item.id;
        this.showForm = true;
    }

    saveEducation(): void {
        const institution = this.form.institution.trim();
        const degree = this.form.degree.trim();

        if (!institution || !degree) {
            return;
        }

        if (this.editingId) {
            const updatedEducation: Education[] = this.education.map(item =>
                item.id === this.editingId
                    ? {
                        ...this.form,
                        id: this.editingId,
                        institution,
                        degree,
                    }
                    : item
            );

            this.educationChange.emit(updatedEducation);
        } else {
            const newEducation: Education = {
                ...this.form,
                id: crypto.randomUUID(),
                institution,
                degree,
            };

            this.educationChange.emit([
                ...this.education,
                newEducation,
            ]);
        }

        this.cancelForm();
    }

    cancelForm(): void {
        this.form = this.createEmptyForm();
        this.editingId = null;
        this.showForm = false;
    }

    deleteEducation(id: string): void {
        const confirmed = window.confirm(
            'Are you sure you want to delete this education record?'
        );

        if (!confirmed) {
            return;
        }

        this.educationChange.emit(
            this.education.filter(item => item.id !== id)
        );

        if (this.editingId === id) {
            this.cancelForm();
        }
    }
}
