
import type { UserProfile } from '../../core/models/profile.types';

import type {
    CreateProfileInput,
    ProfileService,
} from './profile.service';

import type { ProfileRepository } from './profile.repository';

const PROFILE_SCHEMA_VERSION = 1;

export class ProfileServiceImpl implements ProfileService {
    constructor(
        private readonly repository: ProfileRepository,
    ) { }

    async createProfile(
        input: CreateProfileInput,
    ): Promise<UserProfile> {
        // Prevent accidental profile replacement.
        const existingProfile = await this.repository.getProfile();

        if (existingProfile) {
            throw new Error('A user profile already exists');
        }

        // Validate required personal information.
        this.validateProfile(input);

        const now = new Date().toISOString();

        const profile: UserProfile = {
            id: crypto.randomUUID(),

            ...input,

            createdAt: now,
            updatedAt: now,
            schemaVersion: PROFILE_SCHEMA_VERSION,
        };

        await this.repository.saveProfile(profile);

        return profile;
    }

    async getProfile(): Promise<UserProfile | null> {
        return this.repository.getProfile();
    }

    async updateProfile(
        updates: Parameters<ProfileService['updateProfile']>[0],
    ): Promise<UserProfile> {
        return this.repository.updateProfile(updates);
    }

    async deleteProfile(): Promise<void> {
        return this.repository.deleteProfile();
    }

    private validateProfile(input: CreateProfileInput): void {
        const { firstName, lastName, email } = input.personal;

        if (!firstName.trim()) {
            throw new Error('First name is required');
        }

        if (!lastName.trim()) {
            throw new Error('Last name is required');
        }

        if (!email.trim()) {
            throw new Error('Email is required');
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email.trim())) {
            throw new Error('Invalid email address');
        }
    }
}
