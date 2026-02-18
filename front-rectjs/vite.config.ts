import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          // React en su propio chunk para cache estable entre deploys
          if (
            id.includes("node_modules/react/") ||
            id.includes("node_modules/react-dom/")
          )
            return "vendor-react";

          // router
          if (id.includes("node_modules/react-router")) return "vendor-router";

          // tanstack query
          if (id.includes("node_modules/@tanstack/")) return "vendor-query";

          // gráficos — solo AdminView los carga
          if (
            id.includes("node_modules/recharts") ||
            id.includes("node_modules/d3") ||
            id.includes("node_modules/d3-")
          )
            return "vendor-charts";

          // framer-motion
          if (id.includes("node_modules/framer-motion")) return "vendor-motion";

          // three.js es enorme, mejor aislarlo
          if (id.includes("node_modules/three")) return "vendor-three";

          // radix
          if (id.includes("node_modules/@radix-ui/")) return "vendor-radix";

          // react-hook-form + zod
          if (
            id.includes("node_modules/react-hook-form") ||
            id.includes("node_modules/@hookform/") ||
            id.includes("node_modules/zod")
          )
            return "vendor-forms";

          // iconos
          if (
            id.includes("node_modules/@phosphor-icons/") ||
            id.includes("node_modules/lucide-react") ||
            id.includes("node_modules/@heroicons/")
          )
            return "vendor-icons";
        },
      },
    },
  },
});
