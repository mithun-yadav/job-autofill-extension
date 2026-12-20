
export type FieldElement =
    | HTMLInputElement
    | HTMLTextAreaElement
    | HTMLSelectElement;

export type FieldType =
    | 'TEXT'
    | 'EMAIL'
    | 'PHONE'
    | 'URL'
    | 'NUMBER'
    | 'TEXTAREA'
    | 'SELECT'
    | 'RADIO'
    | 'CHECKBOX'
    | 'FILE'
    | 'DATE'
    | 'UNKNOWN';

export interface DetectedField {
    element: FieldElement;

    type: FieldType;

    label: string;

    name: string;

    id: string;

    placeholder: string;

    required: boolean;

    disabled: boolean;

    value: string;
}
