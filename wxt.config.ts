import { defineConfig } from 'wxt';
import angular from '@analogjs/vite-plugin-angular';

function createAngularPlugins() {
    return angular({
        tsconfig: './tsconfig.app.json',
        compilation: 'ngtsc',
    });
}

export default defineConfig({
    manifest: {
        name: 'Job Autofill Assistant',
        description: 'Manage your job application profile, documents and reusable answers.',
        permissions: ['storage'],
        options_ui: {
            open_in_tab: true,
        },
    },
    hooks: {
        'vite:build:extendConfig': (entrypoints, viteConfig) => {
            if (
                entrypoints.some(
                    (entry) => entry.type === 'popup' || entry.type === 'options',
                )
            ) {
                viteConfig.plugins ??= [];
                viteConfig.plugins.unshift(...createAngularPlugins());
            }
        },
        'vite:devServer:extendConfig': (viteConfig) => {
            viteConfig.plugins ??= [];
            viteConfig.plugins.unshift(...createAngularPlugins());
        },
    },
});