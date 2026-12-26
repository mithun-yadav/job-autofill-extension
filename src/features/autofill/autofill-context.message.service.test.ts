import { afterEach, describe, expect, it, vi } from 'vitest';

import { getAutofillContext } from './autofill-context.message.service';

describe('AutofillContextMessageService', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('should request autofill context from the background service', async () => {
        const context = {
            profile: null,
            answerCategories: [],
            documents: [],
        };

        const sendMessage = vi.fn().mockResolvedValue({
            success: true,
            data: context,
        });

        vi.stubGlobal('chrome', {
            runtime: {
                sendMessage,
            },
        });

        const result = await getAutofillContext();

        expect(sendMessage).toHaveBeenCalledWith({
            type: 'GET_AUTOFILL_CONTEXT',
            payload: undefined,
        });

        expect(result).toEqual({
            success: true,
            data: context,
        });
    });

    it('should return a background error response', async () => {
        const sendMessage = vi.fn().mockResolvedValue({
            success: false,
            error: 'Profile storage unavailable',
        });

        vi.stubGlobal('chrome', {
            runtime: {
                sendMessage,
            },
        });

        const result = await getAutofillContext();

        expect(result).toEqual({
            success: false,
            error: 'Profile storage unavailable',
        });
    });

    it('should handle messaging failures', async () => {
        const sendMessage = vi.fn().mockRejectedValue(
            new Error('Extension context invalidated'),
        );

        vi.stubGlobal('chrome', {
            runtime: {
                sendMessage,
            },
        });

        const result = await getAutofillContext();

        expect(result).toEqual({
            success: false,
            error: 'Extension context invalidated',
        });
    });

    it('should reject an empty response', async () => {
        const sendMessage = vi.fn().mockResolvedValue(undefined);

        vi.stubGlobal('chrome', {
            runtime: {
                sendMessage,
            },
        });

        const result = await getAutofillContext();

        expect(result).toEqual({
            success: false,
            error: 'No valid response received from background service',
        });
    });

    it('should reject a non-object response', async () => {
        const sendMessage = vi.fn().mockResolvedValue('invalid response');

        vi.stubGlobal('chrome', {
            runtime: {
                sendMessage,
            },
        });

        const result = await getAutofillContext();

        expect(result).toEqual({
            success: false,
            error: 'No valid response received from background service',
        });
    });
});
