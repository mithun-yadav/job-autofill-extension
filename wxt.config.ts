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
        permissions: ['storage'],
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