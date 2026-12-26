import { createProfileService } from '../profile/profile.factory';
import { createAnswerBankService } from '../answer-bank/answer-bank.factory';
import { createDocumentService } from '../documents/document.factory';

import type {
    AutofillContext,
    AutofillContextRequest,
    AutofillContextResponse,
} from './autofill-context.types';

function isTrustedContentScript(
    sender: chrome.runtime.MessageSender,
): boolean {
    if (
        sender.id !== chrome.runtime.id ||
        !sender.tab ||
        sender.frameId !== 0 ||
        typeof sender.url !== 'string'
    ) {
        return false;
    }

    try {
        const url = new URL(sender.url);

        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
        return false;
    }
}

async function getAutofillContext(): Promise<AutofillContext> {
    const profileService = createProfileService();
    const answerBankService = createAnswerBankService();
    const documentService = createDocumentService();

    const [profile, answerCategories, documents] = await Promise.all([
        profileService.getProfile(),
        answerBankService.getCategories(),
        documentService.getAllDocuments(),
    ]);

    return {
        profile,
        answerCategories,
        documents,
    };
}

export function registerAutofillContextMessageHandler(): void {
    chrome.runtime.onMessage.addListener(
        (message: unknown, sender, sendResponse) => {
            if (!isTrustedContentScript(sender)) {
                return false;
            }

            if (
                typeof message !== 'object' ||
                message === null ||
                !('type' in message) ||
                message.type !== 'GET_AUTOFILL_CONTEXT'
            ) {
                return false;
            }

            const request = message as AutofillContextRequest;

            if (request.payload !== undefined) {
                const response: AutofillContextResponse = {
                    success: false,
                    error: 'Invalid autofill context request payload',
                };

                sendResponse(response);
                return false;
            }

            getAutofillContext()
                .then((data) => {
                    const response: AutofillContextResponse = {
                        success: true,
                        data,
                    };

                    sendResponse(response);
                })
                .catch((error: unknown) => {
                    const response: AutofillContextResponse = {
                        success: false,
                        error:
                            error instanceof Error
                                ? error.message
                                : 'Failed to retrieve autofill context',
                    };

                    sendResponse(response);
                });

            return true;
        },
    );
}
