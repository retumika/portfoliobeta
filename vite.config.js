import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
    build: {
        rollupOptions: {
            input: {
                main: resolve(__dirname, 'index.html'),
                admin: resolve(__dirname, 'admin.html'),
                syshack: resolve(__dirname, 'syshack2026.html'),
                pastworks: resolve(__dirname, 'pastworks.html'),
                current: resolve(__dirname, 'current.html'),
            },
        },
    },
});