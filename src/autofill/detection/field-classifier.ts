
import type { DetectedField } from './field.types';
import type { FieldSemanticType } from './field-semantic.types';

interface ClassificationRule {
    semanticType: FieldSemanticType;
    patterns: RegExp[];
}

const EXCLUDED_FIELD_PATTERNS: Partial<
    Record<FieldSemanticType, RegExp[]>
> = {
    EMAIL: [
        /\bnotifications?\b/,
        /\bpreferences?\b/,
        /\bsubscription\b/,
        /\bmarketing\b/,
        /\bconsent\b/,
    ],
};

const HTML_TYPE_MAP: Partial<
    Record<DetectedField['type'], FieldSemanticType>
> = {
    EMAIL: 'EMAIL',
    PHONE: 'PHONE',
};

const AUTOCOMPLETE_MAP: Partial<
    Record<string, FieldSemanticType>
> = {
    email: 'EMAIL',
    tel: 'PHONE',
    name: 'FULL_NAME',
    'given-name': 'FIRST_NAME',
    'family-name': 'LAST_NAME',
    'street-address': 'ADDRESS',
    'postal-code': 'LOCATION',
    country: 'LOCATION',
    'country-name': 'LOCATION',
};

const CLASSIFICATION_RULES: ClassificationRule[] = [
    {
        semanticType: 'LINKEDIN_URL',
        patterns: [/\blinkedin\b/],
    },
    {
        semanticType: 'GITHUB_URL',
        patterns: [/\bgithub\b/],
    },
    {
        semanticType: 'PORTFOLIO_URL',
        patterns: [
            /\bportfolio\b/,
            /\bpersonal website\b/,
            /\bpersonal site\b/,
        ],
    },
    {
        semanticType: 'RESUME_UPLOAD',
        patterns: [/\bresume\b/, /\bcv upload\b/],
    },
    {
        semanticType: 'COVER_LETTER',
        patterns: [/\bcover letter\b/],
    },
    {
        semanticType: 'EMAIL',
        patterns: [/\bemail\b/, /\be mail\b/],
    },
    {
        semanticType: 'PHONE',
        patterns: [/\bphone\b/, /\bmobile\b/, /\btelephone\b/],
    },
    {
        semanticType: 'FIRST_NAME',
        patterns: [/\bfirst name\b/, /\bgiven name\b/],
    },
    {
        semanticType: 'LAST_NAME',
        patterns: [/\blast name\b/, /\bfamily name\b/, /\bsurname\b/],
    },
    {
        semanticType: 'FULL_NAME',
        patterns: [/\bfull name\b/, /^name$/],
    },
    {
        semanticType: 'CURRENT_COMPANY',
        patterns: [/\bcurrent company\b/, /\bcompany name\b/],
    },
    {
        semanticType: 'CURRENT_JOB_TITLE',
        patterns: [/\bjob title\b/, /\bcurrent position\b/],
    },
    {
        semanticType: 'YEARS_OF_EXPERIENCE',
        patterns: [
            /\byears of experience\b/,
            /\bexperience years\b/,
        ],
    },
    {
        semanticType: 'SALARY_EXPECTATION',
        patterns: [
            /\bsalary\b/,
            /\bexpected compensation\b/,
            /\bctc\b/,
        ],
    },
    {
        semanticType: 'NOTICE_PERIOD',
        patterns: [
            /\bnotice period\b/,
            /\bavailability to join\b/,
        ],
    },
    {
        semanticType: 'LOCATION',
        patterns: [/\bcity\b/, /\blocation\b/, /\bcountry\b/],
    },
    {
        semanticType: 'ADDRESS',
        patterns: [/\baddress\b/, /\bstreet\b/],
    },
];

function normalizeMetadata(value: string): string {
    return value
        .replace(/([a-z])([A-Z])/g, '$1 $2')
        .replace(/[_-]+/g, ' ')
        .replace(/([a-zA-Z])(\d)/g, '$1 $2')
        .replace(/(\d)([a-zA-Z])/g, '$1 $2')
        .replace(/\s+/g, ' ')
        .trim()
        .toLowerCase();
}

function classifyFromText(metadata: string): FieldSemanticType {
    for (const rule of CLASSIFICATION_RULES) {
        if (rule.patterns.some((pattern) => pattern.test(metadata))) {
            return rule.semanticType;
        }
    }

    return 'UNKNOWN';
}

export function classifyField(
    field: DetectedField,
): FieldSemanticType {
    const metadata = [
        field.name,
        field.id,
        field.label,
        field.placeholder,
        field.element.getAttribute('aria-label') ?? '',
    ]
        .map(normalizeMetadata)
        .join(' ');

    // 1. Reject misleading field context.
    const isExcluded = EXCLUDED_FIELD_PATTERNS.EMAIL?.some(
        (pattern) => pattern.test(metadata),
    );

    if (
        isExcluded &&
        CLASSIFICATION_RULES
            .find((rule) => rule.semanticType === 'EMAIL')
            ?.patterns.some((pattern) => pattern.test(metadata))
    ) {
        return 'UNKNOWN';
    }

    // 2. Classify using textual metadata.
    const textType = classifyFromText(metadata);

    // 3. Classify using the HTML input type.
    const htmlType = HTML_TYPE_MAP[field.type];

    // 4. Classify using the autocomplete attribute.
    const autocompleteValue = field.element
        .getAttribute('autocomplete')
        ?.trim()
        .toLowerCase();

    const autocompleteTokens = autocompleteValue?.split(/\s+/) ?? [];

    const autocompleteType = autocompleteTokens
        .map((token) => AUTOCOMPLETE_MAP[token])
        .find(
            (type): type is FieldSemanticType =>
                type !== undefined,
        );

    // 5. Check explicit HTML signals for conflicts.
    const explicitTypes = [htmlType, autocompleteType].filter(
        (type): type is FieldSemanticType => type !== undefined,
    );

    if (new Set(explicitTypes).size > 1) {
        return 'UNKNOWN';
    }

    const explicitType = explicitTypes[0];

    // 6. Reject conflicting HTML and textual signals.
    if (
        explicitType &&
        textType !== 'UNKNOWN' &&
        textType !== explicitType
    ) {
        return 'UNKNOWN';
    }

    // 7. Prefer explicit HTML information.
    if (explicitType) {
        return explicitType;
    }

    return textType;
}
