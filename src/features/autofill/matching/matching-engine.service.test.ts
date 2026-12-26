
import { beforeEach, describe, expect, it } from 'vitest';

import type { UserProfile } from '../../../core/models/profile.types';
import type { AnswerCategory } from '../../answer-bank/answer-bank.types';
import type { FieldClassification } from '../field-detection/field-classifier.types';

import { detectFormFields } from '../field-detection/field-detector.service';
import { groupDetectedFields } from '../field-detection/field-grouping.service';
import { matchFieldGroups } from './matching-engine.service';

function createGroup(label: string) {
    document.body.innerHTML = `
        <label for="test-field">${label}</label>
        <input id="test-field" name="testField">
    `;

    return groupDetectedFields(detectFormFields());
}

function createProfile(): UserProfile {
    const now = new Date().toISOString();

    return {
        id: 'profile-1',
        personal: {
            firstName: 'Mithun',
            lastName: 'Yadav',
            fullName: 'Mithun Yadav',
            email: 'mithun@example.com',
            phone: '9876543210',
            location: 'Kolkata',
            address: 'Kolkata, West Bengal',
        },
        links: {
            linkedin: 'https://linkedin.com/in/mithun',
            github: 'https://github.com/mithun',
            portfolio: 'https://mithun.dev',
            personalWebsite: '',
        },
        workExperience: [],
        education: [],
        createdAt: now,
        updatedAt: now,
        schemaVersion: 1,
    };
}

function createCategory(
    overrides: Partial<AnswerCategory> = {},
): AnswerCategory {
    const now = new Date().toISOString();

    return {
        id: 'predefined-salary-expectation',
        name: 'Salary Expectation',
        description: 'Expected salary or compensation.',
        type: 'PREDEFINED',
        matchingKeywords: [
            'expected salary',
            'salary expectation',
            'compensation',
        ],
        answers: [],
        createdAt: now,
        updatedAt: now,
        ...overrides,
    };
}

function createAnswer(
    id: string,
    text: string,
    options: {
        isPreferred?: boolean;
        isEnabled?: boolean;
    } = {},
) {
    const now = new Date().toISOString();

    return {
        id,
        text,
        isPreferred: options.isPreferred ?? false,
        isEnabled: options.isEnabled ?? true,
        createdAt: now,
        updatedAt: now,
    };
}

function classify(
    groupId: string,
    semanticType: FieldClassification['semanticType'],
): FieldClassification[] {
    return [{
        fieldGroupId: groupId,
        semanticType,
        confidence: 0.9,
        evidence: ['Test classification'],
    }];
}

