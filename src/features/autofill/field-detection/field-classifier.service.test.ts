import { beforeEach, describe, expect, it } from 'vitest';

import { detectFormFields } from './field-detector.service';
import { groupDetectedFields } from './field-grouping.service';
import { classifyFieldGroups } from './field-classifier.service';

describe('classifyFieldGroups', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
    });

    it('classifies email fields', () => {
        document.body.innerHTML = `
            <input type="email" name="email">
        `;

        const groups = groupDetectedFields(detectFormFields());
        const results = classifyFieldGroups(groups);

        expect(results[0]!.semanticType).toBe('EMAIL');
        expect(results[0]!.confidence).toBe(0.9);
    });

    it('classifies first name fields', () => {
        document.body.innerHTML = `
            <label for="first">First Name</label>
            <input id="first" name="firstName">
        `;

        const results = classifyFieldGroups(
            groupDetectedFields(detectFormFields()),
        );

        expect(results[0]!.semanticType).toBe('FIRST_NAME');
    });

    it('classifies LinkedIn fields', () => {
        document.body.innerHTML = `
            <label for="linkedin">LinkedIn Profile URL</label>
            <input id="linkedin" name="linkedinUrl">
        `;

        const results = classifyFieldGroups(
            groupDetectedFields(detectFormFields()),
        );

        expect(results[0]!.semanticType).toBe('LINKEDIN');
    });

    it('classifies years of experience fields', () => {
        document.body.innerHTML = `
            <label for="experience">Years of Experience</label>
            <input id="experience" name="experience">
        `;

        const results = classifyFieldGroups(
            groupDetectedFields(detectFormFields()),
        );

        expect(results[0]!.semanticType).toBe('YEARS_OF_EXPERIENCE');
    });

    it('uses section headings to classify radio groups', () => {
        document.body.innerHTML = `
            <fieldset>
                <legend>Employment Status</legend>
                <label>
                    <input type="radio" name="status" value="employed">
                    Employed
                </label>
                <label>
                    <input type="radio" name="status" value="unemployed">
                    Unemployed
                </label>
            </fieldset>
        `;

        const results = classifyFieldGroups(
            groupDetectedFields(detectFormFields()),
        );

        expect(results).toHaveLength(1);
        expect(results[0]!.semanticType).toBe('EMPLOYMENT_STATUS');
    });

    it('returns UNKNOWN for unrecognized fields', () => {
        document.body.innerHTML = `
            <input type="text" name="customQuestion">
        `;

        const results = classifyFieldGroups(
            groupDetectedFields(detectFormFields()),
        );

        expect(results[0]!.semanticType).toBe('UNKNOWN');
        expect(results[0]!.confidence).toBe(0);
    });

    it('classifies telephone fields from their HTML input type', () => {
        document.body.innerHTML = `
            <input type="tel" name="contact">
        `;

        const results = classifyFieldGroups(
            groupDetectedFields(detectFormFields()),
        );

        expect(results[0]!.semanticType).toBe('PHONE');
        expect(results[0]!.confidence).toBe(1);
    });
    it('does not classify ordinary fields using only their section heading', () => {
        document.body.innerHTML = `
        <section>
            <h2>Address Information</h2>
            <input type="text" name="customField">
        </section>
    `;

        const results = classifyFieldGroups(
            groupDetectedFields(detectFormFields()),
        );

        expect(results[0]!.semanticType).toBe('UNKNOWN');
    });

    it('still uses section headings to classify choice groups', () => {
        document.body.innerHTML = `
        <fieldset>
            <legend>Work Authorization</legend>

            <label>
                <input type="radio" name="authorization" value="yes">
                Yes
            </label>

            <label>
                <input type="radio" name="authorization" value="no">
                No
            </label>
        </fieldset>
    `;

        const results = classifyFieldGroups(
            groupDetectedFields(detectFormFields()),
        );

        expect(results).toHaveLength(1);
        expect(results[0]!.semanticType).toBe('WORK_AUTHORIZATION');
    });

    it.each([
        ['Why do you want to join this company?', 'WHY_THIS_COMPANY'],
        ['Why are you interested in this role?', 'WHY_THIS_ROLE'],
        ['Current CTC', 'CURRENT_CTC'],
        ['Expected Salary', 'SALARY'],
        ['What is your notice period?', 'NOTICE_PERIOD'],
        ['When can you start?', 'AVAILABILITY'],
        ['What are your strengths?', 'STRENGTHS'],
        ['What are your weaknesses?', 'WEAKNESSES'],
        ['Are you willing to relocate?', 'RELOCATION'],
    ] as const)(
        'classifies "%s" correctly',
        (question, expectedType) => {
            document.body.innerHTML = `
                <label for="question">${question}</label>
                <input id="question" name="applicationQuestion">
            `;

            const results = classifyFieldGroups(
                groupDetectedFields(detectFormFields()),
            );

            expect(results).toHaveLength(1);
            expect(results[0]!.semanticType).toBe(expectedType);
        },
    );

    it('classifies current salary as CURRENT_CTC, not SALARY', () => {
        document.body.innerHTML = `
            <label for="salary">Current Salary</label>
            <input id="salary" name="salary">
        `;

        const results = classifyFieldGroups(
            groupDetectedFields(detectFormFields()),
        );

        expect(results[0]!.semanticType).toBe('CURRENT_CTC');
    });

    it('classifies expected salary as SALARY, not CURRENT_CTC', () => {
        document.body.innerHTML = `
            <label for="salary">Expected Salary</label>
            <input id="salary" name="salary">
        `;

        const results = classifyFieldGroups(
            groupDetectedFields(detectFormFields()),
        );

        expect(results[0]!.semanticType).toBe('SALARY');
    });

});