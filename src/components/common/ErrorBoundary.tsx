import React, { Component, ErrorInfo, ReactNode } from "react";
import { Button } from "@/components/ui/button";

interface Props {
    children: ReactNode;
    fallback?: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
    errorInfo: ErrorInfo | null;
}

class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false,
        error: null,
        errorInfo: null,
    };

    public static getDerivedStateFromError(error: Error): State {
        // Update state so the next render will show the fallback UI.
        return { hasError: true, error, errorInfo: null };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        // Log the error to the console
        console.error("Uncaught error:", error, errorInfo);

        // Update state with error info
        this.setState({ errorInfo });
    }

    public resetError = () => {
        // Reset the error state
        this.setState({ hasError: false, error: null, errorInfo: null });
    };

    private getErrorMessage(): string {
        const errorMessage = this.state.error?.message || "An unexpected error occurred";

        // Check for common error types
        if (errorMessage.includes("Maximum update depth exceeded")) {
            return "Maximum update depth exceeded. This can happen when a component repeatedly updates its state, causing an infinite loop.";
        }

        if (errorMessage.includes("network") || errorMessage.includes("chain") || errorMessage.includes("wallet")) {
            return "There was an issue with your wallet or network connection. Please check that your wallet is connected and on the correct network.";
        }

        if (errorMessage.includes("user rejected") || errorMessage.includes("rejected") || errorMessage.includes("denied")) {
            return "Transaction was rejected. You can try again when you're ready.";
        }

        if (errorMessage.includes("timeout") || errorMessage.includes("timed out")) {
            return "The operation timed out. This could be due to network congestion or wallet issues. Please try again.";
        }

        return errorMessage;
    }

    public render() {
        if (this.state.hasError) {
            if (this.props.fallback) {
                return this.props.fallback;
            }

            const errorMessage = this.getErrorMessage();
            const isNetworkError = errorMessage.includes("wallet") || errorMessage.includes("network");

            return (
                <div className="flex flex-col items-center justify-center min-h-[200px] p-6 bg-zinc-900/70 border border-zinc-800/50 rounded-xl">
                    <div className="text-xl font-bold text-white mb-3">Something went wrong</div>
                    <div className="text-zinc-400 mb-4 text-center max-w-md text-sm">{errorMessage}</div>
                    <div className="flex gap-3">
                        {isNetworkError && (
                            <Button onClick={() => window.location.reload()} variant="outline" size="sm">
                                Refresh page
                            </Button>
                        )}
                        <Button onClick={this.resetError} size="sm">
                            Try again
                        </Button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
