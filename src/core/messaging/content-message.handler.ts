import type {
    MessageRequest,
    MessageResponse,
    MessageResponseMap,
} from './message.types';

import { getAutofillContext } from '../../features/autofill/autofill-context.message.service';

import { detectFormFields } from '../../features/autofill/field-detection/field-detector.service';
import { groupDetectedFields } from '../../features/autofill/field-detection/field-grouping.service';
import { classifyFieldGroups } from '../../features/autofill/field-detection/field-classifier.service';

import { matchFieldGroups } from '../../features/autofill/matching/matching-engine.service';

import { buildAutofillReviewData } from '../../features/autofill/autofill-review.service';

type ContentHandlerMap = {
    [K in keyof MessageResponseMap]: (
        payload: Extract<MessageRequest, { type: K }>['payload'],
    ) => Promise<MessageResponse<MessageResponseMap[K]>>;
};

const handlers: ContentHandlerMap = {
    START_AUTOFILL: async () => {
        const contextResponse = await getAutofillContext();

        if (!contextResponse.success) {
            return {
                success: false,
                error: contextResponse.error,
            };
        }

        const context = contextResponse.data;

        const detectedFields = detectFormFields();

        const groups = groupDetectedFields(detectedFields);

        const classifications = classifyFieldGroups(groups);

        const matchingResult = matchFieldGroups({
            groups,
            classifications,
            profile: context.profile,
            answerCategories: context.answerCategories,
        });

        const reviewData = buildAutofillReviewData(
            groups,
            classifications,
            matchingResult,
            document.title,
            window.location.href,
        );

        return {
            success: true,
            data: reviewData,
        };
    },

    GET_AUTOFILL_STATUS: async () => ({
        success: true,
        data: {
            status: 'IDLE',
        },
    }),
};

export function registerContentMessageHandlers(): void {
    chrome.runtime.onMessage.addListener(
        (message: unknown, _sender, sendResponse) => {
            if (
                typeof message !== 'object' ||
                message === null ||
                !('type' in message)
            ) {
                return false;
            }

            const request = message as MessageRequest;

            if (
                request.type !== 'START_AUTOFILL' &&
                request.type !== 'GET_AUTOFILL_STATUS'
            ) {
                return false;
            }

            const handler = handlers[request.type];

            handler(request.payload)
                .then(sendResponse)
                .catch((error: unknown) => {
                    sendResponse({
                        success: false,
                        error:
                            error instanceof Error
                                ? error.message
                                : 'Content script handler failed',
                    });
                });

            return true;
        },
    );
}