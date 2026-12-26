
import type { UserProfile } from '../../../core/models/profile.types';
import type { AnswerCategory } from '../../answer-bank/answer-bank.types';
import type { DetectedFieldGroup } from '../field-detection/field-detection.types';
import type { FieldClassification, SemanticFieldType } from '../field-detection/field-classifier.types';

import type {
    FieldMatchResult,
    MatchCandidate,
    MatchingEngineResult,
} from './matching-engine.types';

interface MatchingInput {
    groups: DetectedFieldGroup[];
    classifications: FieldClassification[];
    profile: UserProfile | null;
    answerCategories: AnswerCategory[];
}

const PREDEFINED_CATEGORY_MAP: Partial<
    Record<SemanticFieldType, string>
> = {
    SALARY: 'predefined-salary-expectation',
    CURRENT_CTC: 'predefined-current-ctc',
    NOTICE_PERIOD: 'predefined-notice-period',
    AVAILABILITY: 'predefined-availability',
    YEARS_OF_EXPERIENCE: 'predefined-years-of-experience',
    WHY_THIS_COMPANY: 'predefined-why-this-company',
    WHY_THIS_ROLE: 'predefined-why-this-role',
    STRENGTHS: 'predefined-strengths',
    WEAKNESSES: 'predefined-weaknesses',
    RELOCATION: 'predefined-relocation',
    WORK_AUTHORIZATION: 'predefined-work-authorization',
};

