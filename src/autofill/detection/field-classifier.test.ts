
import { describe, expect, it } from 'vitest';

import { classifyField } from './field-classifier';
import type { DetectedField } from './field.types';

function createMockField(
    overrides: Partial<DetectedField> = {},
): DetectedField {
    const element = document.createElement('input');

    return {
        element,
        type: 'TEXT',
        label: '',
        name: '',
        id: '',
        placeholder: '',
        required: false,
        disabled: false,
        value: '',
        ...overrides,
    };
}

describe('classifyField', () => {
    it('should identify first name fields', () => {
        expect(
            classifyField(createMockField({ name: 'first_name' })),
        ).toBe('FIRST_NAME');
    });

    it('should identify email fields', () => {
        expect(
            classifyField(createMockField({ type: 'EMAIL', name: 'email' })),
        ).toBe('EMAIL');
    });

    it('should identify LinkedIn URL fields', () => {
        expect(
            classifyField(createMockField({ name: 'linkedin_url' })),
        ).toBe('LINKEDIN_URL');
    });

    it('should identify resume upload fields', () => {
        expect(
            classifyField(createMockField({ type: 'FILE', name: 'resume' })),
        ).toBe('RESUME_UPLOAD');
    });

    it('should return UNKNOWN for unrecognized fields', () => {
        expect(
            classifyField(createMockField({ name: 'custom_field_123' })),
        ).toBe('UNKNOWN');
    });

    it('should not classify email notification fields as email', () => {
        expect(
            classifyField(createMockField({ name: 'email_notifications' })),
        ).toBe('UNKNOWN');
    });

    it('should recognize camelCase field names', () => {
        expect(
            classifyField(createMockField({ name: 'firstName' })),
        ).toBe('FIRST_NAME');
    });

    it('should recognize work email fields', () => {
        expect(
            classifyField(createMockField({ name: 'work_email' })),
        ).toBe('EMAIL');
    });

    it('should not classify company website fields as portfolio URLs', () => {
        expect(
            classifyField(createMockField({ name: 'company_website' })),
        ).toBe('UNKNOWN');
    });

    it('should identify email using HTML input type', () => {
        expect(
            classifyField(createMockField({ type: 'EMAIL' })),
        ).toBe('EMAIL');
    });

    it('should identify phone using HTML input type', () => {
        expect(
            classifyField(createMockField({ type: 'PHONE' })),
        ).toBe('PHONE');
    });

    it('should identify first name using autocomplete attribute', () => {
        const element = document.createElement('input');
        element.setAttribute('autocomplete', 'given-name');

        expect(
            classifyField(createMockField({ element })),
        ).toBe('FIRST_NAME');
    });

    it('should return UNKNOWN when HTML type conflicts with field purpose', () => {
        expect(
            classifyField(
                createMockField({
                    type: 'EMAIL',
                    name: 'email_notifications',
                }),
            ),
        ).toBe('UNKNOWN');
    });
});
