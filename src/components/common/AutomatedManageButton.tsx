import React from "react";
import { useReadContract } from "wagmi";
import { Address } from "viem";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Settings, Loader2 } from "lucide-react";
import ichiVaultAbi from "@/abis/ichi-vault-abi.json"; // Ensure ABI path is correct

interface AutomatedManageButtonProps {
    vaultAddress: Address;
}

const AutomatedManageButton: React.FC<AutomatedManageButtonProps> = ({ vaultAddress }) => {
    const {
        data: poolAddress,
        isLoading,
        error,
    } = useReadContract({
        address: vaultAddress,
        abi: ichiVaultAbi,
        functionName: "pool",
        // Query options can be added here if needed (e.g., staleTime)
    });

    if (isLoading) {
        return (
            <Button variant="outline" size="sm" className="bg-zinc-800 text-primary-button rounded-lg text-xs opacity-50 cursor-not-allowed" disabled>
                <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                <span className="hidden sm:inline">Manage</span>
                <span className="sm:hidden">Edit</span>
            </Button>
        );
    }

    if (error || !poolAddress) {
        console.error(`Error fetching pool for vault ${vaultAddress}:`, error);
        // Optionally render a disabled button or provide feedback
        return (
            <Button
                variant="outline"
                size="sm"
                className="bg-zinc-800 text-primary-button rounded-lg text-xs opacity-50 cursor-not-allowed"
                disabled
                title="Could not load pool information"
            >
                <Settings className="h-3 w-3 mr-1" />
                <span className="hidden sm:inline">Manage</span>
                <span className="sm:hidden">Edit</span>
            </Button>
        );
    }

    // Type assertion for safety, though useReadContract should return Address type based on ABI
    const finalPoolAddress = poolAddress as Address;

    return (
        <Button variant="outline" size="sm" className="bg-zinc-800 hover:bg-zinc-700 text-primary-button rounded-lg text-xs" asChild>
            <Link to={`/pool/${finalPoolAddress.toLowerCase()}`}>
                <Settings className="h-3 w-3 mr-1" />
                <span className="hidden sm:inline">Manage</span>
                <span className="sm:hidden">Edit</span>
            </Link>
        </Button>
    );
};

export default AutomatedManageButton;
