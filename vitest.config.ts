import { defineConfig } from 'vitest/config';

export default defineConfig({
    oxc: {
        decorator: {
            legacy: true,
        },
    },
    test: {
        environment: 'jsdom',
        include: ['src/**/*.test.ts'],
    },
});