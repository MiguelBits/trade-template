import { useAppKit } from "@reown/appkit/react";

/**
 * Hook that provides a comprehensive wallet disconnection function
 * Handles disconnection from Reown and clears caches
 */
export const useWalletDisconnect = () => {
    const { close } = useAppKit();

    /**
     * Perform a comprehensive wallet disconnection
     */
    const handleDisconnect = async () => {
        await close();
    };

    return {
        handleDisconnect,
    };
};
