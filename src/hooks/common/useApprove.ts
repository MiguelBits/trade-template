import { formatBalance } from "@/utils/common/formatBalance";
import { Currency, CurrencyAmount, Percent, Trade, TradeType } from "@cryptoalgebra/satsuma-sdk";
import { useNeedAllowance } from "./useNeedAllowance";
import { ApprovalState, ApprovalStateType } from "@/types/approve-state";
import { useMemo, useState, useCallback } from "react";
import { useSimulateContract, useWriteContract } from "wagmi";
import { ALGEBRA_ROUTER } from "@/constants/addresses";
import { useTransactionAwait } from "./useTransactionAwait";
import { TransactionType } from "@/state/pendingTransactionsStore";
import { Address, erc20Abi } from "viem";

// Maximum uint256 value for unlimited approvals
const MAX_UINT256 = BigInt("0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff");

export function useApprove(amountToApprove: CurrencyAmount<Currency> | undefined, spender: Address) {
    const [pendingApproval, setPendingApproval] = useState<boolean>(false);
    const [approvalSubmitted, setApprovalSubmitted] = useState<boolean>(false);

    const token = amountToApprove?.currency?.isToken ? amountToApprove.currency : undefined;
    const needAllowance = useNeedAllowance(token, amountToApprove, spender);

    const approvalState: ApprovalStateType = useMemo(() => {
        if (!amountToApprove || !spender) return ApprovalState.UNKNOWN;
        if (amountToApprove.currency.isNative) return ApprovalState.APPROVED;
        if (pendingApproval) return ApprovalState.PENDING;

        return needAllowance ? ApprovalState.NOT_APPROVED : ApprovalState.APPROVED;
    }, [amountToApprove, needAllowance, spender, pendingApproval]);

    const { data } = useSimulateContract({
        address: amountToApprove ? (amountToApprove.currency.wrapped.address as Address) : undefined,
        abi: erc20Abi,
        functionName: "approve",
        args: [
            spender,
            // Use MAX_UINT256 for unlimited approvals
            MAX_UINT256,
        ] as [Address, bigint],
    });

    const { data: approvalData, writeContractAsync: approve } = useWriteContract();

    const { isLoading, isSuccess } = useTransactionAwait(approvalData, {
        title: `Approve ${amountToApprove?.currency.symbol}`,
        description: `Approving ${amountToApprove?.currency.symbol} for trading`,
        tokenA: token?.address as Address,
        type: TransactionType.SWAP,
    });

    // Reset approval submitted state when token changes
    useMemo(() => {
        if (token?.address) {
            setApprovalSubmitted(false);
        }
    }, [token?.address]);

    // Update pending approval state based on loading state
    useMemo(() => {
        if (isLoading) {
            setPendingApproval(true);
        } else if (isSuccess) {
            setPendingApproval(false);
            setApprovalSubmitted(true);
        }
    }, [isLoading, isSuccess]);

    const approvalCallback = useCallback(async () => {
        if (!data?.request) return;

        setPendingApproval(true);
        try {
            const hash = await approve(data.request);
            return hash;
        } catch (error) {
            setPendingApproval(false);
            throw error;
        }
    }, [approve, data]);

    return {
        approvalState: isSuccess ? ApprovalState.APPROVED : approvalState,
        approvalCallback,
        approvalSubmitted,
        pendingApproval,
    };
}

export function useApproveCallbackFromTrade(trade: Trade<Currency, Currency, TradeType> | undefined, allowedSlippage: Percent) {
    const amountToApprove = useMemo(
        () => (trade && trade.inputAmount.currency.isToken ? trade.maximumAmountIn(allowedSlippage) : undefined),
        [trade, allowedSlippage],
    );
    return useApprove(amountToApprove, ALGEBRA_ROUTER);
}
