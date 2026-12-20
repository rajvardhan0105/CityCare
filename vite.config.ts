import path from "path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: process.env.VITE_BASE_PATH || "/",
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          "vendor-react": ["react", "react-dom", "react-router-dom"],
          "vendor-firebase-core": [
            "firebase/app",
            "firebase/auth",
            "firebase/storage",
            "firebase/functions",
            "firebase/app-check",
          ],
          "vendor-firebase-db": ["firebase/firestore"],
          "vendor-maps": ["leaflet", "react-leaflet"],
          "vendor-charts": ["recharts"],
          "vendor-table": ["@tanstack/react-table"],
          "vendor-forms": ["react-hook-form", "@hookform/resolvers", "zod", "lucide-react", "sonner"],
        },
      },
    },
  },
});
