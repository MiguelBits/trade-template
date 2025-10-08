import React from "react";
import { useIchiVaultShares } from "@/hooks/ichi/useIchiVaultShares";
import { Address } from "viem";

interface IchiSharesLoggerProps {
    vaultAddress: Address;
}

/**
 * Example component that demonstrates logging user shares and vault total shares
 * This component will automatically log the shares information to the console
 * when the vault address is provided and the user is connected.
 */
export function IchiSharesLogger({ vaultAddress }: IchiSharesLoggerProps) {
    const { userShares, totalSupply, userSharesFormatted, totalSupplyFormatted, sharesPercentage, loading, error, refetch } =
        useIchiVaultShares(vaultAddress);

    if (loading) {
        return (
            <div className="p-4 bg-zinc-900 rounded-lg border border-zinc-800">
                <div className="text-sm text-zinc-400">Loading shares information...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-4 bg-red-900/20 rounded-lg border border-red-800/50">
                <div className="text-sm text-red-400">Error: {error}</div>
                <button onClick={refetch} className="mt-2 px-3 py-1 text-xs bg-red-800 hover:bg-red-700 rounded">
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div className="p-4 bg-zinc-900 rounded-lg border border-zinc-800">
            <h3 className="text-sm font-semibold text-white mb-2">Vault Shares Information</h3>
            <div className="space-y-1 text-xs text-zinc-300">
                <div>Vault: {vaultAddress}</div>
                <div>User Shares: {userSharesFormatted}</div>
                <div>Total Supply: {totalSupplyFormatted}</div>
                <div>Percentage: {sharesPercentage.toFixed(4)}%</div>
            </div>
            <button onClick={refetch} className="mt-3 px-3 py-1 text-xs bg-zinc-800 hover:bg-zinc-700 rounded">
                Refresh
            </button>
        </div>
    );
}

/**
 * Example usage in a parent component:
 *
 * ```tsx
 * import { IchiSharesLogger } from "@/components/examples/IchiSharesLogger";
 *
 * function MyComponent() {
 *     const vaultAddress = "0x..."; // Your vault address
 *
 *     return (
 *         <div>
 *             <h2>Vault Shares Logger</h2>
 *             <IchiSharesLogger vaultAddress={vaultAddress} />
 *         </div>
 *     );
 * }
 * ```
 */
