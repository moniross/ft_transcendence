import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

export default defineConfig({
	plugins: [react(), tailwindcss()],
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
});
