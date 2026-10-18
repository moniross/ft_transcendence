import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";
import prettier from "eslint-config-prettier";
import { defineConfig, globalIgnores } from "eslint/config";

const airbnbRules = {
	eqeqeq: ["error", "always"], // Requires strict equality
	curly: ["error", "all"], // Requires braces for control-flow statements
	"no-var": "error", // Disallows var
	"prefer-const": "error", // Requires const when a variable is never reassigned.
	"prefer-template": "error", // Prefers template literals instead of string concatenation.
	"object-shorthand": "error", // name: name, => name
};

export default defineConfig([
	globalIgnores(["**/node_modules/**", "**/dist/**", "**/build/**", "**/coverage/**"]),

	{
		files: ["**/*.{js,mjs,cjs}"],
		extends: [js.configs.recommended],
		languageOptions: {
			globals: globals.node,
		},
		rules: airbnbRules,
	},

	{
		files: ["frontend/**/*.{ts,tsx}", "backend/**/*.{ts,tsx}"],
		extends: [js.configs.recommended, tseslint.configs.recommended],
		rules: airbnbRules,
	},

	{
		files: ["frontend/src/**/*.{ts,tsx}"],
		extends: [reactHooks.configs.flat.recommended, reactRefresh.configs.vite],
		languageOptions: {
			globals: globals.browser,
		},
	},

	{
		files: ["frontend/vite.config.ts", "backend/**/*.{ts,tsx}"],
		languageOptions: {
			globals: globals.node,
		},
	},

	prettier,
]);
