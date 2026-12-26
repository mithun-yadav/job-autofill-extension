import { beforeEach, describe, expect, it } from 'vitest';

import { detectFormFields } from './field-detector.service';

describe('detectFormFields', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
    });

    it('detects text, email, telephone and textarea fields', () => {
        document.body.innerHTML = `
            <form>
                <label for="name">Full Name</label>
                <input id="name" name="fullName" type="text">

                <label for="email">Email Address</label>
                <input id="email" name="email" type="email">

                <label for="phone">Phone</label>
                <input id="phone" name="phone" type="tel">

                <label for="cover">Cover Letter</label>
                <textarea id="cover" name="coverLetter"></textarea>
            </form>
        `;

        const fields = detectFormFields();

        expect(fields).toHaveLength(4);
        expect(fields.map((field) => field.type)).toEqual([
            'text',
            'email',
            'tel',
            'textarea',
        ]);

        expect(fields[0]!.label).toBe('Full Name');
        expect(fields[1]!.label).toBe('Email Address');
    });

    it('detects select elements', () => {
        document.body.innerHTML = `
            <label for="country">Country</label>
            <select id="country" name="country">
                <option value="india">India</option>
            </select>
        `;

        const fields = detectFormFields();

        expect(fields).toHaveLength(1);
        expect(fields[0]!.type).toBe('select');
        expect(fields[0]!.label).toBe('Country');
    });

    it('detects required fields', () => {
        document.body.innerHTML = `
            <input type="text" name="name" required>
            <input type="email" name="email" aria-required="true">
        `;

        const fields = detectFormFields();

        expect(fields).toHaveLength(2);
        expect(fields.every((field) => field.required)).toBe(true);
    });

    it('excludes hidden, disabled and unsupported input types', () => {
        document.body.innerHTML = `
            <input type="hidden" name="token">
            <input type="file" name="resume">
            <input type="submit" value="Submit">
            <input type="text" name="disabled" disabled>
            <input type="text" name="visible">
        `;

        const fields = detectFormFields();

        expect(fields).toHaveLength(1);
        expect(fields[0]!.name).toBe('visible');
    });

    it('excludes fields inside hidden containers', () => {
        document.body.innerHTML = `
            <div hidden>
                <input type="text" name="hiddenField">
            </div>

            <div style="display: none">
                <input type="text" name="hiddenByStyle">
            </div>

            <input type="text" name="visibleField">
        `;

        const fields = detectFormFields();

        expect(fields).toHaveLength(1);
        expect(fields[0]!.name).toBe('visibleField');
    });

    it('detects ARIA labels', () => {
        document.body.innerHTML = `
            <input
                type="text"
                name="firstName"
                aria-label="First Name"
            >
        `;

        const fields = detectFormFields();

        expect(fields[0]!.label).toBe('First Name');
        expect(fields[0]!.ariaLabel).toBe('First Name');
    });

    it('detects placeholder and autocomplete attributes', () => {
        document.body.innerHTML = `
            <input
                type="email"
                name="email"
                placeholder="Enter your email"
                autocomplete="email"
            >
        `;

        const fields = detectFormFields();

        expect(fields[0]!.placeholder).toBe('Enter your email');
        expect(fields[0]!.autocomplete).toBe('email');
    });

    it('supports scanning a specific container', () => {
        document.body.innerHTML = `
            <input name="outside" type="text">

            <section id="application-form">
                <input name="inside" type="text">
            </section>
        `;

        const container = document.querySelector('#application-form')!;

        const fields = detectFormFields(container);

        expect(fields).toHaveLength(1);
        expect(fields[0]!.name).toBe('inside');
    });

    it('returns unique IDs for detected fields', () => {
        document.body.innerHTML = `
            <input name="first" type="text">
            <input name="second" type="text">
        `;

        const fields = detectFormFields();

        expect(fields.map((field) => field.id)).toEqual([
            'detected-field-1',
            'detected-field-2',
        ]);
    });

    it('does not modify existing field values', () => {
        document.body.innerHTML = `
            <input
                type="text"
                name="name"
                value="Existing Value"
            >
        `;

        const input = document.querySelector('input')!;

        detectFormFields();

        expect(input.value).toBe('Existing Value');
    });
    it('detects labels inside common job portal field wrappers', () => {
        document.body.innerHTML = `
        <div class="field-wrapper">
            <div class="field-label">Current Company</div>
            <div class="field-input">
                <input type="text" name="company">
            </div>
        </div>
    `;

        const fields = detectFormFields();

        expect(fields).toHaveLength(1);
        expect(fields[0]!.label).toBe('Current Company');
    });

    it('detects fieldset section headings', () => {
        document.body.innerHTML = `
        <fieldset>
            <legend>Personal Information</legend>

            <label for="firstName">First Name</label>
            <input id="firstName" name="firstName" type="text">
        </fieldset>
    `;

        const fields = detectFormFields();

        expect(fields).toHaveLength(1);
        expect(fields[0]!.sectionHeading).toBe('Personal Information');
    });

    it('identifies radio buttons belonging to the same group', () => {
        document.body.innerHTML = `
        <fieldset>
            <legend>Employment Status</legend>

            <label>
                <input type="radio" name="employmentStatus" value="employed">
                Employed
            </label>

            <label>
                <input type="radio" name="employmentStatus" value="unemployed">
                Unemployed
            </label>
        </fieldset>
    `;

        const fields = detectFormFields();

        expect(fields).toHaveLength(2);
        expect(fields[0]!.groupName).toBe('employmentStatus');
        expect(fields[1]!.groupName).toBe('employmentStatus');
        expect(fields[0]!.sectionHeading).toBe('Employment Status');
    });

    it('identifies checkbox groups by their name', () => {
        document.body.innerHTML = `
        <fieldset>
            <legend>Technical Skills</legend>

            <label>
                <input type="checkbox" name="skills" value="react">
                React
            </label>

            <label>
                <input type="checkbox" name="skills" value="node">
                Node.js
            </label>
        </fieldset>
    `;

        const fields = detectFormFields();

        expect(fields).toHaveLength(2);
        expect(fields[0]!.groupName).toBe('skills');
        expect(fields[1]!.groupName).toBe('skills');
    });
});