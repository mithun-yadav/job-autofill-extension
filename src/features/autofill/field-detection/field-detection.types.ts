export type DetectedFieldElement =
    | HTMLInputElement
    | HTMLTextAreaElement
    | HTMLSelectElement;

export type DetectedFieldType =
    | 'text'
    | 'email'
    | 'tel'
    | 'number'
    | 'url'
    | 'textarea'
    | 'select'
    | 'checkbox'
    | 'radio'
    | 'date'
    | 'other';

export interface DetectedField {
    id: string;
    element: DetectedFieldElement;

    tagName: 'INPUT' | 'TEXTAREA' | 'SELECT';
    type: DetectedFieldType;

    name: string;
    elementId: string;

    label: string;
    placeholder: string;

    ariaLabel: string;
    autocomplete: string;

    groupName: string;
    sectionHeading: string;

    required: boolean;
    disabled: boolean;
    visible: boolean;
}

export type DetectedFieldGroupType =
    | 'single'
    | 'radio'
    | 'checkbox';

export interface DetectedFieldGroup {
    id: string;
    type: DetectedFieldGroupType;
    name: string;
    sectionHeading: string;
    fields: DetectedField[];
}