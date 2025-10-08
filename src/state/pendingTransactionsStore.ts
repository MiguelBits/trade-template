import deepMerge from "lodash.merge";
import { useEffect } from "react";
import { useAccount } from "wagmi";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { waitForTransactionReceipt } from "viem/actions";
import { Address } from "viem";
import { getClient } from "@wagmi/core";
import { config as wagmiConfig } from "@/config";

export enum TransactionType {
    SWAP = "SWAP",
    FARM = "FARM",
    POOL = "POOL",
    REWARD_CLAIM = "REWARD_CLAIM",
}

export interface TransactionInfo {
    title: string;
    description?: string;
    tokenA?: Address;
    tokenB?: Address;
    tokenASymbol?: string;
    tokenBSymbol?: string;
    tokenId?: string;
    type: TransactionType;
    suppressToast?: boolean;
}

export interface Transaction {
    data: TransactionInfo;
    success: boolean | null;
    loading: boolean;
    error: Error | null;
    processing?: boolean;
}

type PendingTransactions = Record<Address, Transaction>;

type UserTransactions = Record<Address, PendingTransactions>;

const MAX_TRANSACTIONS = 10;

interface UserState {
    transactions: any;
    pendingTransactions: UserTransactions;
    actions: {
        addPendingTransaction: (account: Address, hash: Address) => void;
        updatePendingTransaction: (account: Address, hash: Address, transaction: Transaction) => void;
        deletePendingTransaction: (account: Address, hash: Address) => void;
    };
}

export const usePendingTransactionsStore = create(
    persist<UserState>(
        (set, get) => ({
            transactions: {},
            pendingTransactions: {},
            actions: {
                addPendingTransaction: (account, hash) => {
                    const { pendingTransactions } = get();
                    const transactionKeys = pendingTransactions[account] ? Object.keys(pendingTransactions[account]) : [];

                    if (transactionKeys.length >= MAX_TRANSACTIONS) {
                        delete pendingTransactions[account][transactionKeys[0] as Address];
                    }

                    set({
                        pendingTransactions: {
                            ...get().pendingTransactions,
                            [account]: {
                                ...get().pendingTransactions[account],
                                [hash]: {
                                    data: {
                                        title: "Transaction Pending",
                                        type: TransactionType.SWAP,
                                    },
                                    loading: true,
                                    success: null,
                                    error: null,
                                },
                            },
                        },
                    });
                },
                updatePendingTransaction: (account, hash, transaction) =>
                    set({
                        pendingTransactions: {
                            ...get().pendingTransactions,
                            [account]: {
                                ...get().pendingTransactions[account],
                                [hash]: transaction,
                            },
                        },
                    }),
                deletePendingTransaction: (account, hash) => {
                    const { pendingTransactions } = get();
                    delete pendingTransactions[account][hash];
                    set({
                        pendingTransactions,
                    });
                },
            },
        }),
        {
            name: "pending-transactions-storage",
            merge(persistedState, currentState) {
                return deepMerge(currentState, persistedState);
            },
        },
    ),
);

export function usePendingTransactions() {
    const {
        pendingTransactions,
        actions: { updatePendingTransaction },
    } = usePendingTransactionsStore();

    const { address: account } = useAccount();

    useEffect(() => {
        const client = getClient(wagmiConfig);
        if (!account || !client) return;

        // Check for pending transactions
        const pendingTransactionsList = Object.entries(pendingTransactions[account as Address] || {}).filter(
            ([, transaction]) => transaction?.loading,
        );

        // Process each pending transaction
        for (const [txHash, transaction] of pendingTransactionsList) {
            // Skip if already processing this transaction
            if (transaction.processing) continue;

            // Mark as processing to avoid duplicate calls
            updatePendingTransaction(account, txHash as Address, {
                ...transaction,
                processing: true,
            });

            // Check transaction status
            waitForTransactionReceipt(client, {
                confirmations: 1,
                hash: txHash as Address,
                timeout: 60_000, // 60 seconds timeout
            })
                .then((receipt) => {
                    updatePendingTransaction(account, txHash as Address, {
                        ...transaction,
                        loading: false,
                        processing: false,
                        success: true,
                        error: null,
                    });
                })
                .catch((error) => {
                    updatePendingTransaction(account, txHash as Address, {
                        ...transaction,
                        loading: false,
                        processing: false,
                        success: false,
                        error,
                    });
                });
        }
    }, [pendingTransactions, updatePendingTransaction, account]);

    return pendingTransactions;
}
