
import { beforeEach, describe, expect, it } from 'vitest';

import type { DetectedField } from './field-detection.types';

import {
    registerDetectedFields,
    getDetectedFieldElement,
    clearDetectedFieldRegistry,
} from './detected-field.registry';

function createField(
    id: string,
    element: HTMLInputElement,
): DetectedField {
    return {
        id,
        element,
        tagName: 'INPUT',
        type: 'text',
        name: '',
        elementId: '',
        label: '',
        placeholder: '',
        ariaLabel: '',
        autocomplete: '',
        groupName: '',
        sectionHeading: '',
        required: false,
        disabled: false,
        visible: true,
    };
}

describe('detected-field.registry', () => {
    beforeEach(() => {
        clearDetectedFieldRegistry();
        document.body.innerHTML = '';
    });

    it('registers and retrieves a detected field element', () => {
        const input = document.createElement('input');
        document.body.appendChild(input);

        registerDetectedFields([
            createField('field-1', input),
        ]);

        expect(getDetectedFieldElement('field-1')).toBe(input);
    });

    it('returns null for an unknown field ID', () => {
        expect(getDetectedFieldElement('unknown')).toBeNull();
    });

    it('removes and returns null for disconnected elements', () => {
        const input = document.createElement('input');
        document.body.appendChild(input);

        registerDetectedFields([
            createField('field-1', input),
        ]);

        input.remove();

        expect(getDetectedFieldElement('field-1')).toBeNull();
    });

    it('clears all registered elements', () => {
        const input = document.createElement('input');
        document.body.appendChild(input);

        registerDetectedFields([
            createField('field-1', input),
        ]);

        clearDetectedFieldRegistry();

        expect(getDetectedFieldElement('field-1')).toBeNull();
    });

    it('replaces previously registered fields', () => {
        const firstInput = document.createElement('input');
        const secondInput = document.createElement('input');

        document.body.append(firstInput, secondInput);

        registerDetectedFields([
            createField('field-1', firstInput),
        ]);

        registerDetectedFields([
            createField('field-2', secondInput),
        ]);

        expect(getDetectedFieldElement('field-1')).toBeNull();
        expect(getDetectedFieldElement('field-2')).toBe(secondInput);
    });
});
