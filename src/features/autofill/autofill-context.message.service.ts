import type {
    AutofillContextResponse,
} from './autofill-context.types';

export async function getAutofillContext(): Promise<AutofillContextResponse> {
    try {
        const response: unknown = await chrome.runtime.sendMessage({
            type: 'GET_AUTOFILL_CONTEXT',
            payload: undefined,
        });

        if (!response || typeof response !== 'object') {
            throw new Error('No valid response received from background service');
        }

        return response as AutofillContextResponse;
    } catch (error: unknown) {
        return {
            success: false,
            error:
                error instanceof Error
                    ? error.message
                    : 'Failed to retrieve autofill context',
        };
    }
}
