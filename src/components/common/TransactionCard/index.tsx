import { useCurrency } from "@/hooks/common/useCurrency";
import { truncateHash } from "@/utils/common/truncateHash";
import { Address } from "viem";
import TokenLogo from "../TokenLogo";
import { Check, ExternalLinkIcon, X, FileText, ArrowRightLeft, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";
import { Transaction, TransactionType, usePendingTransactionsStore } from "@/state/pendingTransactionsStore";
import Loader from "../Loader";
import { FarmingPositionImg } from "@/components/farming/FarmingPositionImg";
import { getExplorerUrl } from "@/utils/common/getExplorerUrl";
import { useAccount } from "wagmi";
import { waitForTransactionReceipt } from "viem/actions";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { config as wagmiConfig } from "@/config";
import { getClient } from "@wagmi/core";
import NewXTFYIcon from "@/components/icons/NewXTFYIcon";
import NewO33Icon from "@/components/icons/NewO33Icon";

export const TransactionCard = ({ hash, transaction }: { hash: Address; transaction: Transaction }) => {
    const currencyA = useCurrency(transaction.data.tokenA, true);
    const currencyB = useCurrency(transaction.data.tokenB, true);
    const { address: account } = useAccount();
    const {
        actions: { updatePendingTransaction },
    } = usePendingTransactionsStore();
    const [isRefreshing, setIsRefreshing] = useState(false);

    const txType = transaction.data.type;
    const tokenASymbol = transaction.data.tokenASymbol;
    const tokenBSymbol = transaction.data.tokenBSymbol;

    // Function to manually check transaction status
    const checkTransactionStatus = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        const client = getClient(wagmiConfig);
        if (!account || !client || isRefreshing) return;

        setIsRefreshing(true);

        try {
            const receipt = await waitForTransactionReceipt(client, {
                confirmations: 1,
                hash: hash,
                timeout: 30_000, // 30 seconds timeout
            });

            updatePendingTransaction(account, hash, {
                ...transaction,
                loading: false,
                success: true,
                error: null,
            });
        } catch (error) {
            updatePendingTransaction(account, hash, {
                ...transaction,
                loading: false,
                success: false,
                error: error as Error,
            });
        } finally {
            setIsRefreshing(false);
        }
    };

    return (
        <Link to={getExplorerUrl("tx", hash)} target={"_blank"}>
            <li
                className="flex group h-16 justify-between items-center gap-4 w-full bg-card/20 rounded-xl p-4 border border-card-border/10 hover:border-card-border/30 hover:bg-card/30 transition-all duration-200"
                key={hash}
            >
                {txType === TransactionType.FARM && transaction.data.tokenId ? (
                    <FarmingPositionImg positionId={BigInt(transaction.data.tokenId)} size={10} />
                ) : tokenBSymbol && tokenASymbol ? (
                    <div className="w-[36px] relative">
                        {tokenASymbol === "veSUMA" ? (
                            <NewXTFYIcon size={28} className="absolute bottom-0 translate-y-1/4" />
                        ) : tokenASymbol === "o33" || tokenASymbol === "s33" ? (
                            <NewO33Icon size={28} className="absolute bottom-0 translate-y-1/4" />
                        ) : (
                            currencyA && <TokenLogo className="absolute bottom-0 translate-y-1/4" token={currencyA} size={28} />
                        )}
                        {tokenBSymbol === "veSUMA" ? (
                            <NewXTFYIcon size={28} className="absolute top-0 left-3 -translate-y-1/4" />
                        ) : tokenBSymbol === "o33" || tokenBSymbol === "s33" ? (
                            <NewO33Icon size={28} className="absolute top-0 left-3 -translate-y-1/4" />
                        ) : (
                            currencyB && <TokenLogo className="absolute top-0 left-3 -translate-y-1/4" token={currencyB} size={28} />
                        )}
                    </div>
                ) : tokenASymbol ? (
                    tokenASymbol === "veSUMA" ? (
                        <NewXTFYIcon size={40} />
                    ) : tokenASymbol === "o33" || tokenASymbol === "s33" ? (
                        <NewO33Icon size={40} />
                    ) : (
                        currencyA && <TokenLogo token={currencyA} size={40} />
                    )
                ) : txType === TransactionType.SWAP ? (
                    <div className="w-10 h-10 flex items-center justify-center bg-blue-500/10 rounded-full">
                        <ArrowRightLeft className="text-blue-400" size={20} />
                    </div>
                ) : (
                    <div className="w-10 h-10 flex items-center justify-center bg-zinc-800/50 rounded-full">
                        <FileText className="text-zinc-400" size={20} />
                    </div>
                )}
                <div className="flex flex-col mr-auto">
                    <span className="text-xs text-zinc-400">{transaction.data.title}</span>
                    {currencyB && currencyA ? (
                        <span className="text-sm font-medium">
                            {currencyA.symbol} / {currencyB.symbol}
                        </span>
                    ) : currencyA ? (
                        <span className="text-sm font-medium">{currencyA.symbol}</span>
                    ) : transaction.data.tokenId ? (
                        <span className="text-sm font-medium">Position #{transaction.data.tokenId}</span>
                    ) : (
                        <span className="text-sm font-medium">{truncateHash(hash as Address)}</span>
                    )}
                </div>
                {transaction.loading ? (
                    <div className="flex gap-2">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 group-hover:hidden"
                            onClick={checkTransactionStatus}
                            disabled={isRefreshing}
                        >
                            {isRefreshing ? <Loader size={16} /> : <RefreshCw size={16} />}
                        </Button>
                        <Loader className="group-hover:hidden" size={20} />
                    </div>
                ) : transaction.success ? (
                    <Check className="text-blue-400 group-hover:hidden" size={18} />
                ) : (
                    transaction.error && <X className="text-red-500 group-hover:hidden" size={18} />
                )}
                <ExternalLinkIcon className="hidden group-hover:block text-zinc-400" size={18} />
            </li>
        </Link>
    );
};
