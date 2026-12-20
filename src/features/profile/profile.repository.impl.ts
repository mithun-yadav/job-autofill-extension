
import type { StorageAdapter } from '../../core/storage/storage.adapter';

import type { UserProfile } from '../../core/models/profile.types';

import type {
    ProfileRepository,
    ProfileUpdate,
} from './profile.repository';

const PROFILE_STORAGE_KEY = 'user-profile';

export class ProfileRepositoryImpl implements ProfileRepository {
    constructor(
        private readonly storage: StorageAdapter,
    ) { }

    async getProfile(): Promise<UserProfile | null> {
        return this.storage.get<UserProfile>(PROFILE_STORAGE_KEY);
    }

    async saveProfile(profile: UserProfile): Promise<void> {
        await this.storage.set(PROFILE_STORAGE_KEY, profile);
    }

    async updateProfile(
        updates: ProfileUpdate,
    ): Promise<UserProfile> {
        const existingProfile = await this.getProfile();

        if (!existingProfile) {
            throw new Error('Cannot update profile: profile does not exist');
        }

        const updatedProfile: UserProfile = {
            ...existingProfile,

            personal: {
                ...existingProfile.personal,
                ...updates.personal,
            },

            links: {
                ...existingProfile.links,
                ...updates.links,
            },

            workExperience:
                updates.workExperience ?? existingProfile.workExperience,

            education:
                updates.education ?? existingProfile.education,

            updatedAt: new Date().toISOString(),
        };

        await this.saveProfile(updatedProfile);

        return updatedProfile;
    }

    async deleteProfile(): Promise<void> {
        await this.storage.remove(PROFILE_STORAGE_KEY);
    }
}
