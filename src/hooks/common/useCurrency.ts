import { Address } from "viem";
import { Currency, ExtendedNative, ADDRESS_ZERO, Token } from "@cryptoalgebra/satsuma-sdk";
import { DEFAULT_CHAIN_ID, DEFAULT_NATIVE_NAME, DEFAULT_NATIVE_SYMBOL } from "@/constants/default-chain-id";
import { useAlgebraToken } from "./useAlgebraToken";
import { WRAPPED } from "@/constants/tokens";

export function useCurrency(address: Address | undefined, withNative?: boolean): Currency | ExtendedNative | undefined {
    const wnativeAddress = WRAPPED[DEFAULT_CHAIN_ID]?.address.toLowerCase();
    const isWNative = wnativeAddress && address?.toLowerCase() === wnativeAddress;
    const isNative = address === ADDRESS_ZERO;

    // Use useAlgebraToken hook to fetch token data
    // For native/WNative, we still might need the wrapped token info
    const tokenAddressForHook = isNative ? ADDRESS_ZERO : address;
    const token = useAlgebraToken(tokenAddressForHook);

    // Get the native currency representation
    const extendedEther = ExtendedNative.onChain(DEFAULT_CHAIN_ID, DEFAULT_NATIVE_SYMBOL, DEFAULT_NATIVE_NAME);

    // Determine what to return based on withNative flag and token type
    if (withNative) {
        if (isNative) {
            return extendedEther; // Return native currency if address is ZERO
        } else if (isWNative) {
            // If it's WNative and we want native representation, return native
            // BUT, if the hook returned a valid WETH token, prefer that symbol
            // This addresses the display issue - prioritize WETH symbol if available
            return token instanceof Token ? token : extendedEther;
        } else {
            return token; // Return the fetched ERC20 token
        }
    } else {
        // Original logic when withNative is false
        if (isWNative) {
            // Ensure we return the actual wrapped token object if found
            return token instanceof Token ? token : extendedEther.wrapped;
        } else if (isNative) {
            return extendedEther; // Return native currency
        } else {
            return token; // Return the fetched ERC20 token
        }
    }
}
