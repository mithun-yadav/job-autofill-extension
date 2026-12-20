
import type {
    MessageRequest,
    RequestMessageType,
    MessageResponseFor,
} from './message.types';

export async function routeToActiveTab<K extends RequestMessageType>(
    message: Extract<MessageRequest, { type: K }>,
): Promise<MessageResponseFor<K>> {
    try {
        const [activeTab] = await chrome.tabs.query({
            active: true,
            lastFocusedWindow: true,
        });

        if (activeTab?.id === undefined) {
            throw new Error('No active browser tab found');
        }

        const response = await chrome.tabs.sendMessage(
            activeTab.id,
            message,
        );

        if (!response) {
            throw new Error('No response received from content script');
        }

        return response as MessageResponseFor<K>;
    } catch (error: unknown) {
        return {
            success: false,
            error:
                error instanceof Error
                    ? error.message
                    : 'Failed to route message to active tab',
        } as MessageResponseFor<K>;
    }
}
