import type { DetectedFieldGroup } from './field-detection.types';

import type {
    FieldClassification,
    SemanticFieldType,
} from './field-classifier.types';

interface ClassificationRule {
    type: SemanticFieldType;
    patterns: RegExp[];
}

const RULES: ClassificationRule[] = [
    {
        type: 'EMAIL',
        patterns: [
            /\bemail\b/i,
            /\be-mail\b/i,
        ],
    },
    {
        type: 'PHONE',
        patterns: [
            /\bphone\b/i,
            /\bmobile\b/i,
            /\btelephone\b/i,
        ],
    },
    {
        type: 'FIRST_NAME',
        patterns: [
            /\bfirst[\s_-]*name\b/i,
            /\bgiven[\s_-]*name\b/i,
        ],
    },
    {
        type: 'LAST_NAME',
        patterns: [
            /\blast[\s_-]*name\b/i,
            /\bfamily[\s_-]*name\b/i,
            /\bsurname\b/i,
        ],
    },
    {
        type: 'FULL_NAME',
        patterns: [
            /\bfull[\s_-]*name\b/i,
            /\byour[\s_-]*name\b/i,
        ],
    },
    {
        type: 'LINKEDIN',
        patterns: [
            /\blinkedin\b/i,
        ],
    },
    {
        type: 'GITHUB',
        patterns: [
            /\bgithub\b/i,
        ],
    },
    {
        type: 'PORTFOLIO',
        patterns: [
            /\bportfolio\b/i,
            /\bpersonal[\s_-]*website\b/i,
        ],
    },

    {
        type: 'WHY_THIS_COMPANY',
        patterns: [
            /\bwhy[\s_-]+(this|our)[\s_-]+company\b/i,
            /\bwhy[\s_-]+do[\s_-]+you[\s_-]+want[\s_-]+to[\s_-]+join\b/i,
            /\bwhy[\s_-]+work[\s_-]+here\b/i,
        ],
    },
    {
        type: 'WHY_THIS_ROLE',
        patterns: [
            /\bwhy[\s_-]+this[\s_-]+(role|position)\b/i,
            /\bwhy[\s_-]+are[\s_-]+you[\s_-]+interested[\s_-]+in[\s_-]+this[\s_-]+role\b/i,
            /\bwhy[\s_-]+did[\s_-]+you[\s_-]+apply\b/i,
        ],
    },

    {
        type: 'CURRENT_COMPANY',
        patterns: [
            /\bcurrent[\s_-]*(company|employer)\b/i,
            /\bcompany[\s_-]*name\b/i,
        ],
    },
    {
        type: 'JOB_TITLE',
        patterns: [
            /\bjob[\s_-]*title\b/i,
            /\bcurrent[\s_-]*role\b/i,
            /\bdesired[\s_-]*role\b/i,
            /\bposition[\s_-]*title\b/i,
        ],
    },
    {
        type: 'YEARS_OF_EXPERIENCE',
        patterns: [
            /\byears?[\s_-]*of[\s_-]*experience\b/i,
            /\btotal[\s_-]*experience\b/i,
            /\bwork[\s_-]*experience[\s_-]*years?\b/i,
        ],
    },
    {
        type: 'EDUCATION',
        patterns: [
            /\beducation\b/i,
            /\bdegree\b/i,
            /\bqualification\b/i,
        ],
    },
    {
        type: 'SKILLS',
        patterns: [
            /\btechnical[\s_-]*skills\b/i,
            /\bskills\b/i,
            /\btechnologies\b/i,
        ],
    },
    {
        type: 'EMPLOYMENT_STATUS',
        patterns: [
            /\bemployment[\s_-]*status\b/i,
            /\bcurrently[\s_-]*employed\b/i,
        ],
    },
    {
        type: 'WORK_AUTHORIZATION',
        patterns: [
            /\bwork[\s_-]*authorization\b/i,
            /\blegally[\s_-]*authorized\b/i,
            /\bsponsorship\b/i,
        ],
    },

    {
        type: 'CURRENT_CTC',
        patterns: [
            /\bcurrent[\s_-]*ctc\b/i,
            /\bcurrent[\s_-]*salary\b/i,
            /\bcurrent[\s_-]*compensation\b/i,
            /\bexisting[\s_-]*ctc\b/i,
        ],
    },

    {
        type: 'SALARY',
        patterns: [
            /\bsalary\b/i,
            /\bcompensation\b/i,
            /\bexpected[\s_-]*ctc\b/i,
            /\bpay[\s_-]*expectation\b/i,
        ],
    },

    {
        type: 'AVAILABILITY',
        patterns: [
            /\bavailability\b/i,
            /\bavailable[\s_-]+to[\s_-]+join\b/i,
            /\bearliest[\s_-]+joining[\s_-]+date\b/i,
            /\bstart[\s_-]+date\b/i,
            /\bwhen[\s_-]+can[\s_-]+you[\s_-]+start\b/i,
        ],
    },
    {
        type: 'NOTICE_PERIOD',
        patterns: [
            /\bnotice[\s_-]*period\b/i,
            /\bserving[\s_-]+notice\b/i,
            /\bjoining[\s_-]+period\b/i,
        ],
    },


    {
        type: 'STRENGTHS',
        patterns: [
            /\bstrengths?\b/i,
            /\bkey[\s_-]+strengths?\b/i,
            /\bgreatest[\s_-]+strength\b/i,
        ],
    },
    {
        type: 'WEAKNESSES',
        patterns: [
            /\bweakness(?:es)?\b/i,
            /\bareas[\s_-]+of[\s_-]+improvement\b/i,
            /\bgreatest[\s_-]+weakness\b/i,
        ],
    },
    {
        type: 'RELOCATION',
        patterns: [
            /\brelocation\b/i,
            /\bwilling[\s_-]+to[\s_-]+relocate\b/i,
            /\bopen[\s_-]+to[\s_-]+relocate\b/i,
        ],
    },


    {
        type: 'LOCATION',
        patterns: [
            /\blocation\b/i,
            /\bcity\b/i,
            /\bcountry\b/i,
        ],
    },
    {
        type: 'ADDRESS',
        patterns: [
            /\baddress\b/i,
        ],
    },
];

