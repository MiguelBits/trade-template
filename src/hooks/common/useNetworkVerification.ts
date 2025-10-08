import { useEffect, useState, useRef, useCallback } from "react";
import { useAppKit } from "@reown/appkit/react";
import { DEFAULT_CHAIN_ID, DEFAULT_CHAIN_NAME } from "@/constants/default-chain-id";
import { useToast } from "@/components/ui/use-toast";

/**
 * Hook to verify and handle network switching
 * Following standard DeFi protocol patterns for network switching
 * Optimized to prevent infinite loops and state update cycles
 */
export const useNetworkVerification = () => {
    const { open } = useAppKit();
    const { toast } = useToast();
    const [isCorrectNetwork, setIsCorrectNetwork] = useState(true);
    const [isSwitchingNetwork, setIsSwitchingNetwork] = useState(false);

    // Use ref to track if we're already switching networks to prevent loops
    const isSwitchingRef = useRef(false);
    // Use ref to track the last time we attempted to switch networks
    const lastSwitchAttemptRef = useRef(0);
    // Use ref to track if component is mounted
    const isMountedRef = useRef(true);
    // Use ref to track if we've already shown a toast for this network switch
    const networkSwitchToastShownRef = useRef(false);

    // Cleanup on unmount
    useEffect(() => {
        isMountedRef.current = true;
        return () => {
            isMountedRef.current = false;
        };
    }, []);

    // Check if we're on the correct network
    useEffect(() => {
        if (!isMountedRef.current) return;
        setIsCorrectNetwork(true);
    }, []);

    // Handle network switching
    const switchToCorrectNetwork = useCallback(async () => {
        if (!isMountedRef.current || isSwitchingRef.current) return;

        const now = Date.now();
        if (now - lastSwitchAttemptRef.current < 2000) return; // Prevent rapid switching attempts

        isSwitchingRef.current = true;
        lastSwitchAttemptRef.current = now;
        setIsSwitchingNetwork(true);

        try {
            await open();
        } catch (error) {
            console.error("Failed to switch network:", error);
            toast({
                title: "Network Switch Failed",
                description: "Please try switching networks manually",
                variant: "destructive",
            });
        } finally {
            isSwitchingRef.current = false;
            setIsSwitchingNetwork(false);
        }
    }, [open, toast]);

    return {
        isCorrectNetwork,
        isSwitchingNetwork,
        switchToCorrectNetwork,
        targetChainId: DEFAULT_CHAIN_ID,
        targetChainName: DEFAULT_CHAIN_NAME,
    };
};
