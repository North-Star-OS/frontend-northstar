import { fileURLToPath, URL } from "node:url";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const apiTarget = env.VITE_API_PROXY_TARGET ;
  // || "http://localhost:5000";

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
    server: {
      port: 5173,
      strictPort: true,
      proxy: { "/api": { target: apiTarget, changeOrigin: true } },
    },
    build: {
      rollupOptions: {
        onwarn(warning, defaultHandler) {
          if (warning.code === "INVALID_ANNOTATION" && warning.id?.includes("/node_modules/zod/")) return;
          defaultHandler(warning);
        },
        output: {
          manualChunks(id) {
            if (id.includes("/node_modules/@mui/x-data-grid/"))
              return "mui-data-grid";
            if (id.includes("/node_modules/@mui/icons-material/"))
              return "mui-icons";
            if (id.includes("/node_modules/@mui/material/"))
              return "mui-material";
            if (id.includes("/node_modules/@emotion/")) return "emotion";
            if (/\/node_modules\/(react|react-dom|scheduler)\//.test(id))
              return "react-vendor";
            return undefined;
          },
        },
      },
    },
    test: {
      environment: "jsdom",
      setupFiles: "./src/test/setup.ts",
      include: ["src/**/*.test.{ts,tsx}"],
      globals: true,
      css: true,
      restoreMocks: true,
    },
  };
});
