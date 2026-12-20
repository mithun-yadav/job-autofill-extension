
import type {
    MessageRequest,
    MessageResponse,
    MessageResponseMap,
} from './message.types';

type ContentHandlerMap = {
    [K in keyof MessageResponseMap]: (
        payload: Extract<MessageRequest, { type: K }>['payload'],
    ) => Promise<MessageResponse<MessageResponseMap[K]>>;
};

const handlers: ContentHandlerMap = {
    START_AUTOFILL: async () => ({
        success: false,
        error: 'Autofill engine is not implemented yet',
    }),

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
