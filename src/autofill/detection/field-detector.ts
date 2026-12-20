
import type {
    DetectedField,
    FieldElement,
    FieldType,
} from './field.types';
import { resolveFieldLabel } from './label-resolver';

const FIELD_SELECTOR = [
    'input:not([type="hidden"])',
    'textarea',
    'select',
].join(',');

function getFieldType(element: FieldElement): FieldType {
    if (element instanceof HTMLTextAreaElement) {
        return 'TEXTAREA';
    }

    if (element instanceof HTMLSelectElement) {
        return 'SELECT';
    }

    switch (element.type.toLowerCase()) {
        case 'text':
        case 'search':
            return 'TEXT';

        case 'email':
            return 'EMAIL';

        case 'tel':
            return 'PHONE';

        case 'url':
            return 'URL';

        case 'number':
            return 'NUMBER';

        case 'radio':
            return 'RADIO';

        case 'checkbox':
            return 'CHECKBOX';

        case 'file':
            return 'FILE';

        case 'date':
            return 'DATE';

        default:
            return 'UNKNOWN';
    }
}

function getFieldLabel(element: FieldElement): string {
    const labels = element.labels;

    if (labels?.length) {
        return Array.from(labels)
            .map((label) => label.textContent?.trim() ?? '')
            .filter(Boolean)
            .join(' ');
    }

    return '';
}

function createDetectedField(
    element: FieldElement,
): DetectedField {
    return {
        element,
        type: getFieldType(element),
        label: resolveFieldLabel(element),
        name: element.name,
        id: element.id,
        placeholder: element.getAttribute('placeholder') ?? '',
        required: element.required,
        disabled: element.disabled,
        value: element.value,
    };
}

export function detectFields(
    root: ParentNode = document,
): DetectedField[] {
    const elements = root.querySelectorAll<FieldElement>(
        FIELD_SELECTOR,
    );

    return Array.from(elements)
        .filter((element) => {
            return !element.disabled &&
                element.getAttribute('aria-hidden') !== 'true';
        })
        .map(createDetectedField);
}
