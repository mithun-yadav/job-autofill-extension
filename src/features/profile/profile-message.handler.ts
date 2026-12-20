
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
            console.log('[Background] Received message:', message);

            if (sender.tab) {
                return false;
            }

            if (
                typeof message !== 'object' ||
                message === null ||
                !('type' in message)
            ) {
                return false;
            }

            const request = message as ProfileRequest;

            if (request.type === 'GET_PROFILE') {
                console.log('[Background] Handling GET_PROFILE');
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


            if (request.type === 'UPDATE_PROFILE') {
                if (!isProfileUpdatePayload(request.payload)) {
                    sendResponse({
                        success: false,
                        error: 'Invalid profile update data',
                    });

                    return false;
                }

                const handleUpdateProfile = async (): Promise<
                    ProfileResponseFor<'UPDATE_PROFILE'>
                > => {
                    try {
                        return {
                            success: true,
                            data: await profileService.updateProfile(
                                request.payload,
                            ),
                        };
                    } catch (error: unknown) {
                        return {
                            success: false,
                            error:
                                error instanceof Error
                                    ? error.message
                                    : 'Failed to update profile',
                        };
                    }
                };

                handleUpdateProfile().then(sendResponse);

                return true;
            }

            if (request.type === 'DELETE_PROFILE') {
                if (request.payload !== undefined) {
                    sendResponse({
                        success: false,
                        error: 'Invalid delete profile request',
                    });

                    return false;
                }

                const handleDeleteProfile = async (): Promise<
                    ProfileResponseFor<'DELETE_PROFILE'>
                > => {
                    try {
                        await profileService.deleteProfile();

                        return {
                            success: true,
                            data: undefined,
                        };
                    } catch (error: unknown) {
                        return {
                            success: false,
                            error:
                                error instanceof Error
                                    ? error.message
                                    : 'Failed to delete profile',
                        };
                    }
                };

                handleDeleteProfile().then(sendResponse);

                return true;
            }


            return false;
        },
    );
}



function isProfileUpdatePayload(
    payload: unknown,
): payload is import('./profile.repository').ProfileUpdate {
    if (
        typeof payload !== 'object' ||
        payload === null ||
        Array.isArray(payload)
    ) {
        return false;
    }

    const update = payload as Record<string, unknown>;

    const validPersonal =
        update.personal === undefined ||
        (
            typeof update.personal === 'object' &&
            update.personal !== null &&
            !Array.isArray(update.personal) &&
            Object.values(update.personal).every(
                (value) => typeof value === 'string',
            )
        );

    const validLinks =
        update.links === undefined ||
        (
            typeof update.links === 'object' &&
            update.links !== null &&
            !Array.isArray(update.links) &&
            Object.values(update.links).every(
                (value) => typeof value === 'string',
            )
        );

    const validWorkExperience =
        update.workExperience === undefined ||
        Array.isArray(update.workExperience);

    const validEducation =
        update.education === undefined ||
        Array.isArray(update.education);

    return (
        validPersonal &&
        validLinks &&
        validWorkExperience &&
        validEducation
    );
}
