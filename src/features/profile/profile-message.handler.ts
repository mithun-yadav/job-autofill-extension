
import { createProfileService } from './profile.factory';

import type {
    ProfileRequest,
    ProfileResponseFor,
} from './profile-message.types';

function isCreateProfilePayload(
    payload: unknown,
): boolean {
    if (
        typeof payload !== 'object' ||
        payload === null ||
        !('personal' in payload)
    ) {
        return false;
    }

    const personal = payload.personal;

    if (
        typeof personal !== 'object' ||
        personal === null ||
        !('firstName' in personal) ||
        !('lastName' in personal) ||
        !('email' in personal)
    ) {
        return false;
    }

    return (
        typeof personal.firstName === 'string' &&
        typeof personal.lastName === 'string' &&
        typeof personal.email === 'string'
    );
}

export function registerProfileMessageHandlers(): void {
    const profileService = createProfileService();

    chrome.runtime.onMessage.addListener(
        (message: unknown, sender, sendResponse) => {
            if (sender.tab) {
                return false;
            }

            if (
                typeof message !== 'object' ||
                message === null ||
                !('type' in message) ||
                !('payload' in message)
            ) {
                return false;
            }

            const request = message as ProfileRequest;

            if (request.type === 'GET_PROFILE') {
                if (request.payload !== undefined) {
                    return false;
                }

                const handleGetProfile = async (): Promise<
                    ProfileResponseFor<'GET_PROFILE'>
                > => {
                    try {
                        return {
                            success: true,
                            data: await profileService.getProfile(),
                        };
                    } catch (error: unknown) {
                        return {
                            success: false,
                            error:
                                error instanceof Error
                                    ? error.message
                                    : 'Failed to retrieve profile',
                        };
                    }
                };

                handleGetProfile().then(sendResponse);
                return true;
            }

            if (request.type === 'CREATE_PROFILE') {
                if (!isCreateProfilePayload(request.payload)) {
                    sendResponse({
                        success: false,
                        error: 'Invalid profile data',
                    });

                    return false;
                }

                const handleCreateProfile = async (): Promise<
                    ProfileResponseFor<'CREATE_PROFILE'>
                > => {
                    try {
                        return {
                            success: true,
                            data: await profileService.createProfile(
                                request.payload,
                            ),
                        };
                    } catch (error: unknown) {
                        return {
                            success: false,
                            error:
                                error instanceof Error
                                    ? error.message
                                    : 'Failed to create profile',
                        };
                    }
                };

                handleCreateProfile().then(sendResponse);
                return true;
            }

            return false;
        },
    );
}
