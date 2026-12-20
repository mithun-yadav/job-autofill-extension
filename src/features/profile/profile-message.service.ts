
import type { CreateProfileInput } from './profile.service';

import type {
    ProfileResponseFor,
} from './profile-message.types';
import type { ProfileUpdate } from './profile.repository';

export async function getProfile(): Promise<
    ProfileResponseFor<'GET_PROFILE'>
> {
    try {
        const response = await chrome.runtime.sendMessage({
            type: 'GET_PROFILE',
            payload: undefined,
        });

        if (!response) {
            throw new Error('No response received from background service');
        }

        return response as ProfileResponseFor<'GET_PROFILE'>;
    } catch (error: unknown) {
        return {
            success: false,
            error:
                error instanceof Error
                    ? error.message
                    : 'Failed to retrieve profile',
        };
    }
}

export async function createProfile(
    input: CreateProfileInput,
): Promise<ProfileResponseFor<'CREATE_PROFILE'>> {
    try {
        const response = await chrome.runtime.sendMessage({
            type: 'CREATE_PROFILE',
            payload: input,
        });

        if (!response) {
            throw new Error('No response received from background service');
        }

        return response as ProfileResponseFor<'CREATE_PROFILE'>;
    } catch (error: unknown) {
        return {
            success: false,
            error:
                error instanceof Error
                    ? error.message
                    : 'Failed to create profile',
        };
    }
}


export async function updateProfile(
    updates: ProfileUpdate,
): Promise<ProfileResponseFor<'UPDATE_PROFILE'>> {
    try {
        const response = await chrome.runtime.sendMessage({
            type: 'UPDATE_PROFILE',
            payload: updates,
        });

        if (!response) {
            throw new Error('No response received from background service');
        }

        return response as ProfileResponseFor<'UPDATE_PROFILE'>;
    } catch (error: unknown) {
        return {
            success: false,
            error:
                error instanceof Error
                    ? error.message
                    : 'Failed to update profile',
        };
    }
}

export async function deleteProfile(): Promise<ProfileResponseFor<'DELETE_PROFILE'>> {
    try {
        const response = await chrome.runtime.sendMessage({
            type: 'DELETE_PROFILE',
            payload: undefined,
        });

        if (!response) {
            throw new Error('No response received from background service');
        }

        return response as ProfileResponseFor<'DELETE_PROFILE'>;
    } catch (error: unknown) {
        return {
            success: false,
            error: error instanceof Error
                ? error.message
                : 'Failed to delete profile',
        };
    }
}