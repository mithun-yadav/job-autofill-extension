
import type { AnswerCategory } from './answer-bank.types';

export type PredefinedCategoryDefinition = Pick<
    AnswerCategory,
    'id' | 'name' | 'description' | 'matchingKeywords' | 'type'
>;

export const PREDEFINED_CATEGORIES: PredefinedCategoryDefinition[] = [
    {
        id: 'predefined-salary-expectation',
        name: 'Salary Expectation',
        description: 'Expected salary or compensation.',
        type: 'PREDEFINED',
        matchingKeywords: [
            'expected salary',
            'salary expectation',
            'expected ctc',
            'compensation',
        ],
    },
    {
        id: 'predefined-notice-period',
        name: 'Notice Period',
        description: 'Current notice period and availability.',
        type: 'PREDEFINED',
        matchingKeywords: [
            'notice period',
            'serving notice',
            'joining period',
        ],
    },
    {
        id: 'predefined-why-this-company',
        name: 'Why This Company?',
        description: 'Reasons for wanting to join a company.',
        type: 'PREDEFINED',
        matchingKeywords: [
            'why this company',
            'why do you want to join',
            'why work here',
        ],
    },
    {
        id: 'predefined-why-this-role',
        name: 'Why This Role?',
        description: 'Reasons for applying to a particular role.',
        type: 'PREDEFINED',
        matchingKeywords: [
            'why this role',
            'why this position',
            'why are you interested in this role',
        ],
    },
    {
        id: 'predefined-years-of-experience',
        name: 'Years of Experience',
        description: 'Total professional experience.',
        type: 'PREDEFINED',
        matchingKeywords: [
            'years of experience',
            'total experience',
            'professional experience',
        ],
    },
    {
        id: 'predefined-current-ctc',
        name: 'Current CTC',
        description: 'Current compensation details.',
        type: 'PREDEFINED',
        matchingKeywords: [
            'current ctc',
            'current salary',
            'current compensation',
        ],
    },
    {
        id: 'predefined-availability',
        name: 'Availability',
        description: 'When you are available to start working.',
        type: 'PREDEFINED',
        matchingKeywords: [
            'availability',
            'available to join',
            'earliest joining date',
        ],
    },
    {
        id: 'predefined-strengths',
        name: 'Strengths',
        description: 'Professional strengths and capabilities.',
        type: 'PREDEFINED',
        matchingKeywords: [
            'strengths',
            'key strengths',
            'greatest strength',
        ],
    },
    {
        id: 'predefined-weaknesses',
        name: 'Weaknesses',
        description: 'Professional development areas.',
        type: 'PREDEFINED',
        matchingKeywords: [
            'weaknesses',
            'areas of improvement',
            'greatest weakness',
        ],
    },
    {
        id: 'predefined-relocation',
        name: 'Relocation',
        description: 'Willingness to relocate for a position.',
        type: 'PREDEFINED',
        matchingKeywords: [
            'relocation',
            'willing to relocate',
            'open to relocate',
        ],
    },
    {
        id: 'predefined-work-authorization',
        name: 'Work Authorization',
        description: 'Eligibility to work in a particular country.',
        type: 'PREDEFINED',
        matchingKeywords: [
            'work authorization',
            'legally authorized to work',
            'visa sponsorship',
        ],
    },
];
