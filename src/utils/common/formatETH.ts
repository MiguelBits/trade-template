/**
 * Formats ETH/WETH balances with 4 decimal places like Uniswap
 *
 * @param value - The ETH/WETH value to format
 * @param isWeth - Whether the token is WETH or ETH (handled the same)
 * @returns Formatted ETH/WETH balance string
 */
export function formatETH(value: string | number | null | undefined): string {
    // Handle null/undefined
    if (value === null || value === undefined) return "0.0000";

    // Convert to number if it's a string
    const numValue = typeof value === "string" ? parseFloat(value) : value;

    // Handle special cases
    if (numValue === 0) return "0.0000";
    if (isNaN(numValue)) return "0.0000";

    // Very small values (less than 0.0001) show as < 0.0001
    if (numValue < 0.0001) return "< 0.0001";

    // Format with 4 decimal places for ETH/WETH (Uniswap style)
    return numValue.toLocaleString("en-US", {
        minimumFractionDigits: 4,
        maximumFractionDigits: 4,
    });
}

/**
 * Formats ETH/WETH values with commas as thousand separators and 4 decimal places
 * For use in tables and other UI components
 *
 * @param value - The ETH/WETH value to format
 * @returns Formatted ETH/WETH balance string with thousand separators
 */
export function formatETHWithCommas(value: string | number | null | undefined): string {
    // Handle null/undefined
    if (value === null || value === undefined) return "0.0000";

    // Convert to number if it's a string
    const numValue = typeof value === "string" ? parseFloat(value) : value;

    // Handle special cases
    if (numValue === 0) return "0.0000";
    if (isNaN(numValue)) return "0.0000";

    // Very small values (less than 0.0001) show as < 0.0001
    if (numValue < 0.0001) return "< 0.0001";

    // Format with commas for thousands and 4 decimal places
    return numValue.toLocaleString("en-US", {
        minimumFractionDigits: 4,
        maximumFractionDigits: 4,
    });
}

/**
 * Utility to determine if a token is ETH or WETH by symbol
 *
 * @param symbol - The token symbol
 * @returns Boolean indicating if the token is ETH or WETH
 */
export function isETHorWETH(symbol?: string): boolean {
    if (!symbol) return false;
    const upperSymbol = symbol.toUpperCase();
    return upperSymbol === "ETH" || upperSymbol === "WETH" || upperSymbol === "CBTC" || upperSymbol === "WCBTC";
}
