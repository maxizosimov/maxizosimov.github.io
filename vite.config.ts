import { defineConfig } from "vite";

// In dev, /Newsletter/* is proxied to the live paper so the "today" panel shows real headlines.
export default defineConfig({
  server: {
    proxy: {
      "/Newsletter": { target: "https://maxizosimov.github.io", changeOrigin: true },
    },
  },
});
