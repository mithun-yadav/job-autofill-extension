
import { Component, signal } from '@angular/core';
import type { OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { sendMessage } from '../core/messaging/message.service';
import type { WorkExperience } from '../core/models/profile.types';

import type { UserProfile } from '../core/models/profile.types';
import type { CreateProfileInput } from '../features/profile/profile.service';
import type { ProfileUpdate } from '../features/profile/profile.repository';
import { WorkExperienceSectionComponent } from '../features/profile/components/work-experience-section.component';
import { EducationSectionComponent } from '../features/profile/components/education-section.component';
import type { Education } from '../core/models/profile.types';
import { DocumentManagementComponent } from '../features/documents/components/document-management.component';
import type { AutofillReviewData } from '../features/autofill/autofill-review.types';

import {
  createProfile,
  getProfile,
  updateProfile,
  deleteProfile,
} from '../features/profile/profile-message.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    FormsModule,
    WorkExperienceSectionComponent,
    EducationSectionComponent,
    DocumentManagementComponent,
  ],
  template: `
        <main class="popup">
            <h1>Job Autofill</h1>
            <p>Your job application assistant.</p>
            <button
    type="button"
    (click)="openDocumentManager()"
>
    Open Document Manager
</button>

            @if (loadingProfile()) {
                <p>Loading profile...</p>
            } @else if (profile()) {
                <section>
                    @if (!editing()) {
                        <h2>Your Profile</h2>

                        <p>
                            <strong>Name:</strong>
                            {{ profile()!.personal.fullName }}
                        </p>

                        <p>
                            <strong>Email:</strong>
                            {{ profile()!.personal.email }}
                        </p>

                        <p>
                            <strong>Phone:</strong>
                            {{ profile()!.personal.phone || 'Not provided' }}
                        </p>

                        <p>
                            <strong>Location:</strong>
                            {{ profile()!.personal.location || 'Not provided' }}
                        </p>

                        <button
                            type="button"
                            (click)="startEditing()"
                        >
                            Edit Profile
                        </button>

                        <button
                            type="button"
                            (click)="startAutofill()"
                        >
                            Start Autofill
                        </button>

                        <button
                            type="button"
                            class="danger"
                            [disabled]="savingProfile()"
                            (click)="confirmDelete.set(true)"
                        >
                            Delete Profile
                        </button>
                    } @else {
                        <h2>Edit Your Profile</h2>

                        <form (ngSubmit)="onUpdateProfile()">
                            <label>
                                First Name *
                                <input
                                    type="text"
                                    name="editFirstName"
                                    [(ngModel)]="editForm.personal!.firstName"
                                    required
                                />
                            </label>

                            <label>
                                Last Name *
                                <input
                                    type="text"
                                    name="editLastName"
                                    [(ngModel)]="editForm.personal!.lastName"
                                    required
                                />
                            </label>

                            <label>
                                Email *
                                <input
                                    type="email"
                                    name="editEmail"
                                    [(ngModel)]="editForm.personal!.email"
                                    required
                                />
                            </label>

                            <label>
                                Phone
                                <input
                                    type="tel"
                                    name="editPhone"
                                    [(ngModel)]="editForm.personal!.phone"
                                />
                            </label>

                            <label>
                                Location
                                <input
                                    type="text"
                                    name="editLocation"
                                    [(ngModel)]="editForm.personal!.location"
                                />
                            </label>

                            <label>
                                LinkedIn URL
                                <input
                                    type="url"
                                    name="editLinkedin"
                                    [(ngModel)]="editForm.links!.linkedin"
                                />
                            </label>

                            <label>
                                GitHub URL
                                <input
                                    type="url"
                                    name="editGithub"
                                    [(ngModel)]="editForm.links!.github"
                                />
                            </label>

                            <label>
                                Portfolio URL
                                <input
                                    type="url"
                                    name="editPortfolio"
                                    [(ngModel)]="editForm.links!.portfolio"
                                />
                            </label>

                            <div class="actions">
                                <button
                                    type="submit"
                                    [disabled]="savingProfile()"
                                >
                                    {{
                                        savingProfile()
                                            ? 'Saving...'
                                            : 'Save Changes'
                                    }}
                                </button>

                                <button
                                    type="button"
                                    class="secondary"
                                    [disabled]="savingProfile()"
                                    (click)="cancelEditing()"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    }

                    @if (confirmDelete()) {
    <div class="delete-confirmation">
        <p>
            Are you sure you want to delete your profile?
            This action cannot be undone.
        </p>

        <button
            type="button"
            class="danger"
            [disabled]="savingProfile()"
            (click)="onDeleteProfile()"
        >
            {{ savingProfile() ? 'Deleting...' : 'Yes, Delete Profile' }}
        </button>

        <button
            type="button"
            class="secondary"
            [disabled]="savingProfile()"
            (click)="confirmDelete.set(false)"
        >
            Cancel
        </button>
    </div>
}
    <app-work-experience-section
    [experiences]="profile()!.workExperience"
    (experiencesChange)="onWorkExperienceChange($event)"
/>
<app-education-section
    [education]="profile()!.education"
    (educationChange)="onEducationChange($event)"
/>
                </section>
            } @else {
                <section>
                    <h2>Create Your Profile</h2>

                    <form (ngSubmit)="onCreateProfile()">
                        <label>
                            First Name *
                            <input
                                type="text"
                                name="firstName"
                                [(ngModel)]="form.personal.firstName"
                                required
                            />
                        </label>

                        <label>
                            Last Name *
                            <input
                                type="text"
                                name="lastName"
                                [(ngModel)]="form.personal.lastName"
                                required
                            />
                        </label>

                        <label>
                            Email *
                            <input
                                type="email"
                                name="email"
                                [(ngModel)]="form.personal.email"
                                required
                            />
                        </label>

                        <label>
                            Phone
                            <input
                                type="tel"
                                name="phone"
                                [(ngModel)]="form.personal.phone"
                            />
                        </label>

                        <label>
                            Location
                            <input
                                type="text"
                                name="location"
                                [(ngModel)]="form.personal.location"
                            />
                        </label>

                        <label>
                            LinkedIn URL
                            <input
                                type="url"
                                name="linkedin"
                                [(ngModel)]="form.links.linkedin"
                            />
                        </label>

                        <label>
                            GitHub URL
                            <input
                                type="url"
                                name="github"
                                [(ngModel)]="form.links.github"
                            />
                        </label>

                        <label>
                            Portfolio URL
                            <input
                                type="url"
                                name="portfolio"
                                [(ngModel)]="form.links.portfolio"
                            />
                        </label>

                        <button
                            type="submit"
                            [disabled]="savingProfile()"
                        >
                            {{
                                savingProfile()
                                    ? 'Saving...'
                                    : 'Save Profile'
                            }}
                        </button>
                    </form>
                </section>
            }
                @if (reviewData(); as review) {
    <section class="review-panel">
        <h2>Application Review</h2>

        <p><strong>Page:</strong> {{ review.pageTitle }}</p>

        <p class="page-url">{{ review.pageUrl }}</p>

        <div class="review-summary">
            <p>Total fields: {{ review.summary.total }}</p>
            <p>Matched: {{ review.summary.matched }}</p>
            <p>Needs review: {{ review.summary.multipleMatches }}</p>
            <p>Unmatched: {{ review.summary.noMatch }}</p>
        </div>

        @if (review.items.length === 0) {
            <p>No supported application fields detected.</p>
        }

        @for (item of review.items; track item.id) {
            <article class="review-item">
                <h3>{{ item.question }}</h3>

                <p>
                    <strong>Type:</strong>
                    {{ item.semanticType }}
                </p>

                <p>
                    <strong>Status:</strong>
                    {{ item.status }}
                </p>

                <p>
                    <strong>Classification confidence:</strong>
                    {{ (item.classificationConfidence * 100).toFixed(0) }}%
                </p>

                @if (item.fields.length > 0) {
                    <div class="detected-fields">
                        <strong>Detected fields:</strong>

                        @for (field of item.fields; track field.id) {
                            <p>
                                {{ field.label || field.placeholder || 'Unlabelled field' }}
                                @if (field.required) {
                                    <span class="required">*</span>
                                }
                            </p>
                        }
                    </div>
                }

                @if (item.candidates.length > 0) {
                    <div class="candidate-list">
                        <strong>Available answers:</strong>

                        @for (candidate of item.candidates; track candidate.id) {
                            <div class="candidate">
                                @if (candidate.id === item.suggestedCandidateId) {
                                    <span class="suggested-label">Suggested answer</span>
                                }

                                <p>{{ candidate.value }}</p>

                                <small>
                                    Source: {{ candidate.source }}
                                    · Confidence: {{ (candidate.confidence * 100).toFixed(0) }}%
                                </small>
                            </div>
                        }
                    </div>
                } @else {
                    <p class="no-match">
                        No matching answer found. Manual input required.
                    </p>
                }

                @if (item.reason) {
                    <p class="match-reason">{{ item.reason }}</p>
                }
            </article>
        }
    </section>
}
            @if (message()) {
                <p class="message">{{ message() }}</p>
            }
        </main>
    `,
  styles: `
        .popup {
    width: 360px;
    min-height: 200px;
    max-height: 600px;
    overflow-y: auto;
    padding: 24px;
    font-family: Arial, sans-serif;
    box-sizing: border-box;
}

        h1 {
            margin: 0 0 8px;
            font-size: 22px;
        }

        h2 {
            font-size: 17px;
        }

        p {
            color: #666;
            overflow-wrap: anywhere;
        }

        form {
            display: flex;
            flex-direction: column;
            gap: 12px;
        }

        label {
            display: flex;
            flex-direction: column;
            gap: 5px;
            font-size: 13px;
            font-weight: 600;
        }

        input {
            width: 100%;
            box-sizing: border-box;
            padding: 9px;
            border: 1px solid #ccc;
            border-radius: 5px;
            font: inherit;
        }

        button {
            padding: 10px 16px;
            border: 0;
            border-radius: 6px;
            background: #2563eb;
            color: white;
            cursor: pointer;
            margin: 4px 4px 4px 0;
        }

        button:disabled {
            opacity: 0.6;
            cursor: not-allowed;
        }

        button.secondary {
            background: #64748b;
        }

        .actions {
            display: flex;
            gap: 8px;
        }

        .message {
            margin-top: 12px;
            font-size: 13px;
        }
            button.danger {
    background: #dc2626;
}

.delete-confirmation {
    margin-top: 16px;
    padding: 12px;
    border: 1px solid #fca5a5;
    border-radius: 6px;
    background: #fef2f2;
}

.delete-confirmation p {
    color: #991b1b;
    font-size: 13px;
}
    .review-panel {
    margin-top: 20px;
    padding-top: 16px;
    border-top: 2px solid #e5e7eb;
}

.page-url {
    font-size: 11px;
    overflow-wrap: anywhere;
}

.review-summary {
    padding: 10px;
    background: #f1f5f9;
    border-radius: 6px;
}

.review-summary p {
    margin: 4px 0;
    font-size: 12px;
}

.review-item {
    margin-top: 14px;
    padding: 12px;
    border: 1px solid #d1d5db;
    border-radius: 8px;
}

.review-item h3 {
    margin-top: 0;
    font-size: 14px;
    overflow-wrap: anywhere;
}

.review-item p {
    font-size: 12px;
    overflow-wrap: anywhere;
}

.candidate {
    margin-top: 8px;
    padding: 9px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
}

.candidate p {
    color: #111827;
    white-space: pre-wrap;
}

.candidate small {
    color: #64748b;
}

.suggested-label {
    color: #15803d;
    font-size: 11px;
    font-weight: 700;
}

.no-match {
    color: #b45309;
}

.match-reason {
    font-style: italic;
}

.required {
    color: #dc2626;
}
    `,
})
export class AppComponent implements OnInit {
  loadingProfile = signal(true);
  savingProfile = signal(false);
  editing = signal(false);
  confirmDelete = signal(false);
  reviewData = signal<AutofillReviewData | null>(null);

