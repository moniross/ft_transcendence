import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

export default defineConfig({
	plugins: [react(), tailwindcss()],
	optimizeDeps: {
		include: ["react-icons/fa", "react-icons/fc", "react-icons/lu"],
	},
	server: {
		watch: {
			ignored: ["**/*.md"],
		},
	},
	resolve: {
		alias: {
			"@": path.resolve("./src/"),
		},
	},
	test: {
		environment: "jsdom",
		globals: false,
		setupFiles: ["./src/test/setup.ts"],
		include: ["src/**/*.test.{ts,tsx}"],
	},
});
