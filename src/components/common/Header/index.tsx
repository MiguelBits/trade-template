"use client";

import Navigation from "@/components/common/Navigation";
import { Link } from "react-router-dom";
import { DEFAULT_CHAIN_ID, DEFAULT_CHAIN_NAME } from "@/constants/default-chain-id";
import { Button } from "@/components/ui/button";
import {
    AlignJustify,
    LogOut,
    UnplugIcon,
    WalletIcon,
    Settings,
    ChevronDown,
    Wallet,
    RefreshCw,
    Copy,
    Check,
    Bot,
    X,
    History,
    Loader2,
    AlertCircle,
    Zap,
    FileText,
    Smartphone,
} from "lucide-react";
import Loader from "../Loader";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useState, useEffect } from "react";
import { Address } from "viem";
import { TransactionCard } from "../TransactionCard";
import { useBalance, usePublicClient } from "wagmi";
import { usePendingTransactions, usePendingTransactionsStore, Transaction, TransactionType } from "@/state/pendingTransactionsStore";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetClose } from "@/components/ui/sheet";
import { NetworkIcon } from "@web3icons/react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
    DropdownMenuSub,
    DropdownMenuSubTrigger,
    DropdownMenuSubContent,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Skeleton } from "@/components/ui/skeleton";
import { waitForTransactionReceipt } from "viem/actions";
import { NetworkSwitcher } from "@/components/common/NetworkSwitcher";
import { useNetworkVerification } from "@/hooks/common/useNetworkVerification";
import { useWalletDisconnect } from "@/hooks/common/useWalletDisconnect";
import { useQueryClient } from "@tanstack/react-query";
import { useAppKit } from "@reown/appkit/react";
import { useConnect, useDisconnect, useAccount } from "wagmi";
import Account from "../Account";
import { useLocation, matchPath, NavLink } from "react-router-dom";
import { HoverBorderGradient } from "@/components/ui/hover-border-gradient";
import HoverNavButton from "@/components/common/Navigation/HoverNavButton";
import { PATHS } from "@/components/common/Navigation";

const Logo = () => (
    <div className="flex items-center gap-2">
        <Link to={"/"} className="flex items-center gap-3 py-1 pl-2 pr-4 rounded-xl hover:bg-zinc-800 duration-200 group">
            <div className="relative">
                <img src="/satsuma-logo.svg" alt="Logo" width={40} height={8} className="h-6 w-auto" />
            </div>
            <span className="text-lg font-semibold text-primary transition-colors duration-200 group-hover:text-primary/80">Web3 App</span>
        </Link>
    </div>
);

// Transaction History Drawer Component
const TransactionHistoryDrawer = ({
    open,
    onOpenChange,
    address,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    address: Address | undefined;
}) => {
    const [isRefreshing, setIsRefreshing] = useState(false);
    const publicClient = usePublicClient();
    const {
        pendingTransactions,
        actions: { updatePendingTransaction },
    } = usePendingTransactionsStore();

    const hasTxHistory = (() => {
        if (!address || !pendingTransactions || !pendingTransactions[address]) return false;
        return Object.keys(pendingTransactions[address]).length > 0;
    })();

    // Function to refresh all pending transactions
    const refreshAllPendingTransactions = async () => {
        if (!address || !publicClient || isRefreshing) return;

        setIsRefreshing(true);

        try {
            const pendingTxs = Object.entries(pendingTransactions[address] || {}).filter(([, tx]) => tx.loading);

            if (pendingTxs.length === 0) {
                setIsRefreshing(false);
                return;
            }

            // Process each pending transaction
            await Promise.all(
                pendingTxs.map(async ([hash, tx]) => {
                    try {
                        const receipt = await waitForTransactionReceipt(publicClient as any, {
                            confirmations: 1,
                            hash: hash as Address,
                            timeout: 30_000, // 30 seconds timeout
                        });

                        updatePendingTransaction(address, hash as Address, {
                            ...tx,
                            loading: false,
                            success: true,
                            error: null,
                        });
                    } catch (error) {
                        updatePendingTransaction(address, hash as Address, {
                            ...tx,
                            loading: false,
                            success: false,
                            error: error as Error,
                        });
                    }
                }),
            );
        } finally {
            setIsRefreshing(false);
        }
    };

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent side="right" className="w-[400px] sm:w-[540px] bg-zinc-950 border-l border-zinc-800">
                <SheetHeader>
                    <SheetTitle>Transaction History</SheetTitle>
                </SheetHeader>
                <div className="mt-4 flex flex-col gap-3 overflow-y-auto max-h-[calc(100vh-120px)] pr-2">
                    {hasTxHistory && address && pendingTransactions[address] ? (
                        Object.entries(pendingTransactions[address])
                            .reverse()
                            .map(([hash, transaction]) => {
                                // Skip transactions without data
                                if (!transaction || !transaction.data) return null;

                                return (
                                    <div key={hash}>
                                        <TransactionCard hash={hash as Address} transaction={transaction} />
                                    </div>
                                );
                            })
                            .filter(Boolean) // Filter out null values
                    ) : (
                        <div className="flex flex-col items-center justify-center py-16 text-center">
                            <div className="w-16 h-16 flex items-center justify-center bg-card/40 rounded-full mb-4">
                                <History className="h-8 w-8 text-muted-foreground" />
                            </div>
                            <h3 className="text-lg font-semibold mb-2">No Transactions Yet</h3>
                            <p className="text-sm text-muted-foreground">
                                Your transaction history will appear here once you start interacting with the protocol.
                            </p>
                        </div>
                    )}
                </div>
            </SheetContent>
        </Sheet>
    );
};

