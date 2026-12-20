
import type { ExtensionMessage } from './message.types';

export function isExtensionMessage(
    value: unknown,
): value is ExtensionMessage {
    if (typeof value !== 'object' || value === null) {
        return false;
    }

    const message = value as Record<string, unknown>;

    switch (message.type) {
        case 'START_AUTOFILL':
        case 'GET_AUTOFILL_STATUS':
            return message.payload === undefined;

        case 'AUTOFILL_COMPLETED': {
            const payload = message.payload;

            if (typeof payload !== 'object' || payload === null) {
                return false;
            }

            const result = payload as Record<string, unknown>;

            return (
                typeof result.filledFields === 'number' &&
                Number.isInteger(result.filledFields) &&
                result.filledFields >= 0 &&
                typeof result.skippedFields === 'number' &&
                Number.isInteger(result.skippedFields) &&
                result.skippedFields >= 0
            );
        }

        default:
            return false;
    }
}
