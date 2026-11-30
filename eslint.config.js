import eslint from '@eslint/js'
import stylistic from '@stylistic/eslint-plugin'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'

export default defineConfig(
    globalIgnores(['dist', 'coverage']),
    eslint.configs.recommended,
    {
        files: ['src/**/*.js'],
        languageOptions: {
            globals: globals.browser,
        },
    },
    {
        files: ['public/sw.js'],
        languageOptions: {
            sourceType: 'script',
            globals: globals.serviceworker,
        },
    },
    {
        files: ['*.config.js'],
        languageOptions: {
            globals: globals.node,
        },
    },
    stylistic.configs.customize({
        indent: 4,
        quotes: 'single',
        semi: false,
        commaDangle: 'always-multiline',
        braceStyle: '1tbs',
        arrowParens: true,
    }),
    {
        rules: {
            'func-style': ['error', 'expression'],
            'prefer-arrow-callback': 'error',
        },
    },
)
