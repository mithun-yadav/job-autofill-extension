import { isExtensionMessage } from './message.validation';
import { routeToActiveTab } from './message.router';

export function registerMessageHandlers(): void {
    chrome.runtime.onMessage.addListener(
        (message: unknown, sender, sendResponse) => {
            if (!isExtensionMessage(message)) {
                return false;
            }
            console.log('[Autofill Debug] Message validation:', isExtensionMessage(message));

            // Only process requests originating outside a webpage.
            // Content-script events will be handled separately.
            console.log('[Autofill Debug] Background received message:', {
                message,
                senderUrl: sender.url,
                senderTab: sender.tab?.id,
            });
            if (sender.tab) {
                return false;
            }

            switch (message.type) {
                case 'START_AUTOFILL':
                case 'APPLY_AUTOFILL':
                case 'GET_AUTOFILL_STATUS': {
                    routeToActiveTab(message)
                        .then(sendResponse)
                        .catch((error: unknown) => {
                            sendResponse({
                                success: false,
                                error:
                                    error instanceof Error
                                        ? error.message
                                        : 'Message routing failed',
                            });
                        });

                    return true;
                }

                case 'AUTOFILL_COMPLETED':
                    return false;
            }
        },
    );
}
