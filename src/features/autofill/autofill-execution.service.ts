
import type { DetectedFieldElement } from './field-detection/field-detection.types';

export interface FieldExecutionResult {
    status: 'FILLED' | 'SKIPPED';
    reason?: string;
}

const SUPPORTED_INPUT_TYPES = new Set([
    'text',
    'search',
    'email',
    'tel',
    'number',
    'url',
    'date',
]);

function isSupportedTextField(
    element: DetectedFieldElement,
): element is HTMLInputElement | HTMLTextAreaElement {
    if (element instanceof HTMLTextAreaElement) {
        return true;
    }

    if (!(element instanceof HTMLInputElement)) {
        return false;
    }

    return SUPPORTED_INPUT_TYPES.has(element.type.toLowerCase());
}

export function fillTextField(
    element: DetectedFieldElement,
    value: string,
): FieldExecutionResult {
    if (!element.isConnected) {
        return {
            status: 'SKIPPED',
            reason: 'Field is no longer connected to the page',
        };
    }

    if (element.disabled) {
        return {
            status: 'SKIPPED',
            reason: 'Field is disabled',
        };
    }

    if (!isSupportedTextField(element)) {
        return {
            status: 'SKIPPED',
            reason: 'Unsupported field type',
        };
    }

    if (element.readOnly) {
        return {
            status: 'SKIPPED',
            reason: 'Field is read-only',
        };
    }

    const prototype =
        element instanceof HTMLTextAreaElement
            ? HTMLTextAreaElement.prototype
            : HTMLInputElement.prototype;

    const valueSetter = Object.getOwnPropertyDescriptor(
        prototype,
        'value',
    )?.set;

    if (!valueSetter) {
        return {
            status: 'SKIPPED',
            reason: 'Native value setter is unavailable',
        };
    }

    valueSetter.call(element, value);

    if (element.value !== value) {
        return {
            status: 'SKIPPED',
            reason: 'Browser rejected the supplied value',
        };
    }

    element.dispatchEvent(
        new Event('input', { bubbles: true }),
    );

    element.dispatchEvent(
        new Event('change', { bubbles: true }),
    );

    return {
        status: 'FILLED',
    };
}
