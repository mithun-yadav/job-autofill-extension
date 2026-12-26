import type {
    DetectedFieldGroupType,
    DetectedFieldType,
} from './field-detection/field-detection.types';

import type {
    SemanticFieldType,
} from './field-detection/field-classifier.types';

import type {
    FieldMatchResult,
    MatchCandidate,
} from './matching/matching-engine.types';

export interface AutofillReviewOption {
    fieldId: string;
    label: string;
    value: string;
    type: DetectedFieldType;
}

export interface AutofillReviewField {
    id: string;
    type: DetectedFieldType;
    label: string;
    placeholder: string;
    required: boolean;
}

export interface AutofillReviewItem {
    id: string;
    question: string;
    groupType: DetectedFieldGroupType;

    semanticType: SemanticFieldType;
    classificationConfidence: number;
    classificationEvidence: string[];

    fields: AutofillReviewField[];
    options: AutofillReviewOption[];

    status: FieldMatchResult['status'];
    candidates: MatchCandidate[];
    suggestedCandidateId: string | null;
    reason: string;
}

export interface AutofillReviewData {
    pageTitle: string;
    pageUrl: string;
    summary: {
        total: number;
        matched: number;
        multipleMatches: number;
        noMatch: number;
    };
    items: AutofillReviewItem[];
}