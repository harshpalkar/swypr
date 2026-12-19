import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const api = "http://localhost:4000";

export default defineConfig({
  plugins: [react()],
  server: { proxy: { "/movies": api, "/likes": api } },
});
