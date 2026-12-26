
export type SemanticFieldType =
    | 'FIRST_NAME'
    | 'LAST_NAME'
    | 'FULL_NAME'
    | 'EMAIL'
    | 'PHONE'
    | 'LOCATION'
    | 'ADDRESS'
    | 'LINKEDIN'
    | 'GITHUB'
    | 'PORTFOLIO'
    | 'CURRENT_COMPANY'
    | 'JOB_TITLE'
    | 'YEARS_OF_EXPERIENCE'
    | 'EDUCATION'
    | 'SKILLS'
    | 'EMPLOYMENT_STATUS'
    | 'WORK_AUTHORIZATION'
    | 'SALARY'
    | 'CURRENT_CTC'
    | 'NOTICE_PERIOD'
    | 'AVAILABILITY'
    | 'WHY_THIS_COMPANY'
    | 'WHY_THIS_ROLE'
    | 'STRENGTHS'
    | 'WEAKNESSES'
    | 'RELOCATION'
    | 'UNKNOWN';

export interface FieldClassification {
    fieldGroupId: string;
    semanticType: SemanticFieldType;
    confidence: number;
    evidence: string[];
}
