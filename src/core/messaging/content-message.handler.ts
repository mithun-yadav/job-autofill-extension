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

import {
    fillTextField,
} from '../../features/autofill/autofill-execution.service';
import {
    registerDetectedFields,
    getDetectedFieldElement,
} from '../../features/autofill/field-detection/detected-field.registry';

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
        registerDetectedFields(detectedFields);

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

    APPLY_AUTOFILL: async (payload) => {
        const results = payload.fields.map((field) => {
            const element = getDetectedFieldElement(field.fieldId);

            if (!element) {
                return {
                    fieldId: field.fieldId,
                    status: 'SKIPPED' as const,
                    reason: 'Field was not found or is no longer available',
                };
            }

            const result = fillTextField(element, field.value);

            return {
                fieldId: field.fieldId,
                ...result,
            };
        });

        const filledFields = results.filter(
            (result) => result.status === 'FILLED',
        ).length;

        const skippedFields = results.length - filledFields;

        return {
            success: true,
            data: {
                filledFields,
                skippedFields,
                results,
            },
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
                request.type !== 'GET_AUTOFILL_STATUS' &&
                request.type !== 'APPLY_AUTOFILL'
            ) {
                return false;
            }

            const handleRequest = async (): Promise<void> => {
                switch (request.type) {
                    case 'START_AUTOFILL':
                        sendResponse(await handlers.START_AUTOFILL(undefined));
                        break;

                    case 'GET_AUTOFILL_STATUS':
                        sendResponse(await handlers.GET_AUTOFILL_STATUS(undefined));
                        break;

                    case 'APPLY_AUTOFILL':
                        sendResponse(await handlers.APPLY_AUTOFILL(request.payload));
                        break;
                }
            };

            handleRequest().catch((error: unknown) => {
                sendResponse({
                    success: false,
                    error: error instanceof Error
                        ? error.message
                        : 'Content script handler failed',
                });
            });

            return true;
        },
    );
}