describe('matchFieldGroups', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
    });

    it('matches first name from the profile', () => {
        const groups = createGroup('First Name');

        const result = matchFieldGroups({
            groups,
            classifications: classify(groups[0]!.id, 'FIRST_NAME'),
            profile: createProfile(),
            answerCategories: [],
        });

        expect(result.results[0]!.status).toBe('MATCHED');
        expect(result.results[0]!.candidates[0]!.value).toBe('Mithun');
        expect(result.results[0]!.candidates[0]!.source).toBe('PROFILE');
        expect(result.results[0]!.suggestedCandidateId).toBe(
            result.results[0]!.candidates[0]!.id,
        );
    });

    it('returns multiple candidates for multiple current jobs', () => {
        const groups = createGroup('Current Company');
        const profile = createProfile();

        profile.workExperience = [
            {
                id: 'job-1',
                company: 'Company A',
                jobTitle: 'Developer',
                employmentType: 'Full-time',
                location: 'Kolkata',
                startDate: '2023-01',
                endDate: '',
                isCurrent: true,
                description: '',
            },
            {
                id: 'job-2',
                company: 'Company B',
                jobTitle: 'Consultant',
                employmentType: 'Contract',
                location: 'Remote',
                startDate: '2024-01',
                endDate: '',
                isCurrent: true,
                description: '',
            },
        ];

        const result = matchFieldGroups({
            groups,
            classifications: classify(groups[0]!.id, 'CURRENT_COMPANY'),
            profile,
            answerCategories: [],
        });

        expect(result.results[0]!.status).toBe('MULTIPLE_MATCHES');
        expect(result.results[0]!.candidates).toHaveLength(2);
        expect(result.results[0]!.suggestedCandidateId).toBeNull();
    });

    it('returns multiple candidates for multiple education records', () => {
        const groups = createGroup('Education');
        const profile = createProfile();

        profile.education = [
            {
                id: 'education-1',
                institution: 'University A',
                degree: 'B.Tech',
                fieldOfStudy: 'Computer Science',
                location: 'Kolkata',
                startDate: '2018',
                endDate: '2022',
                description: '',
            },
            {
                id: 'education-2',
                institution: 'University B',
                degree: 'M.Tech',
                fieldOfStudy: 'Computer Science',
                location: 'Delhi',
                startDate: '2022',
                endDate: '2024',
                description: '',
            },
        ];

        const result = matchFieldGroups({
            groups,
            classifications: classify(groups[0]!.id, 'EDUCATION'),
            profile,
            answerCategories: [],
        });

        expect(result.results[0]!.status).toBe('MULTIPLE_MATCHES');
        expect(result.results[0]!.candidates).toHaveLength(2);
    });

    it('suggests the preferred answer and preserves other enabled answers', () => {
        const groups = createGroup('Expected Salary');

        const category = createCategory({
            answers: [
                createAnswer('answer-1', '15 LPA'),
                createAnswer('answer-2', '18 LPA', {
                    isPreferred: true,
                }),
            ],
        });

        const result = matchFieldGroups({
            groups,
            classifications: classify(groups[0]!.id, 'SALARY'),
            profile: null,
            answerCategories: [category],
        });

        const match = result.results[0]!;

        expect(match.status).toBe('MATCHED');
        expect(match.candidates).toHaveLength(2);
        expect(match.candidates[0]!.value).toBe('18 LPA');
        expect(match.suggestedCandidateId).toBe(
            match.candidates[0]!.id,
        );
    });

    it('does not select an answer when multiple answers have no preferred answer', () => {
        const groups = createGroup('Expected Salary');

        const category = createCategory({
            answers: [
                createAnswer('answer-1', '15 LPA'),
                createAnswer('answer-2', '18 LPA'),
            ],
        });

        const result = matchFieldGroups({
            groups,
            classifications: classify(groups[0]!.id, 'SALARY'),
            profile: null,
            answerCategories: [category],
        });

        expect(result.results[0]!.status).toBe('MULTIPLE_MATCHES');
        expect(result.results[0]!.suggestedCandidateId).toBeNull();
    });

    it('excludes disabled and empty answers', () => {
        const groups = createGroup('Expected Salary');

        const category = createCategory({
            answers: [
                createAnswer('answer-1', '15 LPA', {
                    isEnabled: false,
                }),
                createAnswer('answer-2', '   '),
            ],
        });

        const result = matchFieldGroups({
            groups,
            classifications: classify(groups[0]!.id, 'SALARY'),
            profile: null,
            answerCategories: [category],
        });

        expect(result.results[0]!.status).toBe('NO_MATCH');
        expect(result.results[0]!.candidates).toHaveLength(0);
    });


    it('does not automatically resolve profile and Answer Bank conflicts', () => {
        const groups = createGroup('First Name');

        const category = createCategory({
            id: 'custom-first-name',
            name: 'First Name Override',
            type: 'CUSTOM',
            matchingKeywords: ['first name'],
            answers: [
                createAnswer('answer-1', 'Different Name', {
                    isPreferred: true,
                }),
            ],
        });

        const result = matchFieldGroups({
            groups,
            classifications: classify(groups[0]!.id, 'FIRST_NAME'),
            profile: createProfile(),
            answerCategories: [category],
        });

        expect(result.results[0]!.status).toBe('MULTIPLE_MATCHES');
        expect(result.results[0]!.candidates).toHaveLength(2);
        expect(result.results[0]!.suggestedCandidateId).toBeNull();
    });


    it('returns NO_MATCH when profile data is unavailable', () => {
        const groups = createGroup('First Name');

        const result = matchFieldGroups({
            groups,
            classifications: classify(groups[0]!.id, 'FIRST_NAME'),
            profile: null,
            answerCategories: [],
        });

        expect(result.results[0]!.status).toBe('NO_MATCH');
        expect(result.results[0]!.candidates).toHaveLength(0);
    });

    it('returns correct summary counts', () => {
        document.body.innerHTML = `
            <label for="first">First Name</label>
            <input id="first" name="firstName">

            <label for="salary">Expected Salary</label>
            <input id="salary" name="salary">

            <label for="unknown">Custom Question</label>
            <input id="unknown" name="customQuestion">
        `;

        const groups = groupDetectedFields(detectFormFields());

        const classifications: FieldClassification[] = [
            {
                fieldGroupId: groups[0]!.id,
                semanticType: 'FIRST_NAME',
                confidence: 0.9,
                evidence: [],
            },
            {
                fieldGroupId: groups[1]!.id,
                semanticType: 'SALARY',
                confidence: 0.9,
                evidence: [],
            },
            {
                fieldGroupId: groups[2]!.id,
                semanticType: 'UNKNOWN',
                confidence: 0,
                evidence: [],
            },
        ];

        const result = matchFieldGroups({
            groups,
            classifications,
            profile: createProfile(),
            answerCategories: [],
        });

        expect(result.summary).toEqual({
            total: 3,
            matched: 1,
            multipleMatches: 0,
            noMatch: 2,
        });
    });
});
