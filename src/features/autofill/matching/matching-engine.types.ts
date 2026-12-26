
import type { SemanticFieldType } from '../field-detection/field-classifier.types';

export type MatchStatus =
    | 'MATCHED'
    | 'MULTIPLE_MATCHES'
    | 'NO_MATCH';

export type MatchSource =
    | 'PROFILE'
    | 'ANSWER_BANK';

export interface MatchCandidate {
    id: string;
    value: string;
    source: MatchSource;
    confidence: number;
    evidence: string[];
    categoryId?: string;
    categoryName?: string;
    answerId?: string;
    isPreferred?: boolean;
}

export interface FieldMatchResult {
    fieldGroupId: string;
    semanticType: SemanticFieldType;
    status: MatchStatus;
    candidates: MatchCandidate[];
    suggestedCandidateId: string | null;
    reason: string;
}

export interface MatchingEngineResult {
    results: FieldMatchResult[];
    summary: {
        total: number;
        matched: number;
        multipleMatches: number;
        noMatch: number;
    };
}