function normalize(value: string): string {
    return value.replace(/([a-z])([A-Z])/g, '$1 $2')
        .replace(/[_-]+/g, ' ')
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
                field.autocomplete,
                field.name,
                field.elementId,
            ]),
        ]
            .filter(Boolean)
            .join(' '),
    );
}

export function classifyFieldGroup(
    group: DetectedFieldGroup,
): FieldClassification {
    const text = getFieldText(group);

    for (const rule of RULES) {
        const matchedPatterns = rule.patterns.filter((pattern) =>
            pattern.test(text),
        );

        if (matchedPatterns.length > 0) {
            return {
                fieldGroupId: group.id,
                semanticType: rule.type,
                confidence: 0.9,
                evidence: matchedPatterns.map(
                    (pattern) => `Matched pattern: ${pattern.source}`,
                ),
            };
        }
    }

    const inputTypes = group.fields.map((field) => field.type);

    if (inputTypes.includes('email')) {
        return {
            fieldGroupId: group.id,
            semanticType: 'EMAIL',
            confidence: 1,
            evidence: ['HTML input type is email'],
        };
    }

    if (inputTypes.includes('tel')) {
        return {
            fieldGroupId: group.id,
            semanticType: 'PHONE',
            confidence: 1,
            evidence: ['HTML input type is tel'],
        };
    }

    return {
        fieldGroupId: group.id,
        semanticType: 'UNKNOWN',
        confidence: 0,
        evidence: [],
    };
}

export function classifyFieldGroups(
    groups: DetectedFieldGroup[],
): FieldClassification[] {
    return groups.map(classifyFieldGroup);
}