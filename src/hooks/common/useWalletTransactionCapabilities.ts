import { useCapabilities as useWagmiCapabilities, useChainId, useAccount } from "wagmi";
import { useMemo } from "react";

interface WalletTransactionCapabilities {
    supportsBatching: boolean;
    supportsPaymaster: boolean;
    isLoadingCapabilities: boolean;
    capabilitiesError: Error | null;
    rawCapabilities: ReturnType<typeof useWagmiCapabilities>["data"];
}

export function useWalletTransactionCapabilities(): WalletTransactionCapabilities {
    const chainId = useChainId();
    const { isConnected } = useAccount();
    const { data: capabilities, isLoading: isLoadingCapabilities, error: capabilitiesError } = useWagmiCapabilities();

    const currentChainCapabilities = useMemo(() => {
        if (!capabilities || !chainId) return undefined;
        return capabilities[chainId];
    }, [capabilities, chainId]);

    const supportsBatching = useMemo(() => {
        if (!isConnected) return false;
        return currentChainCapabilities?.atomic?.status === "ready" || currentChainCapabilities?.atomic?.status === "supported";
    }, [currentChainCapabilities, isConnected]);

    const supportsPaymaster = useMemo(() => {
        if (!isConnected) return false;
        return currentChainCapabilities?.paymasterService?.supported === true;
    }, [currentChainCapabilities, isConnected]);

    return {
        supportsBatching,
        supportsPaymaster,
        isLoadingCapabilities: isLoadingCapabilities || !isConnected, // Consider not connected as loading
        capabilitiesError: capabilitiesError ?? null,
        rawCapabilities: capabilities,
    };
}
