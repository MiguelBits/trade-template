import { useEffect, useState, useRef, useCallback } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { useNetworkVerification } from "@/hooks/common/useNetworkVerification";
import ErrorBoundary from "./ErrorBoundary";

/**
 * NetworkWarning component displays a modal when the user is on the wrong network
 * It provides information about the required network and allows the user to switch
 * Following best practices from leading DeFi protocols
 */
export const NetworkWarning = () => {
    const { isCorrectNetwork, isSwitchingNetwork, switchToCorrectNetwork, targetChainName } = useNetworkVerification();

    const [open, setOpen] = useState(true);
    const [switchAttempted, setSwitchAttempted] = useState(false);
    const [switchError, setSwitchError] = useState<string | null>(null);

    // Use refs to prevent infinite loops
    const isMountedRef = useRef(true);
    const isProcessingRef = useRef(false);
    const prevStateRef = useRef({ isCorrectNetwork, isSwitchingNetwork });

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            isMountedRef.current = false;
        };
    }, []);

    // Memoize the network switch function to prevent recreating it on every render
    const handleNetworkSwitch = useCallback(async () => {
        // Prevent multiple simultaneous calls
        if (isProcessingRef.current) return;

        try {
            isProcessingRef.current = true;
            setSwitchAttempted(true);
            setSwitchError(null);

            await switchToCorrectNetwork();
        } catch (error) {
            console.error("Network switch failed:", error);
            if (isMountedRef.current) {
                setSwitchError(error instanceof Error ? error.message : "Failed to switch network. Please try manually.");
            }
        } finally {
            isProcessingRef.current = false;
        }
    }, [switchToCorrectNetwork]);

    // Auto-switch network when component mounts if not on correct network
    useEffect(() => {
        // Skip effect if nothing important changed
        const prevState = prevStateRef.current;
        const stateChanged = prevState.isCorrectNetwork !== isCorrectNetwork || prevState.isSwitchingNetwork !== isSwitchingNetwork;

        if (!stateChanged) return;

        // Update ref with current state
        prevStateRef.current = { isCorrectNetwork, isSwitchingNetwork };

        // Only attempt to switch if not already attempted, not switching, and on wrong network
        if (!isCorrectNetwork && !isSwitchingNetwork && !switchAttempted && !isProcessingRef.current) {
            // Use setTimeout to break potential update cycles
            const timerId = setTimeout(() => {
                if (isMountedRef.current) {
                    handleNetworkSwitch();
                }
            }, 100);

            return () => clearTimeout(timerId);
        }
    }, [isCorrectNetwork, isSwitchingNetwork, switchAttempted, handleNetworkSwitch]);

    // Reset state when network is correct
    useEffect(() => {
        if (isCorrectNetwork && (switchAttempted || switchError)) {
            // Use setTimeout to break potential update cycles
            const timerId = setTimeout(() => {
                if (isMountedRef.current) {
                    setSwitchAttempted(false);
                    setSwitchError(null);
                }
            }, 100);

            return () => clearTimeout(timerId);
        }
    }, [isCorrectNetwork, switchAttempted, switchError]);

    // Close dialog when on correct network
    useEffect(() => {
        if (isCorrectNetwork && open) {
            // Use setTimeout to break potential update cycles
            const timerId = setTimeout(() => {
                if (isMountedRef.current) {
                    setOpen(false);
                }
            }, 100);

            return () => clearTimeout(timerId);
        }
    }, [isCorrectNetwork, open]);

    // Don't show if on correct network
    if (isCorrectNetwork) return null;

    return (
        <ErrorBoundary fallback={<div>Something went wrong with network switching</div>}>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Network Switch Required</DialogTitle>
                        <DialogDescription>
                            {isSwitchingNetwork ? (
                                <span>Please confirm the network switch in your wallet...</span>
                            ) : (
                                <span>
                                    This application requires {targetChainName}.
                                    {switchError ? <span className="text-red-500 block mt-2">Error: {switchError}</span> : null}
                                </span>
                            )}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex justify-end gap-4">
                        <Button variant="outline" onClick={() => setOpen(false)} disabled={isSwitchingNetwork}>
                            Close
                        </Button>
                        <Button onClick={handleNetworkSwitch} disabled={isSwitchingNetwork || isProcessingRef.current}>
                            {isSwitchingNetwork ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Switching...
                                </>
                            ) : (
                                `Switch to ${targetChainName}`
                            )}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </ErrorBoundary>
    );
};

// Add default export for backward compatibility
export default NetworkWarning;
