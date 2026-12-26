import type {
    AnswerBankService,
    CreateAnswerCategoryInput,
} from './answer-bank.service';

import type {
    AnswerBankMessagePayloadMap,
    AnswerBankMessageResponseMap,
    AnswerBankRequestType,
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

const VOID_RESPONSE_TYPES = new Set<AnswerBankRequestType>([
    'DELETE_ANSWER_CATEGORY',
    'DELETE_ANSWER',
    'SET_PREFERRED_ANSWER',
]);
async function sendAnswerBankMessage<
    K extends AnswerBankRequestType,
>(
    type: K,
    payload: AnswerBankMessagePayloadMap[K],
): Promise<AnswerBankMessageResponseMap[K]> {
    let response: unknown;

    try {
        response = await chrome.runtime.sendMessage({
            type,
            payload,
        });
    } catch {
        throw new Error(
            'Could not communicate with the extension background service.',
        );
    }

    if (!isRecord(response)) {
        throw new Error('Invalid response from the background service.');
    }

    if (response.success === false) {
        throw new Error(
            typeof response.error === 'string'
                ? response.error
                : 'Answer Bank operation failed.',
        );
    }

    if (response.success !== true) {
        throw new Error('Invalid response from the background service.');
    }

    if (!Object.prototype.hasOwnProperty.call(response, 'data')) {
        if (VOID_RESPONSE_TYPES.has(type)) {
            return undefined as AnswerBankMessageResponseMap[K];
        }

        throw new Error('Invalid response from the background service.');
    }

    return response.data as AnswerBankMessageResponseMap[K];
}

export function createAnswerBankMessageService(): AnswerBankService {
    return {
        initialize: () =>
            sendAnswerBankMessage('INITIALIZE_ANSWER_BANK', undefined),

        getCategories: async () => {
            const data = await sendAnswerBankMessage(
                'INITIALIZE_ANSWER_BANK',
                undefined,
            );

            return data.categories;
        },

        createCategory: (input: CreateAnswerCategoryInput) =>
            sendAnswerBankMessage('CREATE_ANSWER_CATEGORY', input),

        renameCategory: (categoryId, name) =>
            sendAnswerBankMessage('RENAME_ANSWER_CATEGORY', {
                categoryId,
                name,
            }),

        deleteCategory: (categoryId) =>
            sendAnswerBankMessage('DELETE_ANSWER_CATEGORY', {
                categoryId,
            }),

        addAnswer: (categoryId, text) =>
            sendAnswerBankMessage('ADD_ANSWER', {
                categoryId,
                text,
            }),

        updateAnswer: (categoryId, answerId, text) =>
            sendAnswerBankMessage('UPDATE_ANSWER', {
                categoryId,
                answerId,
                text,
            }),

        deleteAnswer: (categoryId, answerId) =>
            sendAnswerBankMessage('DELETE_ANSWER', {
                categoryId,
                answerId,
            }),

        setPreferredAnswer: (categoryId, answerId) =>
            sendAnswerBankMessage('SET_PREFERRED_ANSWER', {
                categoryId,
                answerId,
            }),

        setAnswerEnabled: (categoryId, answerId, enabled) =>
            sendAnswerBankMessage('SET_ANSWER_ENABLED', {
                categoryId,
                answerId,
                enabled,
            }),

        search: (query) =>
            sendAnswerBankMessage('SEARCH_ANSWERS', query),
    };
}
