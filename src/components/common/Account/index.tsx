"use client";

import { useConnect, useDisconnect, useAccount, useBalance } from "wagmi";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Wallet, ChevronDown, Copy, Check, LogOut, Loader2 } from "lucide-react";
import { injected } from "wagmi/connectors";

const Account = () => {
    const { connect, connectors } = useConnect();
    const { disconnect } = useDisconnect();
    const { address, isConnected } = useAccount();
    const { data: balance, isLoading: balanceLoading } = useBalance({
        address,
        query: {
            enabled: isConnected && !!address,
        },
    });
    const [copied, setCopied] = useState(false);
    const [desktopDropdownOpen, setDesktopDropdownOpen] = useState(false);
    const [disconnectInProgress, setDisconnectInProgress] = useState(false);

    const shortenAddress = (addr: string | undefined) => {
        if (!addr) return "";
        return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleDisconnect = async () => {
        setDisconnectInProgress(true);
        try {
            await disconnect();
        } catch (error) {
            console.error("Error disconnecting:", error);
        } finally {
            setDisconnectInProgress(false);
        }
    };

    const handleConnect = () => {
        const injectedConnector = connectors.find((c) => c.id === "injected");
        if (injectedConnector) {
            connect({ connector: injectedConnector });
        }
    };

    if (!isConnected) {
        return (
            <Button onClick={handleConnect} className="flex items-center gap-2 bg-primary hover:bg-primary/90">
                <Wallet className="h-4 w-4" />
                Connect Wallet
            </Button>
        );
    }

    return (
        <DropdownMenu open={desktopDropdownOpen} onOpenChange={setDesktopDropdownOpen}>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" className="flex items-center gap-2">
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
                            <Wallet className="h-3 w-3" />
                        </div>
                        <span>{shortenAddress(address)}</span>
                    </div>
                    <ChevronDown className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => copyToClipboard(address || "")}>
                    {copied ? (
                        <>
                            <Check className="mr-2 h-4 w-4" />
                            Copied!
                        </>
                    ) : (
                        <>
                            <Copy className="mr-2 h-4 w-4" />
                            Copy Address
                        </>
                    )}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleDisconnect} disabled={disconnectInProgress}>
                    {disconnectInProgress ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Disconnecting...
                        </>
                    ) : (
                        <>
                            <LogOut className="mr-2 h-4 w-4" />
                            Disconnect
                        </>
                    )}
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
};

export default Account;
