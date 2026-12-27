
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
    fillTextField,
} from './autofill-execution.service';

describe('autofill-execution.service', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
    });

    it('fills a text input and dispatches input and change events', () => {
        const input = document.createElement('input');
        input.type = 'text';
        document.body.appendChild(input);

        const inputListener = vi.fn();
        const changeListener = vi.fn();

        input.addEventListener('input', inputListener);
        input.addEventListener('change', changeListener);

        const result = fillTextField(input, 'Mithun');

        expect(result.status).toBe('FILLED');
        expect(input.value).toBe('Mithun');
        expect(inputListener).toHaveBeenCalledOnce();
        expect(changeListener).toHaveBeenCalledOnce();
    });

    it('fills a textarea', () => {
        const textarea = document.createElement('textarea');
        document.body.appendChild(textarea);

        const result = fillTextField(textarea, 'My cover letter');

        expect(result.status).toBe('FILLED');
        expect(textarea.value).toBe('My cover letter');
    });

    it('skips disconnected fields', () => {
        const input = document.createElement('input');
        input.type = 'text';

        const result = fillTextField(input, 'Mithun');

        expect(result.status).toBe('SKIPPED');
        expect(result.reason).toBe(
            'Field is no longer connected to the page',
        );
    });

    it('skips disabled fields', () => {
        const input = document.createElement('input');
        input.type = 'text';
        input.disabled = true;
        document.body.appendChild(input);

        const result = fillTextField(input, 'Mithun');

        expect(result.status).toBe('SKIPPED');
        expect(input.value).toBe('');
    });

    it('skips read-only fields', () => {
        const input = document.createElement('input');
        input.type = 'text';
        input.readOnly = true;
        document.body.appendChild(input);

        const result = fillTextField(input, 'Mithun');

        expect(result.status).toBe('SKIPPED');
        expect(input.value).toBe('');
    });

    it('skips unsupported input types', () => {
        const input = document.createElement('input');
        input.type = 'checkbox';
        document.body.appendChild(input);

        const result = fillTextField(input, 'true');

        expect(result.status).toBe('SKIPPED');
        expect(input.checked).toBe(false);
    });

    it('skips select elements', () => {
        const select = document.createElement('select');
        document.body.appendChild(select);

        const result = fillTextField(select, 'option-1');

        expect(result.status).toBe('SKIPPED');
    });
});
