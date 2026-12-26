import type {
    DetectedField,
    DetectedFieldElement,
    DetectedFieldType,
} from './field-detection.types';

const EXCLUDED_INPUT_TYPES = new Set([
    'hidden',
    'submit',
    'reset',
    'button',
    'image',
    'file',
]);

function isSupportedElement(
    element: Element,
): element is DetectedFieldElement {
    return (
        element instanceof HTMLInputElement ||
        element instanceof HTMLTextAreaElement ||
        element instanceof HTMLSelectElement
    );
}

function isVisible(element: HTMLElement): boolean {
    if (
        element.hidden ||
        element.closest('[hidden], [inert], [aria-hidden="true"]')
    ) {
        return false;
    }

    let current: HTMLElement | null = element;

    while (current) {
        const styles = window.getComputedStyle(current);

        if (
            styles.display === 'none' ||
            styles.visibility === 'hidden' ||
            styles.visibility === 'collapse' ||
            styles.opacity === '0'
        ) {
            return false;
        }

        current = current.parentElement;
    }

    return true;
}

function normalizeText(value: string | null | undefined): string {
    return (value || '').replace(/\s+/g, ' ').trim();
}

function getReferencedLabel(
    element: DetectedFieldElement,
): string {
    const labelledBy = element.getAttribute('aria-labelledby');

    if (!labelledBy) {
        return '';
    }

    return normalizeText(
        labelledBy
            .split(/\s+/)
            .map((id) => document.getElementById(id)?.textContent || '')
            .join(' '),
    );
}

function getNearbyLabel(
    element: DetectedFieldElement,
): string {
    const wrapper = element.closest(
        '.field-wrapper, .form-group, .field, .form-field, [data-field]',
    );

    if (!wrapper) {
        return '';
    }

    const label = wrapper.querySelector(
        'label, legend, .field-label, .form-label, [data-label]',
    );

    if (!label || label.contains(element)) {
        return '';
    }

    return normalizeText(label.textContent);
}

function getFieldLabel(element: DetectedFieldElement): string {
    const explicitLabels = element.labels;

    if (explicitLabels?.length) {
        const text = normalizeText(
            Array.from(explicitLabels)
                .map((label) => label.textContent || '')
                .join(' '),
        );

        if (text) {
            return text;
        }
    }

    const ariaLabel = normalizeText(
        element.getAttribute('aria-label'),
    );

    if (ariaLabel) {
        return ariaLabel;
    }

    const referencedLabel = getReferencedLabel(element);

    if (referencedLabel) {
        return referencedLabel;
    }

    const nearbyLabel = getNearbyLabel(element);

    if (nearbyLabel) {
        return nearbyLabel;
    }

    const parentLabel = element.parentElement?.querySelector(
        ':scope > label, :scope > span, :scope > div > label',
    );

    return normalizeText(parentLabel?.textContent);
}

function getFieldType(
    element: DetectedFieldElement,
): DetectedFieldType {
    if (element instanceof HTMLTextAreaElement) {
        return 'textarea';
    }

    if (element instanceof HTMLSelectElement) {
        return 'select';
    }

    switch (element.type.toLowerCase()) {
        case 'email':
        case 'tel':
        case 'number':
        case 'url':
        case 'checkbox':
        case 'radio':
        case 'date':
            return element.type.toLowerCase() as DetectedFieldType;

        case 'text':
        case 'search':
        case 'password':
            return 'text';

        default:
            return 'other';
    }
}

function shouldDetect(element: DetectedFieldElement): boolean {
    if (
        element instanceof HTMLInputElement &&
        EXCLUDED_INPUT_TYPES.has(element.type.toLowerCase())
    ) {
        return false;
    }

    if (element.disabled) {
        return false;
    }

    return isVisible(element);
}

function getGroupName(element: DetectedFieldElement): string {
    if (
        element instanceof HTMLInputElement &&
        (element.type === 'radio' || element.type === 'checkbox')
    ) {
        return element.name || '';
    }

    return '';
}

function getSectionHeading(element: DetectedFieldElement): string {
    const section = element.closest(
        'fieldset, section, [role="group"], .form-section',
    );

    if (!section) {
        return '';
    }

    const heading = section.querySelector(
        ':scope > legend, :scope > h1, :scope > h2, :scope > h3, :scope > h4',
    );

    return normalizeText(heading?.textContent);
}

function createDetectedField(
    element: DetectedFieldElement,
    index: number,
): DetectedField {
    return {
        id: `detected-field-${index + 1}`,
        element,
        tagName: element.tagName as DetectedField['tagName'],
        type: getFieldType(element),

        name: element.name || '',
        elementId: element.id || '',

        label: getFieldLabel(element),
        placeholder: element.getAttribute('placeholder') || '',

        ariaLabel: element.getAttribute('aria-label') || '',
        autocomplete: element.getAttribute('autocomplete') || '',

        required:
            element.required ||
            element.getAttribute('aria-required') === 'true',

        disabled: element.disabled,
        visible: true,
        groupName: getGroupName(element),
        sectionHeading: getSectionHeading(element),
    };
}

export function detectFormFields(
    root: ParentNode = document,
): DetectedField[] {
    const elements = root.querySelectorAll(
        'input, textarea, select',
    );

    const detectedFields: DetectedField[] = [];

    for (const element of elements) {
        if (!isSupportedElement(element)) {
            continue;
        }

        if (!shouldDetect(element)) {
            continue;
        }

        detectedFields.push(
            createDetectedField(element, detectedFields.length),
        );
    }

    return detectedFields;
}