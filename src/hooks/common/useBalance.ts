import { useBalance as useWagmiBalance } from 'wagmi';
import { Address } from 'viem';
import { useMemo } from 'react';

/**
 * Custom hook to get token balance with formatted output
 * @param tokenAddress The token address to get balance for (undefined for native token)
 * @param account Optional account address (uses connected wallet if not provided)
 * @param enabled Optional enabled flag, default to true
 * @returns Object containing balance data
 */
export function useBalance(tokenAddress?: Address, account?: Address, enabled: boolean = true) {
  const { 
    data: balance, 
    isLoading, 
    isError, 
    refetch 
  } = useWagmiBalance({
    address: account,
    token: tokenAddress,
    query: {
      enabled: !!account && enabled,
    }
  });

  // Memoize the formatted balance and other values
  const { 
    formatted, 
    symbol, 
    decimals, 
    value 
  } = useMemo(() => {
    if (!balance) {
      return { 
        formatted: '0.00', 
        symbol: '', 
        decimals: undefined, 
        value: 0n 
      };
    }
    
    return {
      formatted: balance.formatted,
      symbol: balance.symbol,
      decimals: balance.decimals,
      value: balance.value
    };
  }, [balance]);

  return {
    formatted,
    symbol,
    decimals,
    value,
    balance,
    isLoading,
    isError,
    refetch
  };
} 