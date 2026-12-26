import { beforeEach, describe, expect, it, vi } from 'vitest';

const {
    profileServiceMock,
    answerBankServiceMock,
    documentServiceMock,
    createProfileServiceMock,
    createAnswerBankServiceMock,
    createDocumentServiceMock,
} = vi.hoisted(() => {
    const profileService = {
        getProfile: vi.fn(),
    };

    const answerBankService = {
        getCategories: vi.fn(),
    };

    const documentService = {
        getAllDocuments: vi.fn(),
    };

    return {
        profileServiceMock: profileService,
        answerBankServiceMock: answerBankService,
        documentServiceMock: documentService,
        createProfileServiceMock: vi.fn(() => profileService),
        createAnswerBankServiceMock: vi.fn(() => answerBankService),
        createDocumentServiceMock: vi.fn(() => documentService),
    };
});

vi.mock('../profile/profile.factory', () => ({
    createProfileService: createProfileServiceMock,
}));

vi.mock('../answer-bank/answer-bank.factory', () => ({
    createAnswerBankService: createAnswerBankServiceMock,
}));

vi.mock('../documents/document.factory', () => ({
    createDocumentService: createDocumentServiceMock,
}));

import { registerAutofillContextMessageHandler } from './autofill-context.message.handler';

describe('AutofillContextMessageHandler', () => {
    let messageListener: (
        message: unknown,
        sender: chrome.runtime.MessageSender,
        sendResponse: (response?: unknown) => void,
    ) => boolean | void;

    const trustedSender: chrome.runtime.MessageSender = {
        id: 'test-extension-id',
        url: 'https://jobs.example.com/application',
        tab: { id: 123 } as chrome.tabs.Tab,
        frameId: 0,
    };

    beforeEach(() => {
        vi.clearAllMocks();

        profileServiceMock.getProfile.mockResolvedValue(null);
        answerBankServiceMock.getCategories.mockResolvedValue([]);
        documentServiceMock.getAllDocuments.mockResolvedValue([]);

        vi.stubGlobal('chrome', {
            runtime: {
                id: 'test-extension-id',
                onMessage: {
                    addListener: vi.fn((listener) => {
                        messageListener = listener as typeof messageListener;
                    }),
                },
            },
        });

        registerAutofillContextMessageHandler();
    });

    function sendMessage(
        message: unknown,
        sender: chrome.runtime.MessageSender = trustedSender,
    ) {
        const response = vi.fn();

        const result = messageListener(message, sender, response);

        return { result, response };
    }

    it('should register the background message listener', () => {
        expect(chrome.runtime.onMessage.addListener).toHaveBeenCalledTimes(1);
    });

    it('should accept requests from a trusted top-level content script', async () => {
        const profile = { id: 'profile-1' };
        const answerCategories = [{ id: 'category-1', name: 'React' }];
        const documents = [{ id: 'document-1', name: 'Resume' }];

        profileServiceMock.getProfile.mockResolvedValue(profile);
        answerBankServiceMock.getCategories.mockResolvedValue(answerCategories);
        documentServiceMock.getAllDocuments.mockResolvedValue(documents);

        const { result, response } = sendMessage({
            type: 'GET_AUTOFILL_CONTEXT',
            payload: undefined,
        });

        expect(result).toBe(true);

        await vi.waitFor(() => {
            expect(response).toHaveBeenCalledWith({
                success: true,
                data: {
                    profile,
                    answerCategories,
                    documents,
                },
            });
        });

        expect(createProfileServiceMock).toHaveBeenCalledTimes(1);
        expect(createAnswerBankServiceMock).toHaveBeenCalledTimes(1);
        expect(createDocumentServiceMock).toHaveBeenCalledTimes(1);

        expect(profileServiceMock.getProfile).toHaveBeenCalledTimes(1);
        expect(answerBankServiceMock.getCategories).toHaveBeenCalledTimes(1);
        expect(documentServiceMock.getAllDocuments).toHaveBeenCalledTimes(1);
    });

    it('should reject messages from another extension', () => {
        const { result, response } = sendMessage(
            {
                type: 'GET_AUTOFILL_CONTEXT',
                payload: undefined,
            },
            {
                ...trustedSender,
                id: 'another-extension-id',
            },
        );

        expect(result).toBe(false);
        expect(response).not.toHaveBeenCalled();
    });

    it('should reject messages from extension pages', () => {
        const { result, response } = sendMessage(
            {
                type: 'GET_AUTOFILL_CONTEXT',
                payload: undefined,
            },
            {
                id: 'test-extension-id',
                url: 'chrome-extension://test-extension-id/options.html',
                tab: { id: 123 } as chrome.tabs.Tab,
                frameId: 0,
            },
        );

        expect(result).toBe(false);
        expect(response).not.toHaveBeenCalled();
    });

    it('should reject messages without a tab', () => {
        const { result, response } = sendMessage(
            {
                type: 'GET_AUTOFILL_CONTEXT',
                payload: undefined,
            },
            {
                id: 'test-extension-id',
                url: 'https://jobs.example.com/application',
                frameId: 0,
            },
        );

        expect(result).toBe(false);
        expect(response).not.toHaveBeenCalled();
    });

    it('should reject messages from iframe content scripts', () => {
        const { result, response } = sendMessage(
            {
                type: 'GET_AUTOFILL_CONTEXT',
                payload: undefined,
            },
            {
                ...trustedSender,
                frameId: 1,
            },
        );

        expect(result).toBe(false);
        expect(response).not.toHaveBeenCalled();
    });

    it('should reject messages from non-HTTP protocols', () => {
        const { result, response } = sendMessage(
            {
                type: 'GET_AUTOFILL_CONTEXT',
                payload: undefined,
            },
            {
                ...trustedSender,
                url: 'file:///application.html',
            },
        );

        expect(result).toBe(false);
        expect(response).not.toHaveBeenCalled();
    });

    it('should reject unknown message types', () => {
        const { result, response } = sendMessage({
            type: 'UNKNOWN_MESSAGE',
            payload: undefined,
        });

        expect(result).toBe(false);
        expect(response).not.toHaveBeenCalled();
    });

    it('should reject invalid request payloads', () => {
        const { result, response } = sendMessage({
            type: 'GET_AUTOFILL_CONTEXT',
            payload: {},
        });

        expect(result).toBe(false);

        expect(response).toHaveBeenCalledWith({
            success: false,
            error: 'Invalid autofill context request payload',
        });

        expect(profileServiceMock.getProfile).not.toHaveBeenCalled();
    });

    it('should return an error when a service operation fails', async () => {
        profileServiceMock.getProfile.mockRejectedValue(
            new Error('Profile storage unavailable'),
        );

        const { result, response } = sendMessage({
            type: 'GET_AUTOFILL_CONTEXT',
            payload: undefined,
        });

        expect(result).toBe(true);

        await vi.waitFor(() => {
            expect(response).toHaveBeenCalledWith({
                success: false,
                error: 'Profile storage unavailable',
            });
        });
    });
});
