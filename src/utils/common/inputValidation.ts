/**
 * Utility functions for input validation in the application
 */

/**
 * Validates if the input is a valid number format (only numbers and a single decimal point)
 * @param value The string value to validate
 * @returns True if the value is a valid number format
 */
export const isValidNumberFormat = (value: string): boolean => {
  const regex = /^[0-9]*\.?[0-9]*$/;
  return value === '' || regex.test(value);
};

/**
 * Validates if the input amount is a valid number and does not exceed the available balance
 * @param value The string value to validate
 * @param availableBalance The available balance as a string
 * @returns True if the value is valid and does not exceed the balance
 */
export const isValidAmount = (value: string): boolean => {
  if (!value) return false;
  const regex = /^[0-9]*\.?[0-9]*$/;
  return regex.test(value) && parseFloat(value) > 0;
};

/**
 * Ensures the input amount does not exceed the available balance
 * @param value The current input value
 * @param availableBalance The available balance as a string
 * @returns The validated value, capped at the available balance if necessary
 */
export const validateAmountWithBalance = (value: string, availableBalance: string): string => {
  // If empty or not a valid number format, return as is
  if (!value || !isValidNumberFormat(value)) return value;
  
  // Parse the values to numbers for comparison
  const numValue = parseFloat(value);
  const numBalance = parseFloat(availableBalance || '0');
  
  // If the value is greater than the balance, return the balance
  if (numValue > numBalance) {
    return availableBalance;
  }
  
  // Otherwise return the original value
  return value;
};

/**
 * Validates and formats numeric input for token amount fields
 * @param value The input value to validate
 * @param maxValue The maximum allowed value (usually the available balance)
 * @param onChange Callback function to update the state
 * @param enforceLimit Whether to enforce the maximum value limit
 */
export const handleNumericInputChange = (
  value: string,
  maxValue: string,
  onChange: (value: string) => void,
  enforceLimit: boolean = true
): void => {
  // Allow empty input
  if (value === "") {
    onChange("");
    return;
  }

  // Replace commas with periods for locales that use commas as decimal separators
  const sanitizedValue = value.replace(/,/g, ".");

  // Only allow numbers and a single decimal point
  const regex = /^[0-9]*\.?[0-9]*$/;
  if (!regex.test(sanitizedValue)) {
    return;
  }

  // Prevent multiple leading zeros
  if (sanitizedValue.startsWith("0") && sanitizedValue.length > 1 && !sanitizedValue.startsWith("0.")) {
    onChange(sanitizedValue.replace(/^0+/, "0"));
    return;
  }

  // Enforce maximum value if required
  if (enforceLimit && maxValue) {
    try {
      const numValue = parseFloat(sanitizedValue);
      const numMaxValue = parseFloat(maxValue);
      
      if (numValue > numMaxValue) {
        onChange(numMaxValue.toFixed(2));
        return;
      }
    } catch (error) {
      console.error("Error parsing numeric values:", error);
    }
  }

  onChange(sanitizedValue);
}; 