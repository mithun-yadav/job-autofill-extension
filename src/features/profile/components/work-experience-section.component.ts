
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

import type { WorkExperience } from '../../../core/models/profile.types';

@Component({
    selector: 'app-work-experience-section',
    standalone: true,
    imports: [FormsModule],
    template: `
        <section class="work-experience">
            <div class="section-header">
                <h2>Work Experience</h2>

                <button
                    type="button"
                    (click)="showForm = !showForm"
                >
                    {{ showForm ? 'Cancel' : '+ Add Experience' }}
                </button>
            </div>

            @if (experiences.length === 0) {
                <p>No work experience added yet.</p>
            } @else {
                @for (experience of experiences; track experience.id) {
                    <article class="experience-card">
    <h3>{{ experience.jobTitle }}</h3>
    <p>{{ experience.company }}</p>
    <p>{{ experience.location || 'Location not provided' }}</p>

    <div class="card-actions">
        <button
            type="button"
            class="secondary"
            (click)="startEditing(experience)"
        >
            Edit
        </button>

        <button
            type="button"
            class="danger"
            (click)="deleteExperience(experience.id)"
        >
            Delete
        </button>
    </div>
</article>
                }
            }

            @if (showForm) {
                <form (ngSubmit)="saveExperience()">
                    <h3>{{ editingId ? 'Edit Work Experience' : 'Add Work Experience' }}</h3>

                    <label>
                        Company *
                        <input
                            type="text"
                            name="company"
                            [(ngModel)]="form.company"
                            required
                        />
                    </label>

                    <label>
                        Job Title *
                        <input
                            type="text"
                            name="jobTitle"
                            [(ngModel)]="form.jobTitle"
                            required
                        />
                    </label>

                    <label>
                        Employment Type
                        <select
                            name="employmentType"
                            [(ngModel)]="form.employmentType"
                        >
                            <option value="">Select employment type</option>
                            <option value="Full-time">Full-time</option>
                            <option value="Part-time">Part-time</option>
                            <option value="Contract">Contract</option>
                            <option value="Internship">Internship</option>
                            <option value="Freelance">Freelance</option>
                        </select>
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

                    <label class="checkbox-label">
                        <input
                            type="checkbox"
                            name="isCurrent"
                            [(ngModel)]="form.isCurrent"
                        />
                        I currently work here
                    </label>

                    @if (!form.isCurrent) {
                        <label>
                            End Date
                            <input
                                type="date"
                                name="endDate"
                                [(ngModel)]="form.endDate"
                            />
                        </label>
                    }

                    <label>
                        Description
                        <textarea
                            name="description"
                            rows="4"
                            [(ngModel)]="form.description"
                        ></textarea>
                    </label>

                    <div class="form-actions">
    <button
        type="submit"
        [disabled]="!form.company.trim() || !form.jobTitle.trim()"
    >
        {{ editingId ? 'Update Experience' : 'Save Experience' }}
    </button>

    <button
        type="button"
        class="secondary"
        (click)="cancelForm()"
    >
        Cancel
    </button>
</div>
                </form>
            }
        </section>
    `,
    styles: `
        .work-experience {
            margin-top: 24px;
        }

        .section-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
        }

        .experience-card {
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
        select,
        textarea {
            width: 100%;
            box-sizing: border-box;
            padding: 9px;
            border: 1px solid #ccc;
            border-radius: 5px;
            font: inherit;
        }

        .checkbox-label {
            flex-direction: row;
            align-items: center;
        }

        .checkbox-label input {
            width: auto;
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
            .card-actions {
    display: flex;
    gap: 8px;
    margin-top: 12px;
}

button.secondary {
    background: #64748b;
}

button.danger {
    background: #dc2626;
}
    .form-actions {
    display: flex;
    gap: 8px;
}

.form-actions button {
    flex: 1;
}
    `,
})
export class WorkExperienceSectionComponent {
    @Input() experiences: WorkExperience[] = [];

    @Output() experiencesChange = new EventEmitter<WorkExperience[]>();

    showForm = false;

    form = this.createEmptyForm();

    private createEmptyForm(): Omit<WorkExperience, 'id'> {
        return {
            company: '',
            jobTitle: '',
            employmentType: '',
            location: '',
            startDate: '',
            endDate: '',
            isCurrent: false,
            description: '',
        };
    }

    editingId: string | null = null;

    startEditing(experience: WorkExperience): void {
        this.form = {
            company: experience.company,
            jobTitle: experience.jobTitle,
            employmentType: experience.employmentType,
            location: experience.location,
            startDate: experience.startDate,
            endDate: experience.endDate,
            isCurrent: experience.isCurrent,
            description: experience.description,
        };

        this.editingId = experience.id;
        this.showForm = true;
    }

    deleteExperience(id: string): void {
        const confirmed = window.confirm(
            'Are you sure you want to delete this work experience?',
        );

        if (!confirmed) {
            return;
        }

        const updatedExperiences = this.experiences.filter(
            experience => experience.id !== id,
        );

        this.experiencesChange.emit(updatedExperiences);

        if (this.editingId === id) {
            this.cancelForm();
        }
    }
    cancelForm(): void {
        this.form = this.createEmptyForm();
        this.editingId = null;
        this.showForm = false;
    }

    saveExperience(): void {
        const company = this.form.company.trim();
        const jobTitle = this.form.jobTitle.trim();

        if (!company || !jobTitle) {
            return;
        }

        const experience: WorkExperience = {
            ...this.form,
            id: this.editingId ?? crypto.randomUUID(),
            company,
            jobTitle,
            endDate: this.form.isCurrent ? '' : this.form.endDate,
        };

        const updatedExperiences = this.editingId
            ? this.experiences.map(item =>
                item.id === this.editingId ? experience : item,
            )
            : [...this.experiences, experience];

        this.experiencesChange.emit(updatedExperiences);

        this.cancelForm();
    }
}
