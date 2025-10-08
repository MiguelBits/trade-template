import { useEffect, useState, useRef } from "react";
import { useNetworkVerification } from "@/hooks/common/useNetworkVerification";
import { useAppKit } from "@reown/appkit/react";
import { DEFAULT_CHAIN_ID, DEFAULT_CHAIN_NAME } from "@/constants/default-chain-id";
import { Button } from "@/components/ui/button";
import { NetworkWarning } from "../NetworkWarning";
import ErrorBoundary from "../ErrorBoundary";

interface NetworkVerifierProps {
    autoSwitch?: boolean;
    modalDelay?: number; // Delay in ms before showing the modal
}

/**
 * A component that verifies the user's network and prompts them to switch if needed
 * This component should be placed at the root level of the app
 * Now using a modal-based approach for a better user experience
 */
const NetworkVerifierInner = ({
    autoSwitch = false,
    modalDelay = 1000, // Default 1 second delay
}: NetworkVerifierProps) => {
    const { isCorrectNetwork } = useNetworkVerification();
    const { open } = useAppKit();
    const [showModal, setShowModal] = useState(false);

    // Use ref to track if we've already attempted to switch networks
    const hasAttemptedSwitchRef = useRef(false);
    // Use ref to track previous state to prevent unnecessary re-renders
    const prevStateRef = useRef({ isCorrectNetwork, showModal });
    // Use ref to track if component is mounted
    const isMountedRef = useRef(true);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            isMountedRef.current = false;
        };
    }, []);

    // Add a delay before showing the modal to prevent flashing on initial load
    useEffect(() => {
        // Skip effect if nothing important changed to prevent unnecessary re-renders
        const prevState = prevStateRef.current;
        const stateChanged = prevState.isCorrectNetwork !== isCorrectNetwork;

        if (!stateChanged) return;

        // Update ref with current state
        prevStateRef.current = { isCorrectNetwork, showModal };

        // Clear any existing timers
        let timerId: NodeJS.Timeout | undefined;

        if (!isCorrectNetwork) {
            timerId = setTimeout(() => {
                if (isMountedRef.current) {
                    setShowModal(true);
                }
            }, modalDelay);
        } else {
            setShowModal(false);
            // Reset the attempt flag when network is correct
            if (isCorrectNetwork) {
                hasAttemptedSwitchRef.current = false;
            }
        }

        return () => {
            if (timerId) clearTimeout(timerId);
        };
    }, [isCorrectNetwork, modalDelay]);

    if (!showModal) {
        return null;
    }

    return (
        <Button
            variant="default"
            className="w-full border border-red-500 text-red-500 hover:bg-red-500/10"
            onClick={() => {
                open();
            }}
        >
            {`Connect to ${DEFAULT_CHAIN_NAME}`}
        </Button>
    );
};

// Wrap with error boundary to catch any potential issues
export const NetworkVerifier = (props: NetworkVerifierProps) => (
    <ErrorBoundary>
        <NetworkVerifierInner {...props} />
    </ErrorBoundary>
);
