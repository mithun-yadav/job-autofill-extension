
import type { CreateProfileInput } from './profile.service';

import type {
    ProfileResponseFor,
} from './profile-message.types';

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
