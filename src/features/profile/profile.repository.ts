
import type {
    PersonalInformation,
    ProfessionalLinks,
    WorkExperience,
    UserProfile,
    Education,
} from '../../core/models/profile.types';

export interface ProfileRepository {
    getProfile(): Promise<UserProfile | null>;

    saveProfile(profile: UserProfile): Promise<void>;

    updateProfile(
        updates: Partial<UserProfile>,
    ): Promise<UserProfile>;

    deleteProfile(): Promise<void>;
}


export interface ProfileUpdate {
    personal?: Partial<PersonalInformation>;

    links?: Partial<ProfessionalLinks>;

    workExperience?: WorkExperience[];

    education?: Education[];
}

export interface ProfileRepository {
    getProfile(): Promise<UserProfile | null>;

    saveProfile(profile: UserProfile): Promise<void>;

    updateProfile(updates: ProfileUpdate): Promise<UserProfile>;

    deleteProfile(): Promise<void>;
}
