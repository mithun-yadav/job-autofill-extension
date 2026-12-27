
import type {
    ApplyAutofillPayload,
    ExtensionMessage,
} from './message.types';

function isValidApplyAutofillPayload(
    payload: unknown,
): payload is ApplyAutofillPayload {
    if (typeof payload !== 'object' || payload === null) {
        return false;
    }

    const fields = (payload as Record<string, unknown>).fields;

    if (!Array.isArray(fields) || fields.length === 0) {
        return false;
    }

    const seenFieldIds = new Set<string>();

    return fields.every((field: unknown) => {
        if (typeof field !== 'object' || field === null) {
            return false;
        }

        const item = field as Record<string, unknown>;

        if (
            typeof item.fieldId !== 'string' ||
            item.fieldId.trim().length === 0 ||
            typeof item.value !== 'string'
        ) {
            return false;
        }

        if (seenFieldIds.has(item.fieldId)) {
            return false;
        }

        seenFieldIds.add(item.fieldId);

        return (
            item.checked === undefined ||
            typeof item.checked === 'boolean'
        );
    });
}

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

        case 'APPLY_AUTOFILL':
            return isValidApplyAutofillPayload(message.payload);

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
