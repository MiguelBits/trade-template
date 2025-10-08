import { Button } from "@/components/ui/button";
import { useNetworkVerification } from "@/hooks/common/useNetworkVerification";
import { NetworkIcon } from "@web3icons/react";
import { AlertCircle, Loader2, Wallet } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useState, useEffect } from "react";

interface NetworkSwitcherProps {
    variant?: "button" | "inline" | "modal";
    autoSwitch?: boolean;
    className?: string;
}

/**
 * A component that handles network switching in a standardized way
 */
export const NetworkSwitcher = ({ variant = "button", autoSwitch = false, className = "" }: NetworkSwitcherProps) => {
    const { isCorrectNetwork, isSwitchingNetwork, switchToCorrectNetwork, currentChainId, targetChainName, isSmartWallet } = useNetworkVerification();

    // Define autoSwitchNetwork function to fix the TypeScript error
    const autoSwitchNetwork = () => {
        if (autoSwitch && !isCorrectNetwork && !isSwitchingNetwork) {
            switchToCorrectNetwork();
        }
    };

    const [showModal, setShowModal] = useState(false);

    // Auto-switch network if enabled
    useEffect(() => {
        if (autoSwitch && !isCorrectNetwork && !isSwitchingNetwork) {
            autoSwitchNetwork();
        }
    }, [autoSwitch, isCorrectNetwork, isSwitchingNetwork, autoSwitchNetwork]);

    // Show modal if not on correct network and variant is modal
    useEffect(() => {
        if (variant === "modal" && !isCorrectNetwork && !showModal) {
            setShowModal(true);
        } else if (isCorrectNetwork && showModal) {
            setShowModal(false);
        }
    }, [variant, isCorrectNetwork, showModal]);

    // If on correct network, don't render anything for inline variant
    if (isCorrectNetwork && variant === "inline") {
        return null;
    }

    // If on correct network, don't render anything for modal variant
    if (isCorrectNetwork && variant === "modal") {
        return null;
    }

    // Render button variant
    if (variant === "button") {
        return (
            <Button
                onClick={switchToCorrectNetwork}
                size={"sm"}
                variant={isCorrectNetwork ? "outline" : "destructive"}
                className={`flex items-center gap-2 ${className}`}
                disabled={isSwitchingNetwork}
            >
                {isSwitchingNetwork ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                    <NetworkIcon chainId={currentChainId} className="h-4 w-4 rounded-full" />
                )}
                {isCorrectNetwork ? targetChainName : isSwitchingNetwork ? "Switching..." : `Switch to ${targetChainName}`}
            </Button>
        );
    }

    // Render inline variant
    if (variant === "inline") {
        return (
            <div className={`flex items-center gap-2 ${className}`}>
                <AlertCircle className="h-4 w-4 text-red-500" />
                <span className="text-sm text-red-500">
                    {isSwitchingNetwork ? (
                        <span className="flex items-center gap-1">
                            <Loader2 className="h-3 w-3 animate-spin" />
                            Switching to {targetChainName}...
                        </span>
                    ) : (
                        <span>
                            Wrong network.{" "}
                            <Button variant="link" className="h-auto p-0 text-red-500 underline" onClick={switchToCorrectNetwork}>
                                Switch to {targetChainName}
                            </Button>
                        </span>
                    )}
                </span>
            </div>
        );
    }

    // Render modal variant
    return (
        <Dialog open={showModal} onOpenChange={setShowModal}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Network Switch Required</DialogTitle>
                    <DialogDescription>
                        {isSmartWallet
                            ? `You're using a Privy Smart Wallet that needs to operate on ${targetChainName}.`
                            : `You are currently connected to the wrong network. This application requires ${targetChainName}.`}
                    </DialogDescription>
                </DialogHeader>
                <div className="flex items-center justify-center py-4">
                    <div className="flex flex-col items-center gap-2">
                        <NetworkIcon chainId={currentChainId} className="h-12 w-12 rounded-full" />
                        <span className="text-sm text-gray-500">Current Network</span>
                    </div>
                    <div className="mx-4 text-2xl">→</div>
                    <div className="flex flex-col items-center gap-2">
                        <NetworkIcon chainId={targetChainName === "Base Sepolia" ? 5115 : 5115} className="h-12 w-12 rounded-full" />
                        <span className="text-sm text-gray-500">Required Network</span>
                    </div>
                </div>

                {isSmartWallet && (
                    <div className="bg-blue-950/30 border border-blue-900/50 rounded-lg p-4 my-2">
                        <div className="flex items-start gap-2">
                            <Wallet className="h-5 w-5 text-blue-400 mt-0.5 flex-shrink-0" />
                            <div>
                                <p className="text-sm text-white font-medium">Smart Wallet Detected</p>
                                <p className="text-xs text-zinc-400 mt-1">
                                    Your Privy Smart Wallet will automatically handle the network switch. Click the button below to continue.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                <DialogFooter className="sm:justify-center">
                    <Button onClick={switchToCorrectNetwork} disabled={isSwitchingNetwork} className="w-full">
                        {isSwitchingNetwork ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Switching...
                            </>
                        ) : (
                            `Switch to ${targetChainName}`
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
