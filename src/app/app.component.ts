
import { Component, signal } from '@angular/core';
import type { OnInit as OnInitType } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { sendMessage } from '../core/messaging/message.service';
import {
  createProfile,
  getProfile,
} from '../features/profile/profile-message.service';

import type { UserProfile } from '../core/models/profile.types';
import type { CreateProfileInput } from '../features/profile/profile.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule],
  template: `
        <main class="popup">
            <h1>Job Autofill</h1>
            <p>Your job application assistant.</p>

            @if (loadingProfile()) {
                <p>Loading profile...</p>
            } @else if (profile()) {
                <section>
                    <h2>Your Profile</h2>
                    <p><strong>Name:</strong> {{ profile()!.personal.fullName }}</p>
                    <p><strong>Email:</strong> {{ profile()!.personal.email }}</p>
                    <p><strong>Phone:</strong> {{ profile()!.personal.phone }}</p>
                    <button type="button" (click)="startAutofill()">
                        Start Autofill
                    </button>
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

                        <button type="submit" [disabled]="savingProfile()">
                            {{ savingProfile() ? 'Saving...' : 'Save Profile' }}
                        </button>
                    </form>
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
            padding: 24px;
            font-family: Arial, sans-serif;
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
        }

        button:disabled {
            opacity: 0.6;
            cursor: not-allowed;
        }

        .message {
            margin-top: 12px;
            font-size: 13px;
        }
    `,
})
export class AppComponent implements OnInitType {
  loadingProfile = signal(true);
  savingProfile = signal(false);

  profile = signal<UserProfile | null>(null);
  message = signal('');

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

  ngOnInit(): void {
    void this.loadProfile();
  }

  async loadProfile(): Promise<void> {
    this.loadingProfile.set(true);

    try {
      const response = await getProfile();

      if (!response.success) {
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

  async startAutofill(): Promise<void> {
    this.message.set('');

    try {
      const response = await sendMessage('START_AUTOFILL', undefined);

      if (!response.success) {
        this.message.set(response.error);
        return;
      }

      this.message.set(
        `Filled: ${response.data.filledFields}, Skipped: ${response.data.skippedFields}`,
      );
    } catch {
      this.message.set('Unable to communicate with the extension.');
    }
  }
}