function normalize(value: string): string {
    return value
        .replace(/([a-z])([A-Z])/g, '$1 $2')
        .replace(/[_-]+/g, ' ')
        .replace(/[^\p{L}\p{N}\s]/gu, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .toLowerCase();
}

function getFieldText(group: DetectedFieldGroup): string {
    const isChoiceGroup =
        group.type === 'radio' || group.type === 'checkbox';

    return normalize(
        [
            group.name,
            ...(isChoiceGroup ? [group.sectionHeading] : []),
            ...group.fields.flatMap((field) => [
                field.label,
                field.placeholder,
                field.ariaLabel,
                field.name,
                field.elementId,
            ]),
        ]
            .filter(Boolean)
            .join(' '),
    );
}

function createProfileCandidate(
    id: string,
    value: string,
    evidence: string,
): MatchCandidate | null {
    const normalizedValue = value.trim();

    if (!normalizedValue) {
        return null;
    }

    return {
        id,
        value: normalizedValue,
        source: 'PROFILE',
        confidence: 1,
        evidence: [evidence],
    };
}

function getProfileCandidates(
    semanticType: SemanticFieldType,
    profile: UserProfile | null,
): MatchCandidate[] {
    if (!profile) {
        return [];
    }

    const personal = profile.personal;
    const links = profile.links;

    const directMappings: Partial<
        Record<SemanticFieldType, { value: string; evidence: string }>
    > = {
        FIRST_NAME: {
            value: personal.firstName,
            evidence: 'Matched profile personal.firstName',
        },
        LAST_NAME: {
            value: personal.lastName,
            evidence: 'Matched profile personal.lastName',
        },
        FULL_NAME: {
            value: personal.fullName,
            evidence: 'Matched profile personal.fullName',
        },
        EMAIL: {
            value: personal.email,
            evidence: 'Matched profile personal.email',
        },
        PHONE: {
            value: personal.phone,
            evidence: 'Matched profile personal.phone',
        },
        LOCATION: {
            value: personal.location,
            evidence: 'Matched profile personal.location',
        },
        ADDRESS: {
            value: personal.address,
            evidence: 'Matched profile personal.address',
        },
        LINKEDIN: {
            value: links.linkedin,
            evidence: 'Matched profile links.linkedin',
        },
        GITHUB: {
            value: links.github,
            evidence: 'Matched profile links.github',
        },
        PORTFOLIO: {
            value: links.portfolio || links.personalWebsite,
            evidence: 'Matched profile portfolio or personal website',
        },
    };

    const directMapping = directMappings[semanticType];

    if (directMapping) {
        const candidate = createProfileCandidate(
            `profile:${semanticType}`,
            directMapping.value,
            directMapping.evidence,
        );

        return candidate ? [candidate] : [];
    }

    if (
        semanticType === 'CURRENT_COMPANY' ||
        semanticType === 'JOB_TITLE'
    ) {
        return profile.workExperience
            .filter((experience) => experience.isCurrent)
            .map((experience) => {
                const value =
                    semanticType === 'CURRENT_COMPANY'
                        ? experience.company
                        : experience.jobTitle;

                return createProfileCandidate(
                    `profile:${semanticType}:${experience.id}`,
                    value,
                    `Matched current work experience: ${experience.company}`,
                );
            })
            .filter((candidate): candidate is MatchCandidate =>
                candidate !== null,
            );
    }

    if (semanticType === 'EDUCATION') {
        return profile.education
            .map((education) => {
                const value = [
                    education.degree,
                    education.fieldOfStudy,
                    education.institution,
                ]
                    .filter(Boolean)
                    .join(' - ');

                return createProfileCandidate(
                    `profile:EDUCATION:${education.id}`,
                    value,
                    `Matched education record: ${education.institution}`,
                );
            })
            .filter((candidate): candidate is MatchCandidate =>
                candidate !== null,
            );
    }

    return [];
}

function categoryMatchesField(
    category: AnswerCategory,
    semanticType: SemanticFieldType,
    fieldText: string,
): boolean {
    const predefinedCategoryId =
        PREDEFINED_CATEGORY_MAP[semanticType];

    if (predefinedCategoryId === category.id) {
        return true;
    }

    // Custom categories are matched using explicit names and keywords.
    // Descriptions are intentionally excluded to reduce weak matches.
    if (category.type !== 'CUSTOM') {
        return false;
    }

    const searchableTerms = [
        category.name,
        ...category.matchingKeywords,
    ]
        .map(normalize)
        .filter((term) => term.length >= 3);

    return searchableTerms.some((term) =>
        fieldText.includes(term),
    );
}

function getAnswerBankCandidates(
    semanticType: SemanticFieldType,
    fieldText: string,
    categories: AnswerCategory[],
): MatchCandidate[] {
    const matchingCategories = categories.filter((category) =>
        categoryMatchesField(category, semanticType, fieldText),
    );

    return matchingCategories.flatMap((category) =>
        category.answers
            .filter((answer) => answer.isEnabled)
            .map((answer) => ({
                id: `answer:${category.id}:${answer.id}`,
                value: answer.text.trim(),
                source: 'ANSWER_BANK' as const,
                confidence: answer.isPreferred ? 0.95 : 0.85,
                evidence: [
                    `Matched Answer Bank category: ${category.name}`,
                    ...(answer.isPreferred
                        ? ['This is the preferred answer']
                        : []),
                ],
                categoryId: category.id,
                categoryName: category.name,
                answerId: answer.id,
                isPreferred: answer.isPreferred,
            }))
            .filter((candidate) => candidate.value.length > 0),
    );
}

function createResult(
    groupId: string,
    semanticType: SemanticFieldType,
    candidates: MatchCandidate[],
): FieldMatchResult {
    const sortedCandidates = [...candidates].sort(
        (a, b) =>
            Number(Boolean(b.isPreferred)) -
            Number(Boolean(a.isPreferred)),
    );

    const profileCandidates = sortedCandidates.filter(
        (candidate) => candidate.source === 'PROFILE',
    );

    const answerCandidates = sortedCandidates.filter(
        (candidate) => candidate.source === 'ANSWER_BANK',
    );

    if (sortedCandidates.length === 0) {
        return {
            fieldGroupId: groupId,
            semanticType,
            status: 'NO_MATCH',
            candidates: [],
            suggestedCandidateId: null,
            reason: 'No usable profile value or enabled Answer Bank answer was found.',
        };
    }

    // Do not automatically resolve conflicts between different sources.
    if (profileCandidates.length > 0 && answerCandidates.length > 0) {
        return {
            fieldGroupId: groupId,
            semanticType,
            status: 'MULTIPLE_MATCHES',
            candidates: sortedCandidates,
            suggestedCandidateId: null,
            reason: 'Both profile data and Answer Bank answers are available. User selection is required.',
        };
    }

    if (profileCandidates.length > 1) {
        return {
            fieldGroupId: groupId,
            semanticType,
            status: 'MULTIPLE_MATCHES',
            candidates: sortedCandidates,
            suggestedCandidateId: null,
            reason: 'Multiple profile records match this field. User selection is required.',
        };
    }

    if (answerCandidates.length > 1) {
        const preferredCandidates = answerCandidates.filter(
            (candidate) => candidate.isPreferred,
        );

        if (preferredCandidates.length === 1) {
            return {
                fieldGroupId: groupId,
                semanticType,
                status: 'MATCHED',
                candidates: sortedCandidates,
                suggestedCandidateId: preferredCandidates[0]!.id,
                reason: 'A preferred Answer Bank answer was found. Other enabled answers remain available.',
            };
        }

        return {
            fieldGroupId: groupId,
            semanticType,
            status: 'MULTIPLE_MATCHES',
            candidates: sortedCandidates,
            suggestedCandidateId: null,
            reason: 'Multiple enabled answers exist without one unique preferred answer.',
        };
    }

    return {
        fieldGroupId: groupId,
        semanticType,
        status: 'MATCHED',
        candidates: sortedCandidates,
        suggestedCandidateId: sortedCandidates[0]!.id,
        reason: 'One usable candidate was found.',
    };
}

export function matchFieldGroups(
    input: MatchingInput,
): MatchingEngineResult {
    const {
        groups,
        classifications,
        profile,
        answerCategories,
    } = input;

    const classificationMap = new Map(
        classifications.map((classification) => [
            classification.fieldGroupId,
            classification,
        ]),
    );

    const results = groups.map((group) => {
        const classification = classificationMap.get(group.id);

        if (!classification) {
            return createResult(
                group.id,
                'UNKNOWN',
                [],
            );
        }

        const fieldText = getFieldText(group);

        const profileCandidates = getProfileCandidates(
            classification.semanticType,
            profile,
        );

        const answerCandidates = getAnswerBankCandidates(
            classification.semanticType,
            fieldText,
            answerCategories,
        );

        return createResult(
            group.id,
            classification.semanticType,
            [...profileCandidates, ...answerCandidates],
        );
    });

    return {
        results,
        summary: {
            total: results.length,
            matched: results.filter(
                (result) => result.status === 'MATCHED',
            ).length,
            multipleMatches: results.filter(
                (result) => result.status === 'MULTIPLE_MATCHES',
            ).length,
            noMatch: results.filter(
                (result) => result.status === 'NO_MATCH',
            ).length,
        },
    };
}
