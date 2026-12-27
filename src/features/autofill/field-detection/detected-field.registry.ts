import type {
    DetectedField,
    DetectedFieldElement,
} from './field-detection.types';

const detectedFieldRegistry = new Map<
    string,
    DetectedFieldElement
>();

export function registerDetectedFields(
    fields: DetectedField[],
): void {
    detectedFieldRegistry.clear();

    for (const field of fields) {
        detectedFieldRegistry.set(field.id, field.element);
    }
}

export function getDetectedFieldElement(
    fieldId: string,
): DetectedFieldElement | null {
    const element = detectedFieldRegistry.get(fieldId);

    if (!element) {
        return null;
    }

    if (!element.isConnected) {
        detectedFieldRegistry.delete(fieldId);
        return null;
    }

    return element;
}

export function clearDetectedFieldRegistry(): void {
    detectedFieldRegistry.clear();
}