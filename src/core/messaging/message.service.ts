
import type {
    RequestMessageType,
    MessagePayloadMap,
    MessageResponseFor,
} from './message.types';

export async function sendMessage<K extends RequestMessageType>(
    type: K,
    payload: MessagePayloadMap[K],
): Promise<MessageResponseFor<K>> {
    try {
        const response = await chrome.runtime.sendMessage({
            type,
            payload,
        });

        if (!response) {
            throw new Error('No response received from message receiver');
        }

        return response as MessageResponseFor<K>;
    } catch (error: unknown) {
        const message =
            error instanceof Error
                ? error.message
                : 'Unknown messaging error';

        return {
            success: false,
            error: message,
        } as MessageResponseFor<K>;
    }
}