const MobileMenu = () => {
    const [open, setOpen] = useState(false);

    const handleItemClick = () => {
        setOpen(false);
    };

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="hidden">
                    <AlignJustify size={24} />
                </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[280px] sm:w-[320px] backdrop-blur-xl bg-background/95 border-r border-card-border/30 p-0">
                <div className="flex flex-col h-full">
                    {/* Header with logo */}
                    <div className="p-6 border-b border-card-border/30">
                        <Link to="/" onClick={() => setOpen(false)}>
                            <img src="/satsuma-logo.png" className="h-6 w-auto" alt="Satsuma" />
                        </Link>
                    </div>

                    {/* Navigation */}
                    <div className="flex-1 overflow-y-auto">
                        <div className="p-6">
                            <div className="bg-card/40 p-4 rounded-xl">
                                <Navigation className="flex-col items-start gap-2" onItemClick={handleItemClick} />
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="p-6 border-t border-card-border/30">
                        <div className="flex flex-col gap-4">
                            <div className="flex items-center gap-2 text-sm text-zinc-400">
                                <FileText className="w-4 h-4" />
                                <Link to="/docs" className="hover:text-primary transition-colors" onClick={() => setOpen(false)}>
                                    Documentation
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
};

// HeaderSkeleton component for the loading state
const HeaderSkeleton = () => (
    <header className="fixed top-0 left-0 w-full z-10 backdrop-blur-md bg-black/80">
        <div className="flex max-w-7xl mx-auto justify-between items-center py-3 px-6 gap-4">
            {/* Logo skeleton */}
            <div className="flex-none mr-4 md:mr-12">
                <div className="flex items-center gap-2 py-1 pl-2 pr-3">
                    <div className="md:hidden">
                        <Skeleton className="w-[100px] h-[21px] rounded-md animate-pulse" />
                    </div>
                    <Skeleton className="hidden md:block w-[120px] h-[25px] rounded-md animate-pulse" />
                </div>
            </div>

            {/* Navigation skeleton */}
            <div className="flex-1 hidden md:flex justify-center gap-4">
                {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="w-20 h-8 rounded-md animate-pulse" />
                ))}
            </div>

            {/* Account skeleton */}
            <div className="flex-none ml-4 md:ml-12 flex items-center gap-2">
                <div className="md:hidden">
                    <Skeleton className="w-10 h-10 rounded-md animate-pulse" />
                </div>
                <Skeleton className="w-10 h-10 md:w-32 md:h-9 rounded-md animate-pulse" />
            </div>
        </div>
    </header>
);

const Header = () => {
    const { address } = useAccount();
    const [txDrawerOpen, setTxDrawerOpen] = useState(false);
    const publicClient = usePublicClient();
    const {
        pendingTransactions,
        actions: { updatePendingTransaction },
    } = usePendingTransactionsStore();

    // Function to refresh all pending transactions
    const refreshAllPendingTransactions = async () => {
        if (!address || !publicClient) return;

        try {
            const pendingTxs = Object.entries(pendingTransactions[address] || {}).filter(([, tx]) => tx.loading);

            if (pendingTxs.length === 0) {
                return;
            }

            // Process each pending transaction
            await Promise.all(
                pendingTxs.map(async ([hash, tx]) => {
                    try {
                        const receipt = await waitForTransactionReceipt(publicClient as any, {
                            confirmations: 1,
                            hash: hash as Address,
                            timeout: 30_000, // 30 seconds timeout
                        });

                        updatePendingTransaction(address, hash as Address, {
                            ...tx,
                            loading: false,
                            success: true,
                            error: null,
                        });
                    } catch (error) {
                        updatePendingTransaction(address, hash as Address, {
                            ...tx,
                            loading: false,
                            success: false,
                            error: error as Error,
                        });
                    }
                }),
            );
        } catch (error) {
            console.error("Error refreshing transactions:", error);
        }
    };

    const handleTransactionHistoryClick = async () => {
        await refreshAllPendingTransactions();
        setTxDrawerOpen(true);
    };

    return (
        <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container flex h-14 max-w-screen-2xl items-center justify-between">
                <div className="flex-none">
                    <Logo />
                </div>
                <div className="hidden md:flex flex-1 justify-center">
                    <Navigation />
                </div>
                <div className="flex items-center gap-2">
                    <appkit-button />
                    {address && (
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={handleTransactionHistoryClick}
                            className="h-9 w-9 text-zinc-400 hover:text-primary-button hover:bg-zinc-800"
                        >
                            <History className="h-5 w-5" />
                        </Button>
                    )}
                    <MobileMenu />
                </div>
            </div>

            {/* Transaction History Drawer */}
            <TransactionHistoryDrawer open={txDrawerOpen} onOpenChange={setTxDrawerOpen} address={address} />
        </header>
    );
};

export default Header;
