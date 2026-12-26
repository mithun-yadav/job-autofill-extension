import { describe, expect, it } from 'vitest';

import type {
    DetectedField,
    DetectedFieldGroup,
} from './field-detection/field-detection.types';

import type {
    FieldClassification,
} from './field-detection/field-classifier.types';

import type {
    MatchingEngineResult,
} from './matching/matching-engine.types';

import {
    buildAutofillReviewData,
} from './autofill-review.service';

function createField(
    id: string,
    type: DetectedField['type'],
    label: string,
    value = '',
): DetectedField {
    const element = document.createElement('input');
    element.type = type === 'radio' || type === 'checkbox' ? type : 'text';
    element.value = value;

    return {
        id,
        element,
        tagName: 'INPUT',
        type,
        name: 'test-field',
        elementId: id,
        label,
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

function createMatchingResult(): MatchingEngineResult {
    return {
        results: [],
        summary: {
            total: 0,
            matched: 0,
            multipleMatches: 0,
            noMatch: 0,
        },
    };
}

describe('buildAutofillReviewData', () => {
    it('uses the field label as the question for a single field', () => {
        const group: DetectedFieldGroup = {
            id: 'group-1',
            type: 'single',
            name: 'email',
            sectionHeading: '',
            fields: [
                createField('field-1', 'email', 'Email Address'),
            ],
        };

        const result = buildAutofillReviewData(
            [group],
            [],
            createMatchingResult(),
            'Job Application',
            'https://example.com/apply',
        );

        expect(result.items[0]!.question).toBe('Email Address');
        expect(result.items[0]!.groupType).toBe('single');
        expect(result.items[0]!.options).toEqual([]);
    });

    it('keeps radio group questions separate from their options', () => {
        const group: DetectedFieldGroup = {
            id: 'group-2',
            type: 'radio',
            name: 'relocation',
            sectionHeading: 'Are you willing to relocate?',
            fields: [
                createField('field-2', 'radio', 'Yes', 'yes'),
                createField('field-3', 'radio', 'No', 'no'),
                createField(
                    'field-4',
                    'radio',
                    'Open to discussion',
                    'discuss',
                ),
            ],
        };

        const result = buildAutofillReviewData(
            [group],
            [],
            createMatchingResult(),
            'Job Application',
            'https://example.com/apply',
        );

        const item = result.items[0]!;

        expect(item.question).toBe('Are you willing to relocate?');
        expect(item.options).toEqual([
            {
                fieldId: 'field-2',
                label: 'Yes',
                value: 'yes',
                type: 'radio',
            },
            {
                fieldId: 'field-3',
                label: 'No',
                value: 'no',
                type: 'radio',
            },
            {
                fieldId: 'field-4',
                label: 'Open to discussion',
                value: 'discuss',
                type: 'radio',
            },
        ]);
    });

    it('keeps checkbox group questions separate from their options', () => {
        const group: DetectedFieldGroup = {
            id: 'group-3',
            type: 'checkbox',
            name: 'skills',
            sectionHeading: 'Which technologies do you know?',
            fields: [
                createField('field-5', 'checkbox', 'React', 'react'),
                createField('field-6', 'checkbox', 'Node.js', 'node'),
            ],
        };

        const result = buildAutofillReviewData(
            [group],
            [],
            createMatchingResult(),
            'Job Application',
            'https://example.com/apply',
        );

        const item = result.items[0]!;

        expect(item.question).toBe('Which technologies do you know?');
        expect(item.options.map((option) => option.label)).toEqual([
            'React',
            'Node.js',
        ]);
    });

    it('uses an explicit fallback when a question label is unavailable', () => {
        const group: DetectedFieldGroup = {
            id: 'group-4',
            type: 'radio',
            name: 'unknown',
            sectionHeading: '',
            fields: [
                createField('field-7', 'radio', 'Yes', 'yes'),
                createField('field-8', 'radio', 'No', 'no'),
            ],
        };

        const result = buildAutofillReviewData(
            [group],
            [],
            createMatchingResult(),
            'Job Application',
            'https://example.com/apply',
        );

        expect(result.items[0]!.question).toBe(
            'Question label unavailable',
        );
    });

    it('preserves classification and matching information', () => {
        const group: DetectedFieldGroup = {
            id: 'group-5',
            type: 'single',
            name: 'email',
            sectionHeading: '',
            fields: [
                createField('field-9', 'email', 'Email'),
            ],
        };

        const classifications: FieldClassification[] = [
            {
                fieldGroupId: 'group-5',
                semanticType: 'EMAIL',
                confidence: 0.9,
                evidence: ['Matched email pattern'],
            },
        ];

        const matchingResult: MatchingEngineResult = {
            results: [
                {
                    fieldGroupId: 'group-5',
                    semanticType: 'EMAIL',
                    status: 'MATCHED',
                    candidates: [
                        {
                            id: 'candidate-1',
                            value: 'user@example.com',
                            source: 'PROFILE',
                            confidence: 1,
                            evidence: ['Profile email'],
                        },
                    ],
                    suggestedCandidateId: 'candidate-1',
                    reason: 'One matching profile value found.',
                },
            ],
            summary: {
                total: 1,
                matched: 1,
                multipleMatches: 0,
                noMatch: 0,
            },
        };

        const result = buildAutofillReviewData(
            [group],
            classifications,
            matchingResult,
            'Job Application',
            'https://example.com/apply',
        );

        expect(result.items[0]!.semanticType).toBe('EMAIL');
        expect(result.items[0]!.classificationConfidence).toBe(0.9);
        expect(result.items[0]!.status).toBe('MATCHED');
        expect(result.items[0]!.candidates[0]!.value).toBe(
            'user@example.com',
        );
        expect(result.items[0]!.suggestedCandidateId).toBe(
            'candidate-1',
        );
        expect(result.summary.matched).toBe(1);
    });
});