  profile = signal<UserProfile | null>(null);
  message = signal('');

  openDocumentManager(): void {
    void chrome.runtime.openOptionsPage();
  }

  form: CreateProfileInput = {
    personal: {
      firstName: '',
      lastName: '',
      fullName: '',
      email: '',
      phone: '',
      location: '',
      address: '',
    },
    links: {
      linkedin: '',
      github: '',
      portfolio: '',
      personalWebsite: '',
    },
    workExperience: [],
    education: [],
  };

  editForm: ProfileUpdate = {};

  ngOnInit(): void {
    void this.loadProfile();
  }

  async loadProfile(): Promise<void> {
    this.loadingProfile.set(true);
    this.message.set('');

    try {
      const response = await getProfile();

      if (!response.success) {
        console.error('[Profile Debug] Failed to load profile:', response.error);
        this.message.set(response.error);
        return;
      }

      this.profile.set(response.data);
    } catch {
      this.message.set('Unable to load profile.');
    } finally {
      this.loadingProfile.set(false);
    }
  }

  async onCreateProfile(): Promise<void> {
    this.savingProfile.set(true);
    this.message.set('');

    const input: CreateProfileInput = {
      ...this.form,
      personal: {
        ...this.form.personal,
        fullName: [
          this.form.personal.firstName.trim(),
          this.form.personal.lastName.trim(),
        ].filter(Boolean).join(' '),
      },
    };

    try {
      const response = await createProfile(input);

      if (!response.success) {
        this.message.set(response.error);
        return;
      }

      this.profile.set(response.data);
      this.message.set('Profile saved successfully.');
    } catch {
      this.message.set('Unable to save profile.');
    } finally {
      this.savingProfile.set(false);
    }
  }

