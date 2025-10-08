import path from "path";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
    // Load .env file specific variables. Vercel injects its env vars directly into process.env for the build.
    const localEnv = loadEnv(mode, process.cwd(), "");

    return {
        plugins: [react()],
        resolve: {
            alias: {
                "@": path.resolve(__dirname, "./src"),
                buffer: "buffer",
            },
        },
        optimizeDeps: {
            exclude: [
                "@stablelib/chacha20poly1305",
                "@stablelib/hkdf",
                "@stablelib/random",
                "@stablelib/sha256",
                "@stablelib/x25519",
                "@stablelib/ed25519",
            ],
        },
        build: {
            target: "es2020",
            outDir: "dist",
            assetsDir: "assets",
            cssCodeSplit: true,
            minify: "terser",
            sourcemap: false,
            rollupOptions: {
                external: [
                    "@stablelib/chacha20poly1305",
                    "@stablelib/hkdf",
                    "@stablelib/random",
                    "@stablelib/sha256",
                    "@stablelib/x25519",
                    "@stablelib/ed25519",
                ],
                output: {
                    // Ensure proper MIME types
                    assetFileNames: "assets/[name].[hash].[ext]",
                    chunkFileNames: "assets/[name].[hash].js",
                    entryFileNames: "assets/[name].[hash].js",
                    manualChunks: {
                        react: ["react", "react-dom"],
                        wagmi: ["wagmi", "viem"],
                        ui: ["@radix-ui/react-dialog", "@radix-ui/react-dropdown-menu", "@radix-ui/react-popover"],
                    },
                    format: "es",
                },
            },
        },
        server: {
            proxy: {
                "/direct-api": {
                    target: "https://api.third.trade",
                    changeOrigin: true,
                    rewrite: (path) => path.replace(/^\/direct-api/, "/api"),
                },
                "/satsuma-api": {
                    target: "https://satsuma-algebra-0f1816db7ccc.herokuapp.com",
                    changeOrigin: true,
                    rewrite: (path) => path.replace(/^\/satsuma-api/, ""),
                },
            },
        },
        define: {
            // For Vercel, environment variables set in the Vercel UI are directly available in process.env during build.
            // For local dev, loadEnv populates localEnv, which might also come from process.env if .env is sparse.
            // Prioritize Vercel-set env vars (directly from process.env) then fall back to localEnv.
            "process.env.SUBGRAPH_API_KEY": JSON.stringify(process.env.SUBGRAPH_API_KEY || localEnv.SUBGRAPH_API_KEY || ""),
            "process.env.CACHE_TTL": JSON.stringify(process.env.CACHE_TTL || localEnv.CACHE_TTL || ""),
            "process.env.REACT_APP_GRAPH_URL_BASE": JSON.stringify(process.env.REACT_APP_GRAPH_URL_BASE || localEnv.REACT_APP_GRAPH_URL_BASE || ""),
            "process.env.REACT_APP_GRAPH_URL_MAINNET": JSON.stringify(
                process.env.REACT_APP_GRAPH_URL_MAINNET || localEnv.REACT_APP_GRAPH_URL_MAINNET || "",
            ),
            "process.env.REACT_APP_GRAPH_URL_BASE_SEPOLIA": JSON.stringify(
                process.env.REACT_APP_GRAPH_URL_BASE_SEPOLIA || localEnv.REACT_APP_GRAPH_URL_BASE_SEPOLIA || "",
            ),
            global: "globalThis",
        },
    };
});
