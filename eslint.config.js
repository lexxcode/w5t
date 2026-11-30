import eslint from '@eslint/js'
import stylistic from '@stylistic/eslint-plugin'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig(
    globalIgnores(['dist', 'coverage']),
    eslint.configs.recommended,
    stylistic.configs.customize({
        indent: 4,
        quotes: 'single',
        semi: false,
        commaDangle: 'always-multiline',
        braceStyle: '1tbs',
    }),
    {
        rules: {
            'func-style': ['error', 'expression'],
            'prefer-arrow-callback': 'error',
        },
    },
)