  startEditing(): void {
    const currentProfile = this.profile();

    if (!currentProfile) {
      return;
    }

    this.editForm = {
      personal: { ...currentProfile.personal },
      links: { ...currentProfile.links },
    };

    this.editing.set(true);
    this.message.set('');
  }

  async onDeleteProfile(): Promise<void> {
    this.savingProfile.set(true);
    this.message.set('');

    try {
      const response = await deleteProfile();

      if (!response.success) {
        this.message.set(response.error);
        return;
      }

      this.profile.set(null);
      this.confirmDelete.set(false);
      this.editing.set(false);
      this.editForm = {};

      this.message.set('Profile deleted successfully.');
    } catch {
      this.message.set('Unable to delete profile.');
    } finally {
      this.savingProfile.set(false);
    }
  }

  cancelEditing(): void {
    this.editForm = {};
    this.editing.set(false);
    this.message.set('');
  }

  async onUpdateProfile(): Promise<void> {
    this.savingProfile.set(true);
    this.message.set('');

    const personal = this.editForm.personal;

    if (!personal?.firstName?.trim() ||
      !personal.lastName?.trim() ||
      !personal.email?.trim()) {
      this.message.set('First name, last name and email are required.');
      this.savingProfile.set(false);
      return;
    }

    const updates: ProfileUpdate = {
      ...this.editForm,
      personal: {
        ...personal,
        fullName: [
          personal.firstName.trim(),
          personal.lastName.trim(),
        ].join(' '),
      },
    };

    try {
      const response = await updateProfile(updates);

      if (!response.success) {
        this.message.set(response.error);
        return;
      }

      this.profile.set(response.data);
      this.editForm = {};
      this.editing.set(false);
      this.message.set('Profile updated successfully.');
    } catch {
      this.message.set('Unable to update profile.');
    } finally {
      this.savingProfile.set(false);
    }
  }

