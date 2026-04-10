import tseslint from 'typescript-eslint';
import globals from 'globals';
import js from '@eslint/js';

export default tseslint.config(
	{
		ignores: [
			'node_modules/',
			'dist/',
			'build/',
			'coverage/',
			'*.min.js',
			'**/*.md',
			'.kilo/'
		]
	},
	js.configs.recommended,
	{
		files: ['**/*.{js,jsx,mjs,cjs}'],
		languageOptions: {
			ecmaVersion: 'latest',
			sourceType: 'module',
			globals: {
				...globals.browser,
				...globals.node
			}
		},
		rules: {
			...js.configs.recommended.rules,
			'no-unused-vars': ['error', { argsIgnorePattern: '^_|argsToSkip' }],
			'no-console': ['off'],
			'prefer-const': 'error',
			'no-var': 'error',
			eqeqeq: ['error', 'always'],
			curly: ['off'],
			'brace-style': ['error', '1tbs'],
			'comma-dangle': ['error', 'never'],
			quotes: ['error', 'single'],
			semi: ['error', 'always'],
			'semi-style': ['error', 'last'],
			indent: ['off'],
			'linebreak-style': ['error', 'unix'],
			'array-bracket-spacing': ['error', 'never'],
			'object-curly-spacing': ['error', 'always'],
			'key-spacing': ['off'],
			'padded-blocks': ['error', { blocks: 'never', switches: 'never' }],
			'no-multiple-empty-lines': ['error', { max: 1, maxEOF: 1 }],
			'no-trailing-spaces': ['off'],
			'newline-per-chained-call': ['off']
		}
	}
);
