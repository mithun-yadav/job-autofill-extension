
export function resolveFieldLabel(
    element: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement,
): string {
    // 1. Explicitly associated HTML labels.
    const associatedLabels = Array.from(element.labels ?? [])
        .map((label) => label.textContent?.trim() ?? '')
        .filter(Boolean);

    if (associatedLabels.length > 0) {
        return associatedLabels.join(' ');
    }

    // 2. ARIA accessible labels.
    const ariaLabel = element.getAttribute('aria-label')?.trim();

    if (ariaLabel) {
        return ariaLabel;
    }

    // 3. Labels referenced by aria-labelledby.
    const labelledBy = element.getAttribute('aria-labelledby');

    if (labelledBy) {
        const text = labelledBy
            .split(/\s+/)
            .map((id) => document.getElementById(id)?.textContent?.trim() ?? '')
            .filter(Boolean)
            .join(' ');

        if (text) {
            return text;
        }
    }

    // 4. Placeholder fallback.
    const placeholder = element.getAttribute('placeholder')?.trim();

    if (placeholder) {
        return placeholder;
    }

    return '';
}
