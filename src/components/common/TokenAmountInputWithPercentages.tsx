import React, { useState, useCallback, ChangeEvent, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatUnits, parseUnits } from "viem";
import { isETHorWETH } from "@/utils/common/formatETH"; // Import the check function
// Removed formatAmount import as we are reverting to a more precise display
// import { formatAmount } from '@/utils/common';

// Assuming you have a dynamic icon component or mapping
import ThirdfyIcon from "@/components/icons/ThirdfyIcon";
import O33Icon from "@/components/icons/O33Icon";
import NewXTFYIcon from "@/components/icons/NewXTFYIcon";
import NewO33Icon from "@/components/icons/NewO33Icon";

interface TokenAmountInputWithPercentagesProps {
    value: string;
    onChange: (value: string) => void;
    availableBalance: string | undefined; // Expecting a raw, unformatted number string (like from formatUnits without rounding)
    tokenSymbol: string;
    tokenDecimals: number; // Still require it, but will add default below
    onMaxClick?: () => void;
    disabled?: boolean;
    id?: string;
    placeholder?: string;
    className?: string;
    inputClassName?: string;
    buttonClassName?: string;
    // Display precision is now dynamic based on token
    // inputPrecision remains separate
    inputPrecision?: number;
}

// Helper component to render the correct icon based on symbol
const TokenIcon = ({ symbol }: { symbol: string }) => {
    if (symbol === "veSUMA") {
        return <NewXTFYIcon size="sm" className="rounded-full border-0 outline-none shadow-none" />;
    }
    if (symbol === "o33" || symbol === "s33") {
        return <NewO33Icon size="sm" className="rounded-full border-0 outline-none shadow-none" />;
    }
    if (symbol === "SUMA") {
        return <ThirdfyIcon variant="TFY" size="sm" />;
    }
    // Add more token symbols as needed
    return null; // Or a default icon
};

