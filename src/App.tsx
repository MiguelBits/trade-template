import "./styles/_colors.css";
import "./App.css";
import Layout from "@/components/common/Layout";
import { NetworkVerifier } from "@/components/common/NetworkVerifier";
import ErrorBoundary from "@/components/common/ErrorBoundary";
import { Toaster } from "@/components/ui/toaster";
import { useEffect, useState } from "react";
import { WagmiProvider } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createAppKit } from "@reown/appkit/react";
import { projectId, metadata, networks, wagmiAdapter } from "./config";

// Initialize AppKit immediately when module loads
if (typeof window !== "undefined" && projectId) {
    try {
        createAppKit({
            adapters: [wagmiAdapter],
            projectId,
            networks,
            metadata,
            themeMode: "dark" as const,
            themeVariables: {
                "--w3m-accent": "#000000",
            },
            features: {
                analytics: true,
            },
        });
        console.log("AppKit initialized successfully");
    } catch (error) {
        console.error("AppKit initialization error:", error);
    }
}

// Check for native BigInt support
if (typeof window !== "undefined") {
    try {
        BigInt(123);
    } catch (e) {
        // console.error("Native BigInt support check failed:", e);
    }
}

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 30000,
            refetchInterval: 30000,
            refetchOnWindowFocus: false,
            refetchOnMount: false,
            refetchOnReconnect: true,
            retry: 2,
            retryDelay: 1000,
        },
    },
});

/**
 * Main App component that sets up the application providers and global components
 * Includes error boundaries, state management, and network verification
 */
function App({ children, hideHeader }: { children: React.ReactNode; hideHeader?: boolean }) {
    const [appError, setAppError] = useState<Error | null>(null);

    // Global error handler to catch any errors during initialization
    useEffect(() => {
        const originalOnError = window.onerror;

        window.onerror = (message, source, lineno, colno, error) => {
            // Suppress ethereum-related errors from MetaMask and other wallet extensions
            if (
                typeof message === "string" &&
                (message.includes("Cannot redefine property: ethereum") ||
                    message.includes("Cannot set property ethereum") ||
                    message.includes("which has only a getter") ||
                    message.includes("MetaMask encountered an error") ||
                    message.includes("evmAsk.js") ||
                    message.includes("inpage.js") ||
                    message.includes("Failed to load resource") ||
                    message.includes("504 (Outdated Optimize Dep)") ||
                    message.includes("wagmi_core_codegen"))
            ) {
                console.warn("Suppressed wallet extension or build error:", message, source);
                return true; // Prevent the error from showing
            }

            // Only show critical errors that affect app functionality
            if (
                error &&
                error.message &&
                !error.message.includes("ethereum") &&
                !error.message.includes("evmAsk") &&
                !error.message.includes("inpage")
            ) {
                console.error("Critical app error:", { message, source, lineno, colno, error });
                setAppError(error);
            }

            // Call original handler if it exists
            if (originalOnError) {
                return originalOnError(message, source, lineno, colno, error);
            }
            return false;
        };

        return () => {
            window.onerror = originalOnError;
        };
    }, []);

    // Show error state if we caught an error during initialization
    if (appError) {
        return (
            <div className="bg-zinc-900 text-white min-h-screen flex flex-col items-center justify-center p-4">
                <h1 className="text-2xl font-bold mb-4">Application Error</h1>
                <div className="bg-zinc-800 p-4 rounded-lg max-w-3xl w-full">
                    <p className="mb-2">We encountered an error while loading the application:</p>
                    <pre className="bg-zinc-950 p-3 rounded text-sm text-red-400 overflow-auto">{appError.message}</pre>
                    <p className="mt-4">Please try refreshing the page or using a different browser.</p>
                </div>
            </div>
        );
    }

    return (
        <ErrorBoundary>
            <QueryClientProvider client={queryClient}>
                <WagmiProvider config={wagmiAdapter.wagmiConfig}>
                    {/* Network verifier with auto-switching enabled */}
                    {/* <NetworkVerifier autoSwitch={true} modalDelay={1000} /> */}
                    <Layout hideHeader={hideHeader}>{children}</Layout>
                    {/* Global toast notifications */}
                    <Toaster />
                </WagmiProvider>
            </QueryClientProvider>
        </ErrorBoundary>
    );
}

export default App;
