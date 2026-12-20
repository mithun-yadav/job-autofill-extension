
import type { UserProfile } from '../../core/models/profile.types';
import type { CreateProfileInput } from './profile.service';

export interface ProfileMessagePayloadMap {
    GET_PROFILE: undefined;
    CREATE_PROFILE: CreateProfileInput;
}

export interface ProfileMessageResponseMap {
    GET_PROFILE: UserProfile | null;
    CREATE_PROFILE: UserProfile;
}

export type ProfileRequestType = keyof ProfileMessagePayloadMap;

export type ProfileRequest = {
    [K in ProfileRequestType]: {
        type: K;
        payload: ProfileMessagePayloadMap[K];
    };
}[ProfileRequestType];

export type ProfileResponseFor<
    K extends ProfileRequestType
> =
    | {
        success: true;
        data: ProfileMessageResponseMap[K];
    }
    | {
        success: false;
        error: string;
    };
