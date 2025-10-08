import { formatCurrency } from './formatCurrency';

export function formatBalance(formattedBalance: string) {
    const balanceNum = Number(formattedBalance);

    if (formattedBalance === '0') return '0';

    if (balanceNum < 0.001) return '<0.001';

    const formattedBalanceNum = Math.floor(balanceNum * 1000) / 1000;

    return formatCurrency.format(formattedBalanceNum);
}

/**
 * Formats a balance with commas as thousand separators and 2 decimal places
 * Example: 2037.123456 -> 2,037.12
 */
export function formatBalanceWithCommas(formattedBalance: string) {
    const balanceNum = Number(formattedBalance);

    if (formattedBalance === '0') return '0.00';

    if (balanceNum < 0.01) return '<0.01';

    // Format with commas as thousand separators and 2 decimal places
    return new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(balanceNum);
}
