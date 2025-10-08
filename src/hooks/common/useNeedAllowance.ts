import { Currency, CurrencyAmount } from "@cryptoalgebra/satsuma-sdk";
import { erc20Abi } from "viem";
import { useAccount, useReadContract } from "wagmi";
import { Address } from "viem";
import { useMemo } from "react";

// Maximum uint256 value for unlimited approvals
const MAX_UINT256 = BigInt("0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff");
// Threshold for considering an approval as "unlimited" (slightly less than MAX_UINT256)
const UNLIMITED_THRESHOLD = MAX_UINT256 - BigInt("1000000000000000000000000000000000000000");

export function useNeedAllowance(currency: Currency | null | undefined, amount: CurrencyAmount<Currency> | undefined, spender: Address | undefined) {
    const { address: account } = useAccount();

    const { data: allowance, refetch: refetchAllowance } = useReadContract({
        address: currency?.wrapped.address as Address,
        abi: erc20Abi,
        functionName: "allowance",
        args: account && spender && [account, spender],
        query: {
            enabled: Boolean(account && spender && currency?.wrapped.address),
        },
    });

    // Check if we have an unlimited allowance
    const hasUnlimitedAllowance = useMemo(() => {
        return typeof allowance === "bigint" && allowance > 0n && allowance >= UNLIMITED_THRESHOLD;
    }, [allowance]);

    // Determine if approval is needed
    return useMemo(() => {
        // If native currency, no approval needed
        if (currency?.isNative) return false;

        // If we have unlimited allowance, no approval needed
        if (hasUnlimitedAllowance) return false;

        // If we have no amount or no allowance data, assume approval is needed
        if (!amount || typeof allowance !== "bigint") return true;

        // Check if current allowance is sufficient
        return amount.greaterThan(allowance.toString());
    }, [currency, amount, allowance, hasUnlimitedAllowance]);
}
