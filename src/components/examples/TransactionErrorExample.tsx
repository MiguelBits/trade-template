import React from "react";
import { Button } from "@/components/ui/button";
import { useTransactionErrorHandler, TransactionErrorTypes } from "@/utils/common/transactionErrorHandler";

export default function TransactionErrorExample() {
    const { handleTransactionError, handleUserRejection, handleWalletConnectionError, detectTransactionErrorType } = useTransactionErrorHandler();

    // Simulate different types of transaction errors
    const simulateUserRejection = () => {
        const mockError = new Error("User rejected the transaction");
        handleUserRejection(mockError);
    };

    const simulateWalletConnectionError = () => {
        const mockError = new Error("Wallet connection lost");
        handleWalletConnectionError(mockError);
    };

    const simulateInsufficientFunds = () => {
        const mockError = new Error("Insufficient funds for gas");
        handleTransactionError(mockError);
    };

    const simulateNetworkError = () => {
        const mockError = new Error("Network timeout");
        handleTransactionError(mockError);
    };

    const simulateContractError = () => {
        const mockError = new Error("Execution reverted");
        handleTransactionError(mockError);
    };

    const simulateUnknownError = () => {
        const mockError = new Error("Something unexpected happened");
        handleTransactionError(mockError);
    };

    const simulateCustomError = () => {
        const mockError = new Error("Custom error message");
        handleTransactionError(mockError, "Custom Error Title", "This is a custom error description");
    };

    // Example of how to detect error type without showing toast
    const detectErrorType = () => {
        const mockError = new Error("User rejected the transaction");
        const errorType = detectTransactionErrorType(mockError);
        console.log("Detected error type:", errorType);
        alert(`Detected error type: ${errorType}`);
    };

    return (
        <div className="p-6 space-y-4">
            <h2 className="text-2xl font-bold">Transaction Error Handling Examples</h2>
            <p className="text-gray-600 dark:text-gray-400">
                Click the buttons below to test different types of transaction error handling with red toast notifications.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button variant="outline" onClick={simulateUserRejection} className="text-red-600 border-red-600 hover:bg-red-50">
                    Simulate User Rejection
                </Button>

                <Button variant="outline" onClick={simulateWalletConnectionError} className="text-red-600 border-red-600 hover:bg-red-50">
                    Simulate Wallet Connection Error
                </Button>

                <Button variant="outline" onClick={simulateInsufficientFunds} className="text-red-600 border-red-600 hover:bg-red-50">
                    Simulate Insufficient Funds
                </Button>

                <Button variant="outline" onClick={simulateNetworkError} className="text-red-600 border-red-600 hover:bg-red-50">
                    Simulate Network Error
                </Button>

                <Button variant="outline" onClick={simulateContractError} className="text-red-600 border-red-600 hover:bg-red-50">
                    Simulate Contract Error
                </Button>

                <Button variant="outline" onClick={simulateUnknownError} className="text-red-600 border-red-600 hover:bg-red-50">
                    Simulate Unknown Error
                </Button>

                <Button variant="outline" onClick={simulateCustomError} className="text-red-600 border-red-600 hover:bg-red-50">
                    Simulate Custom Error
                </Button>

                <Button variant="outline" onClick={detectErrorType} className="text-blue-600 border-blue-600 hover:bg-blue-50">
                    Detect Error Type (Console)
                </Button>
            </div>

            <div className="mt-8 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <h3 className="text-lg font-semibold mb-2">Error Types:</h3>
                <ul className="space-y-1 text-sm">
                    <li>
                        <strong>USER_REJECTION:</strong> When user rejects transaction in wallet
                    </li>
                    <li>
                        <strong>WALLET_CONNECTION:</strong> When wallet connection is lost
                    </li>
                    <li>
                        <strong>INSUFFICIENT_FUNDS:</strong> When user doesn't have enough funds
                    </li>
                    <li>
                        <strong>NETWORK_ERROR:</strong> When there are network issues
                    </li>
                    <li>
                        <strong>CONTRACT_ERROR:</strong> When contract execution fails
                    </li>
                    <li>
                        <strong>UNKNOWN_ERROR:</strong> For any other unexpected errors
                    </li>
                </ul>
            </div>

            <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <h3 className="text-lg font-semibold mb-2">Usage in Components:</h3>
                <pre className="text-xs overflow-x-auto">
                    {`// In your component
import { useTransactionErrorHandler } from '@/utils/common/transactionErrorHandler';

const MyComponent = () => {
  const { handleTransactionError, handleUserRejection } = useTransactionErrorHandler();

  const handleTransaction = async () => {
    try {
      // Your transaction logic here
      await someTransaction();
    } catch (error) {
      // Automatically detects error type and shows red toast
      handleTransactionError(error);
    }
  };

  // Or for specific error types
  const handleSpecificError = async () => {
    try {
      await someTransaction();
    } catch (error) {
      handleUserRejection(error);
    }
  };
};`}
                </pre>
            </div>
        </div>
    );
}
