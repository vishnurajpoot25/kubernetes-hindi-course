import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// npm run dev: /api calls local backend (localhost:3000) pe jayengi
export default defineConfig({
  plugins: [react()],
  server: { proxy: { "/api": "http://localhost:3000" } },
});
