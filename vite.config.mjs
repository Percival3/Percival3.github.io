import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { animationChart } from "./scripts/animation-chart.mjs";
import { markdownContent } from "./scripts/markdown.mjs";

// These two covers already have public URLs that may have been bookmarked.
const publishedImages = {
  "content/works/gaze/cover.webp": "art/manga.webp",
  "content/works/portrait/cover.png": "art/portrait-front.png",
};

export default defineConfig({
  resolve: {
    alias: Object.entries(publishedImages).map(([source, url]) => ({ find: "/" + url, replacement: "/" + source })),
  },
  build: {
    outDir: "dist/client",
    rollupOptions: {
      output: {
        assetFileNames: asset => publishedImages[asset.originalFileNames[0]] ?? "assets/[name]-[hash][extname]",
      },
    },
  },
  optimizeDeps: {
    include: ["react", "react-dom/client"],
  },
  server: {
    host: "0.0.0.0",
    allowedHosts: ["terminal.local"],
    warmup: {
      clientFiles: ["./src/main.jsx"],
    },
  },
  plugins: [react(), markdownContent(), animationChart()],
});
