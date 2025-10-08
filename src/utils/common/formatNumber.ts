// src/utils/common/formatNumber.ts

interface FormatNumberOptions extends Intl.NumberFormatOptions {
    // Add any custom options if needed in the future
}

/**
 * Formats a number string or number into a localized string representation.
 * Handles potential NaN inputs gracefully.
 *
 * @param value The number or string to format.
 * @param options Intl.NumberFormatOptions for customization (e.g., maximumFractionDigits).
 * @returns The formatted string, or an empty string/placeholder if input is invalid.
 */
export const formatNumber = (
    value: string | number | undefined | null,
    options?: FormatNumberOptions
): string => {
    if (value === null || value === undefined) {
        return "0"; // Or return '-' or '' depending on desired display for null/undefined
    }

    const num = typeof value === 'string' ? parseFloat(value) : value;

    if (isNaN(num)) {
        return "0"; // Or return '-' or 'Invalid Number'
    }

    try {
        return num.toLocaleString('en-US', {
            maximumFractionDigits: 2, // Default max digits
            ...options, // Allow overriding defaults
        });
    } catch (error) {
        console.error("Error formatting number:", error);
        return num.toString(); // Fallback to basic string conversion
    }
}; 