import type {
    DetectedField,
    DetectedFieldGroup,
    DetectedFieldGroupType,
} from './field-detection.types';

function getGroupType(
    field: DetectedField,
): DetectedFieldGroupType {
    if (field.type === 'radio') {
        return 'radio';
    }

    if (field.type === 'checkbox') {
        return 'checkbox';
    }

    return 'single';
}

function canGroup(field: DetectedField): boolean {
    return (
        (field.type === 'radio' || field.type === 'checkbox') &&
        field.name.trim().length > 0
    );
}

function getGroupScope(field: DetectedField): Node {
    return field.element.form || field.element.getRootNode();
}

export function groupDetectedFields(
    fields: DetectedField[],
): DetectedFieldGroup[] {
    const groups: DetectedFieldGroup[] = [];

    const groupedFields = new Map<
        Node,
        Map<string, DetectedFieldGroup>
    >();

    for (const field of fields) {
        const type = getGroupType(field);

        if (!canGroup(field)) {
            groups.push({
                id: `field-group-${groups.length + 1}`,
                type,
                name: field.name,
                sectionHeading: field.sectionHeading,
                fields: [field],
            });

            continue;
        }

        const scope = getGroupScope(field);

        let scopeGroups = groupedFields.get(scope);

        if (!scopeGroups) {
            scopeGroups = new Map();
            groupedFields.set(scope, scopeGroups);
        }

        const key = `${type}:${field.name}`;

        let group = scopeGroups.get(key);

        if (!group) {
            group = {
                id: `field-group-${groups.length + 1}`,
                type,
                name: field.name,
                sectionHeading: field.sectionHeading,
                fields: [],
            };

            scopeGroups.set(key, group);
            groups.push(group);
        }

        group.fields.push(field);
    }

    return groups;
}