const TokenAmountInputWithPercentages: React.FC<TokenAmountInputWithPercentagesProps> = ({
    value,
    onChange,
    availableBalance, // This is the full precision string from formatUnits
    tokenSymbol,
    tokenDecimals,
    onMaxClick,
    disabled = false,
    id,
    placeholder = "Enter Amount",
    className,
    inputClassName,
    buttonClassName,
    // displayPrecision prop removed, determined dynamically
    inputPrecision = 2, // Default input precision
}) => {
    // Use 18 as default decimals if not provided, but log a warning
    const effectiveDecimals = tokenDecimals ?? 18;
    if (tokenDecimals === undefined) {
        console.warn(
            `TokenAmountInputWithPercentages: tokenDecimals prop not provided for symbol ${tokenSymbol}. Defaulting to 18. Please pass explicitly.`,
        );
    }

    const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
        const rawValue = e.target.value;
        // Remove non-digit characters except for the first decimal point
        let numericString = rawValue.replace(/[^\d.]/g, "");
        const decimalParts = numericString.split(".");
        if (decimalParts.length > 2) {
            // If more than one decimal point, keep only the first part and the part after the first decimal
            numericString = decimalParts[0] + "." + decimalParts.slice(1).join("");
        }

        // Prevent more decimals than allowed
        if (decimalParts.length === 2 && decimalParts[1].length > effectiveDecimals) {
            numericString = decimalParts[0] + "." + decimalParts[1].substring(0, effectiveDecimals);
        }

        // Pass the sanitized, unformatted numeric string to the parent
        onChange(numericString);
    };

    // Formatter for the balance display with dynamic precision
    const formatBalanceForDisplay = useCallback((balanceStr: string | undefined, symbol: string): string => {
        if (balanceStr === undefined || balanceStr === null || balanceStr === "" || isNaN(Number(balanceStr))) return Number(0).toFixed(2); // Default to 0.00
        try {
            const balanceNum = parseFloat(balanceStr);
            const maxDecimals = isETHorWETH(symbol) ? 4 : 2; // Dynamic precision

            // Use toLocaleString for comma separation and control decimals
            return balanceNum.toLocaleString("en-US", {
                minimumFractionDigits: 2, // Always show at least 2 decimals
                maximumFractionDigits: maxDecimals, // Apply dynamic precision
            });
        } catch (error) {
            console.error("Error formatting balance for display:", error);
            return Number(0).toFixed(2); // Fallback display
        }
    }, []); // Removed displayPrecision from dependencies

    // Pass tokenSymbol to the formatter
    const displayBalance = formatBalanceForDisplay(availableBalance, tokenSymbol);

    const handlePercentageClick = useCallback(
        (percentage: number) => {
            const currentDecimals = effectiveDecimals;

            if (
                !availableBalance ||
                isNaN(Number(availableBalance)) ||
                Number(availableBalance) <= 0 ||
                currentDecimals === undefined ||
                isNaN(Number(currentDecimals))
            ) {
                onChange("0");
                return;
            }

            try {
                const balanceStr = availableBalance;
                // Calculate the percentage correctly (10% = 0.1, 50% = 0.5)
                const balanceNum = Number(balanceStr);
                const calculatedAmount = balanceNum * (percentage / 100);

                // Format the result with the correct number of decimal places
                const formattedAmount = calculatedAmount.toFixed(currentDecimals);

                // Remove trailing zeros after decimal point
                const cleanAmount = formattedAmount.replace(/\.?0+$/, "");

                onChange(cleanAmount);

                if (percentage === 100 && onMaxClick) {
                    onMaxClick();
                }
            } catch (error) {
                console.error("Error calculating percentage:", error);
                // Fallback: Try setting MAX on error if possible, using the raw balance
                if (availableBalance && /^\d*\.?\d*$/.test(availableBalance)) {
                    onChange(availableBalance); // Set the raw available balance
                } else {
                    onChange("0");
                }
            }
        },
        [availableBalance, effectiveDecimals, onChange, onMaxClick],
    );

    const canUsePercentageButtons = !disabled && availableBalance && !isNaN(Number(availableBalance)) && Number(availableBalance) > 0;

    // Format the input value for display with commas AND dynamic decimal truncation
    const formatInputValueForDisplay = (numericString: string): string => {
        if (numericString === null || numericString === undefined || numericString === "") return "";

        const displayDecimals = isETHorWETH(tokenSymbol) ? 4 : inputPrecision;

        const endsWithDecimal = numericString.endsWith(".") && numericString.indexOf(".") === numericString.length - 1;
        const parts = numericString.split(".");
        const integerPart = parts[0];
        let decimalPart = parts[1];

        let formattedInteger = "";
        try {
            if (integerPart === "" && decimalPart !== undefined) {
                formattedInteger = "0";
            } else if (integerPart === "" && endsWithDecimal) {
                // Handle case where user just typed "."
                formattedInteger = "0";
            } else if (integerPart !== "") {
                formattedInteger = Number(integerPart).toLocaleString("en-US");
            }
            // If the original input was just "0" or "", keep it that way unless a decimal is added
            if (numericString === "0" || numericString === "") {
                if (!endsWithDecimal && decimalPart === undefined) return numericString;
            }
        } catch (error) {
            console.error("Error formatting integer part:", error);
            formattedInteger = integerPart || "0"; // Fallback, ensure not empty if decimal exists
        }

        let result = formattedInteger;
        if (decimalPart !== undefined) {
            // Truncate the decimal part based on display rules
            const truncatedDecimal = decimalPart.substring(0, displayDecimals);
            if (truncatedDecimal.length > 0) {
                result += "." + truncatedDecimal;
            }
            // If displayDecimals is 0, we don't add the point or decimals
        } else if (endsWithDecimal && displayDecimals > 0) {
            // Re-add the trailing decimal if it was there and display allows decimals
            result += ".";
        }

        return result;
    };

    // Memoize the formatted display value
    const displayValue = useMemo(() => formatInputValueForDisplay(value), [value]);

    return (
        <div className={cn("flex flex-col w-full", className)}>
            {" "}
            {/* Ensure takes full width */}
            {/* Input Section */}
            <div className="bg-zinc-900 rounded-lg p-3 sm:p-4 border border-zinc-800 focus-within:border-primary transition-colors">
                {" "}
                {/* Adjusted padding */}
                {/* Top Row: Label and Balance */}
                <div className="flex justify-between items-center mb-2">
                    {/* Mobile: Show Icon | Desktop: Show Label */}
                    <div className="flex items-center min-w-0 mr-2">
                        {" "}
                        {/* Added min-w-0 and mr-2 */}
                        {/* Mobile Icon */}
                        <div className="sm:hidden flex-shrink-0">
                            <TokenIcon symbol={tokenSymbol} />
                        </div>
                        {/* Desktop Label */}
                        <div className="hidden sm:block flex-shrink-0">
                            <label htmlFor={id} className="text-sm font-medium text-zinc-400">
                                {placeholder}
                            </label>
                        </div>
                    </div>
                    <span className="text-xs text-zinc-500 whitespace-nowrap ml-auto">
                        {" "}
                        {/* Use ml-auto to push to the right */}
                        Balance: {displayBalance} {tokenSymbol}
                    </span>
                </div>
                {/* Bottom Row: Icon, Input */}
                <div className="flex items-center space-x-2">
                    {" "}
                    {/* Added space-x-2 */}
                    {/* Desktop: Show Icon */}
                    <div className="hidden sm:flex items-center flex-shrink-0">
                        <TokenIcon symbol={tokenSymbol} />
                    </div>
                    <Input
                        id={id}
                        type="text"
                        inputMode="decimal"
                        pattern="^[0-9]*[.,]?[0-9]*$"
                        value={displayValue}
                        onChange={handleInputChange}
                        placeholder="0.0"
                        disabled={disabled}
                        className={cn(
                            "bg-transparent border-none text-white placeholder:text-zinc-500 text-xl h-auto p-0 focus-visible:ring-0 focus-visible:ring-offset-0 w-full flex-1", // Use text-xl for consistency
                            inputClassName,
                        )}
                    />
                </div>
            </div>
            {/* Percentage Buttons */}
            <div className="flex items-center justify-end space-x-2 mt-2">
                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={() => handlePercentageClick(10)}
                        disabled={!canUsePercentageButtons}
                        className={`px-3 py-1 text-xs font-medium ${canUsePercentageButtons ? "bg-zinc-800 hover:bg-zinc-700 text-primary-button" : "bg-zinc-900 text-zinc-600 cursor-not-allowed"} rounded-md transition-colors`}
                    >
                        10%
                    </button>
                    <button
                        type="button"
                        onClick={() => handlePercentageClick(50)}
                        disabled={!canUsePercentageButtons}
                        className={`px-3 py-1 text-xs font-medium ${canUsePercentageButtons ? "bg-zinc-800 hover:bg-zinc-700 text-primary-button" : "bg-zinc-900 text-zinc-600 cursor-not-allowed"} rounded-md transition-colors`}
                    >
                        50%
                    </button>
                    <button
                        type="button"
                        onClick={() => handlePercentageClick(100)}
                        disabled={!canUsePercentageButtons}
                        className={`px-3 py-1 text-xs font-medium ${canUsePercentageButtons ? "bg-zinc-800 hover:bg-zinc-700 text-primary-button" : "bg-zinc-900 text-zinc-600 cursor-not-allowed"} rounded-md transition-colors`}
                    >
                        Max
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TokenAmountInputWithPercentages;
