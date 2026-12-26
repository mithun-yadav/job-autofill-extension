
import { createAnswerBankService } from './answer-bank.factory';

import type {
    AnswerBankRequest,
    AnswerBankResponseFor,
} from './answer-bank-message.types';

function isRecord(
    value: unknown,
): value is Record<string, unknown> {
    return (
        typeof value === 'object' &&
        value !== null &&
        !Array.isArray(value)
    );
}

function isAnswerBankRequest(
    message: unknown,
): message is AnswerBankRequest {
    if (!isRecord(message) || typeof message.type !== 'string') {
        return false;
    }

    const payload = message.payload;

    switch (message.type) {
        case 'INITIALIZE_ANSWER_BANK':
            return payload === undefined;

        case 'SEARCH_ANSWERS':
            return typeof payload === 'string';

        case 'CREATE_ANSWER_CATEGORY':
            return (
                isRecord(payload) &&
                typeof payload.name === 'string' &&
                (payload.description === undefined ||
                    typeof payload.description === 'string') &&
                (payload.matchingKeywords === undefined ||
                    (
                        Array.isArray(payload.matchingKeywords) &&
                        payload.matchingKeywords.every(
                            (item) => typeof item === 'string',
                        )
                    ))
            );

        case 'RENAME_ANSWER_CATEGORY':
            return (
                isRecord(payload) &&
                typeof payload.categoryId === 'string' &&
                typeof payload.name === 'string'
            );

        case 'DELETE_ANSWER_CATEGORY':
            return (
                isRecord(payload) &&
                typeof payload.categoryId === 'string'
            );

        case 'ADD_ANSWER':
            return (
                isRecord(payload) &&
                typeof payload.categoryId === 'string' &&
                typeof payload.text === 'string'
            );

        case 'UPDATE_ANSWER':
            return (
                isRecord(payload) &&
                typeof payload.categoryId === 'string' &&
                typeof payload.answerId === 'string' &&
                typeof payload.text === 'string'
            );

        case 'DELETE_ANSWER':
        case 'SET_PREFERRED_ANSWER':
            return (
                isRecord(payload) &&
                typeof payload.categoryId === 'string' &&
                typeof payload.answerId === 'string'
            );

        case 'SET_ANSWER_ENABLED':
            return (
                isRecord(payload) &&
                typeof payload.categoryId === 'string' &&
                typeof payload.answerId === 'string' &&
                typeof payload.enabled === 'boolean'
            );

        default:
            return false;
    }
}

function isTrustedExtensionPage(
    sender: chrome.runtime.MessageSender,
): boolean {
    const extensionOrigin = `chrome-extension://${chrome.runtime.id}/`;

    return (
        sender.id === chrome.runtime.id &&
        typeof sender.url === 'string' &&
        sender.url.startsWith(extensionOrigin)
    );
}

export function registerAnswerBankMessageHandlers(): void {
    const answerBankService = createAnswerBankService();

    chrome.runtime.onMessage.addListener(
        (message: unknown, sender, sendResponse) => {
            // Only accept requests from extension pages.
            if (
                !isTrustedExtensionPage(sender) ||
                !isAnswerBankRequest(message)
            ) {
                return false;
            }

            const handleRequest = async (): Promise<
                AnswerBankResponseFor<typeof message.type>
            > => {
                try {
                    switch (message.type) {
                        case 'INITIALIZE_ANSWER_BANK':
                            return {
                                success: true,
                                data: await answerBankService.initialize(),
                            };

                        case 'SEARCH_ANSWERS':
                            return {
                                success: true,
                                data: await answerBankService.search(
                                    message.payload,
                                ),
                            };

                        case 'CREATE_ANSWER_CATEGORY':
                            return {
                                success: true,
                                data: await answerBankService.createCategory(
                                    message.payload,
                                ),
                            };

                        case 'RENAME_ANSWER_CATEGORY':
                            return {
                                success: true,
                                data: await answerBankService.renameCategory(
                                    message.payload.categoryId,
                                    message.payload.name,
                                ),
                            };

                        case 'DELETE_ANSWER_CATEGORY':
                            await answerBankService.deleteCategory(
                                message.payload.categoryId,
                            );

                            return {
                                success: true,
                                data: undefined,
                            };

                        case 'ADD_ANSWER':
                            return {
                                success: true,
                                data: await answerBankService.addAnswer(
                                    message.payload.categoryId,
                                    message.payload.text,
                                ),
                            };

                        case 'UPDATE_ANSWER':
                            return {
                                success: true,
                                data: await answerBankService.updateAnswer(
                                    message.payload.categoryId,
                                    message.payload.answerId,
                                    message.payload.text,
                                ),
                            };

                        case 'DELETE_ANSWER':
                            await answerBankService.deleteAnswer(
                                message.payload.categoryId,
                                message.payload.answerId,
                            );

                            return {
                                success: true,
                                data: undefined,
                            };

                        case 'SET_PREFERRED_ANSWER':
                            await answerBankService.setPreferredAnswer(
                                message.payload.categoryId,
                                message.payload.answerId,
                            );

                            return {
                                success: true,
                                data: undefined,
                            };

                        case 'SET_ANSWER_ENABLED':
                            return {
                                success: true,
                                data: await answerBankService.setAnswerEnabled(
                                    message.payload.categoryId,
                                    message.payload.answerId,
                                    message.payload.enabled,
                                ),
                            };
                    }
                } catch (error: unknown) {
                    return {
                        success: false,
                        error:
                            error instanceof Error
                                ? error.message
                                : 'Answer Bank operation failed.',
                    };
                }
            };

            handleRequest().then(sendResponse);

            return true;
        },
    );
}
