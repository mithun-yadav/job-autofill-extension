
import type { UserProfile } from '../../core/models/profile.types';
import type { ProfileUpdate } from './profile.repository';

export type CreateProfileInput = Omit<
    UserProfile,
    'id' | 'createdAt' | 'updatedAt' | 'schemaVersion'
>;

export interface ProfileService {
    createProfile(input: CreateProfileInput): Promise<UserProfile>;

    getProfile(): Promise<UserProfile | null>;

    updateProfile(updates: ProfileUpdate): Promise<UserProfile>;

    deleteProfile(): Promise<void>;
}