  async startAutofill(): Promise<void> {
    this.message.set('Analyzing application form...');
    this.reviewData.set(null);

    try {
      const response = await sendMessage('START_AUTOFILL', undefined);

      if (!response.success) {
        this.message.set(response.error);
        return;
      }

      this.reviewData.set(response.data);

      const { summary } = response.data;

      this.message.set(
        `Analysis complete. ${summary.total} fields detected, ` +
        `${summary.matched} matched, ` +
        `${summary.multipleMatches} need review, ` +
        `${summary.noMatch} unmatched.`,
      );
    } catch {
      this.message.set('Unable to communicate with the extension.');
    }
  }

  async onWorkExperienceChange(
    experiences: WorkExperience[],
  ): Promise<void> {
    this.savingProfile.set(true);
    this.message.set('');

    try {
      const response = await updateProfile({
        workExperience: experiences,
      });

      if (!response.success) {
        this.message.set(response.error);
        return;
      }

      this.profile.set(response.data);
      this.message.set('Work experience saved successfully.');
    } catch {
      this.message.set('Unable to save work experience.');
    } finally {
      this.savingProfile.set(false);
    }
  }
  async onEducationChange(education: Education[]): Promise<void> {
    this.savingProfile.set(true);
    this.message.set('');

    try {
      const response = await updateProfile({ education });

      if (!response.success) {
        this.message.set(response.error);
        return;
      }

      this.profile.set(response.data);
      this.message.set('Education saved successfully.');
    } catch {
      this.message.set('Unable to save education.');
    } finally {
      this.savingProfile.set(false);
    }
  }
}
