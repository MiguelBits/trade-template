import { useToast } from "@/components/ui/use-toast";

// Enhanced error detection patterns for different types of transaction failures
export const TransactionErrorTypes = {
    USER_REJECTION: "user_rejection",
    WALLET_CONNECTION: "wallet_connection",
    INSUFFICIENT_FUNDS: "insufficient_funds",
    NETWORK_ERROR: "network_error",
    CONTRACT_ERROR: "contract_error",
    UNKNOWN_ERROR: "unknown_error",
} as const;

export type TransactionErrorType = (typeof TransactionErrorTypes)[keyof typeof TransactionErrorTypes];

// Enhanced error detection function
export const detectTransactionErrorType = (error: any): TransactionErrorType => {
    if (!error) return TransactionErrorTypes.UNKNOWN_ERROR;

    const errorMsg = typeof error === "string" ? error : error?.message || error?.shortMessage || "";
    const lowerErrorMsg = errorMsg.toLowerCase();

    // User rejection patterns
    if (
        lowerErrorMsg.includes("user rejected") ||
        lowerErrorMsg.includes("user denied") ||
        lowerErrorMsg.includes("rejected transaction") ||
        lowerErrorMsg.includes("transaction signature") ||
        lowerErrorMsg.includes("cancelled") ||
        lowerErrorMsg.includes("canceled") ||
        lowerErrorMsg.includes("action rejected") ||
        lowerErrorMsg.includes("metaMask tx signature: user denied") ||
        lowerErrorMsg.includes("user rejected the transaction") ||
        lowerErrorMsg.includes("transaction was rejected by the user")
    ) {
        return TransactionErrorTypes.USER_REJECTION;
    }

    // Wallet connection issues
    if (
        lowerErrorMsg.includes("wallet timeout") ||
        lowerErrorMsg.includes("wallet connection") ||
        lowerErrorMsg.includes("wallet disconnected") ||
        lowerErrorMsg.includes("wallet not connected") ||
        lowerErrorMsg.includes("no wallet connected") ||
        lowerErrorMsg.includes("wallet closed") ||
        lowerErrorMsg.includes("connection lost") ||
        lowerErrorMsg.includes("wallet connection lost")
    ) {
        return TransactionErrorTypes.WALLET_CONNECTION;
    }

    // Insufficient funds
    if (
        lowerErrorMsg.includes("insufficient funds") ||
        lowerErrorMsg.includes("insufficient balance") ||
        lowerErrorMsg.includes("gas required exceeds allowance") ||
        lowerErrorMsg.includes("out of gas")
    ) {
        return TransactionErrorTypes.INSUFFICIENT_FUNDS;
    }

    // Network errors
    if (
        lowerErrorMsg.includes("network") ||
        lowerErrorMsg.includes("chain") ||
        lowerErrorMsg.includes("rpc") ||
        lowerErrorMsg.includes("timeout") ||
        lowerErrorMsg.includes("timed out")
    ) {
        return TransactionErrorTypes.NETWORK_ERROR;
    }

    // Contract errors
    if (
        lowerErrorMsg.includes("execution reverted") ||
        lowerErrorMsg.includes("contract") ||
        lowerErrorMsg.includes("revert") ||
        lowerErrorMsg.includes("call exception")
    ) {
        return TransactionErrorTypes.CONTRACT_ERROR;
    }

    return TransactionErrorTypes.UNKNOWN_ERROR;
};

// Get user-friendly error message based on error type
export const getErrorMessage = (errorType: TransactionErrorType, error?: any): string => {
    switch (errorType) {
        case TransactionErrorTypes.USER_REJECTION:
            return "You rejected the transaction in your wallet";

        case TransactionErrorTypes.WALLET_CONNECTION:
            return "Wallet connection was lost. Please reconnect your wallet and try again";

        case TransactionErrorTypes.INSUFFICIENT_FUNDS:
            return "Insufficient funds to complete this transaction. Please check your balance";

        case TransactionErrorTypes.NETWORK_ERROR:
            return "Network connection issue. Please check your internet connection and try again";

        case TransactionErrorTypes.CONTRACT_ERROR:
            return "Transaction failed on the blockchain. Please try again";

        case TransactionErrorTypes.UNKNOWN_ERROR:
        default:
            return error?.message || "An unexpected error occurred. Please try again";
    }
};

// Get toast title based on error type
export const getErrorTitle = (errorType: TransactionErrorType): string => {
    switch (errorType) {
        case TransactionErrorTypes.USER_REJECTION:
            return "Transaction Rejected";

        case TransactionErrorTypes.WALLET_CONNECTION:
            return "Wallet Connection Lost";

        case TransactionErrorTypes.INSUFFICIENT_FUNDS:
            return "Insufficient Funds";

        case TransactionErrorTypes.NETWORK_ERROR:
            return "Network Error";

        case TransactionErrorTypes.CONTRACT_ERROR:
            return "Transaction Failed";

        case TransactionErrorTypes.UNKNOWN_ERROR:
        default:
            return "Transaction Error";
    }
};

// Main function to handle transaction errors with red toast notifications
export const handleTransactionError = (error: any, toast: ReturnType<typeof useToast>["toast"], customTitle?: string, customDescription?: string) => {
    const errorType = detectTransactionErrorType(error);

    const title = customTitle || getErrorTitle(errorType);
    const description = customDescription || getErrorMessage(errorType, error);

    // Always use destructive variant for red toast
    toast({
        variant: "destructive",
        title,
        description,
        duration: 5000, // 5 seconds for error toasts
    });

    // Log the error for debugging
    console.error(`Transaction Error (${errorType}):`, error);

    return errorType;
};

// Convenience function for user rejection errors
export const handleUserRejection = (error: any, toast: ReturnType<typeof useToast>["toast"]) => {
    return handleTransactionError(error, toast, "Transaction Rejected", "You rejected the transaction in your wallet");
};

// Convenience function for wallet connection errors
export const handleWalletConnectionError = (error: any, toast: ReturnType<typeof useToast>["toast"]) => {
    return handleTransactionError(error, toast, "Wallet Connection Lost", "Your wallet connection was lost. Please reconnect and try again");
};

// Hook for easy integration in components
export const useTransactionErrorHandler = () => {
    const { toast } = useToast();

    return {
        handleTransactionError: (error: any, customTitle?: string, customDescription?: string) =>
            handleTransactionError(error, toast, customTitle, customDescription),
        handleUserRejection: (error: any) => handleUserRejection(error, toast),
        handleWalletConnectionError: (error: any) => handleWalletConnectionError(error, toast),
        detectTransactionErrorType,
        getErrorMessage,
        getErrorTitle,
    };
};
