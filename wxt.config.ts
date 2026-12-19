
import { defineConfig } from 'wxt';
import angular from '@analogjs/vite-plugin-angular';

export default defineConfig({
    vite: () => ({
        plugins: [
            angular({
                disableTypeChecking: false,
            }),
        ],
    }),
});
