import type {
    DetectedFieldGroup,
} from './field-detection/field-detection.types';

import type {
    FieldClassification,
} from './field-detection/field-classifier.types';

import type {
    FieldMatchResult,
    MatchingEngineResult,
} from './matching/matching-engine.types';

import type {
    AutofillReviewData,
    AutofillReviewItem,
} from './autofill-review.types';

function getQuestion(group: DetectedFieldGroup): string {
    const isChoiceGroup =
        group.type === 'radio' || group.type === 'checkbox';

    if (isChoiceGroup) {
        return group.sectionHeading.trim() || 'Question label unavailable';
    }

    const field = group.fields[0];

    if (!field) {
        return 'Question label unavailable';
    }

    return (
        field.label.trim() ||
        field.ariaLabel.trim() ||
        field.placeholder.trim() ||
        'Question label unavailable'
    );
}

function createReviewItem(
    group: DetectedFieldGroup,
    classification: FieldClassification | undefined,
    match: FieldMatchResult | undefined,
): AutofillReviewItem {
    const isChoiceGroup =
        group.type === 'radio' || group.type === 'checkbox';

    const fields = group.fields.map((field) => ({
        id: field.id,
        type: field.type,
        label: field.label,
        placeholder: field.placeholder,
        required: field.required,
    }));

    const options = isChoiceGroup
        ? group.fields.map((field) => ({
              fieldId: field.id,
              label:
                  field.label.trim() ||
                  field.element.value ||
                  'Unlabelled option',
              value: field.element.value,
              type: field.type,
          }))
        : [];

    return {
        id: group.id,
        question: getQuestion(group),
        groupType: group.type,

        semanticType:
            classification?.semanticType ??
            match?.semanticType ??
            'UNKNOWN',

        classificationConfidence: classification?.confidence ?? 0,
        classificationEvidence: classification?.evidence ?? [],

        fields,
        options,

        status: match?.status ?? 'NO_MATCH',
        candidates: match?.candidates ?? [],
        suggestedCandidateId: match?.suggestedCandidateId ?? null,
        reason: match?.reason ?? 'No matching result available.',
    };
}

export function buildAutofillReviewData(
    groups: DetectedFieldGroup[],
    classifications: FieldClassification[],
    matchingResult: MatchingEngineResult,
    pageTitle: string,
    pageUrl: string,
): AutofillReviewData {
    const classificationMap = new Map(
        classifications.map((item) => [item.fieldGroupId, item]),
    );

    const matchingMap = new Map(
        matchingResult.results.map((item) => [item.fieldGroupId, item]),
    );

    return {
        pageTitle,
        pageUrl,

        summary: {
            ...matchingResult.summary,
        },

        items: groups.map((group) =>
            createReviewItem(
                group,
                classificationMap.get(group.id),
                matchingMap.get(group.id),
            ),
        ),
    };
}
