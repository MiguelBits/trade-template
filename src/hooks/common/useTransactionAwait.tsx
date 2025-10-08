import { ToastAction } from "@/components/ui/toast";
import { useToast } from "@/components/ui/use-toast";
import { TransactionInfo, usePendingTransactionsStore } from "@/state/pendingTransactionsStore";
import { ExternalLinkIcon } from "lucide-react";
import { useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAccount, useWaitForTransactionReceipt } from "wagmi";
import { Address } from "viem";
import { getExplorerUrl } from "@/utils/common/getExplorerUrl";

// Global registry to track shown toasts by transaction hash
const shownToastsRegistry = new Set<string>();

export const ViewTxOnExplorer = ({ hash }: { hash: Address | undefined }) =>
    hash ? (
        <ToastAction altText="View on explorer" asChild>
            <Link to={getExplorerUrl("tx", hash)} target={"_blank"} className="border-none gap-2 hover:bg-transparent hover:text-blue-400">
                View on explorer
                <ExternalLinkIcon size={16} />
            </Link>
        </ToastAction>
    ) : (
        <></>
    );

export function useTransactionAwait(hash: Address | undefined, transactionInfo: TransactionInfo, redirectPath?: string) {
    const { toast } = useToast();
    const navigate = useNavigate();
    const { address: account } = useAccount();
    
    // Use refs to track which toasts have been shown for this transaction
    const loadingToastShownRef = useRef(false);
    const errorToastShownRef = useRef(false);
    const successToastShownRef = useRef(false);
    
    // Reset refs when hash changes
    useEffect(() => {
        if (hash) {
            loadingToastShownRef.current = shownToastsRegistry.has(`${hash}-loading`);
            errorToastShownRef.current = shownToastsRegistry.has(`${hash}-error`);
            successToastShownRef.current = shownToastsRegistry.has(`${hash}-success`);
        } else {
            loadingToastShownRef.current = false;
            errorToastShownRef.current = false;
            successToastShownRef.current = false;
        }
    }, [hash]);

    const {
        actions: { addPendingTransaction, updatePendingTransaction },
    } = usePendingTransactionsStore();

    const { data, isError, isLoading, isSuccess } = useWaitForTransactionReceipt({
        hash,
    });

    useEffect(() => {
        if (isLoading && hash && account && !loadingToastShownRef.current) {
            // Mark this toast as shown
            loadingToastShownRef.current = true;
            shownToastsRegistry.add(`${hash}-loading`);
            
            toast({
                title: transactionInfo.title,
                description: transactionInfo.description || "Transaction was sent",
                action: <ViewTxOnExplorer hash={hash} />,
            });
            addPendingTransaction(account, hash);
            updatePendingTransaction(account, hash, { data: transactionInfo, loading: true, success: null, error: null });
        }
    }, [isLoading, hash, account, toast, transactionInfo, addPendingTransaction, updatePendingTransaction]);

    // Clear loading toast reference when transaction completes
    useEffect(() => {
        if ((isSuccess || isError) && hash && loadingToastShownRef.current) {
            // Clear the loading toast reference when the transaction completes
            loadingToastShownRef.current = false;
        }
    }, [isSuccess, isError, hash]);

    useEffect(() => {
        if (isError && hash && !errorToastShownRef.current) {
            // Mark this toast as shown
            errorToastShownRef.current = true;
            shownToastsRegistry.add(`${hash}-error`);
            
            toast({
                title: transactionInfo.title,
                description: transactionInfo.description || "Transaction failed",
                action: <ViewTxOnExplorer hash={hash} />,
                variant: "destructive",
            });
        }
    }, [hash, isError, toast, transactionInfo.description, transactionInfo.title]);

    useEffect(() => {
        if (isSuccess && hash && !successToastShownRef.current) {
            // Mark this toast as shown
            successToastShownRef.current = true;
            shownToastsRegistry.add(`${hash}-success`);
            
            // Skip showing the toast if suppressToast is true
            if (!(transactionInfo as any).suppressToast) {
                toast({
                    title: transactionInfo.title,
                    description: transactionInfo.description || "Transaction confirmed",
                    action: <ViewTxOnExplorer hash={hash} />,
                });
            }
            
            if (redirectPath) {
                navigate(redirectPath);
            }
        }
    }, [hash, isSuccess, navigate, redirectPath, toast, transactionInfo.description, transactionInfo.title, transactionInfo]);

    // Clean up old entries from the registry (after 10 minutes)
    useEffect(() => {
        const cleanupInterval = setInterval(() => {
            // This is a simple cleanup that doesn't actually remove old entries
            // In a real app, you'd want to store timestamps with the entries and remove old ones
            if (shownToastsRegistry.size > 100) {
                shownToastsRegistry.clear();
            }
        }, 10 * 60 * 1000); // 10 minutes
        
        return () => clearInterval(cleanupInterval);
    }, []);

    return {
        data,
        isError,
        isLoading,
        isSuccess,
    };
}
