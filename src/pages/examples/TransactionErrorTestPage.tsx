import React from "react";
import TransactionErrorExample from "@/components/examples/TransactionErrorExample";

export default function TransactionErrorTestPage() {
    return (
        <div className="min-h-screen bg-background">
            <div className="container mx-auto py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold mb-4">Transaction Error Handling Test</h1>
                    <p className="text-muted-foreground">
                        This page demonstrates the new transaction error handling system with red toast notifications. Click the buttons below to test
                        different error scenarios.
                    </p>
                </div>

                <TransactionErrorExample />
            </div>
        </div>
    );
}
