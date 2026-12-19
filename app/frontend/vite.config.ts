import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  root: "frontend",
  plugins: [react()],
  optimizeDeps: {
    entries: ["index.html"],
  },
  server: { proxy: { "/api": "http://localhost:3000" } },
});