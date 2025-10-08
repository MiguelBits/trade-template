import React from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils'; // Assuming you have a utility for class names

interface TokenAmountInputProps {
  value: string;
  onChange: (value: string) => void;
  onSetPercentage: (percentage: number) => void;
  onMax: () => void;
  balance: string; // Already formatted balance
  symbol: string;
  usdValue?: string; // Optional USD value display
  disabled?: boolean;
  loadingBalance?: boolean;
  invalid?: boolean;
  label?: string;
  placeholder?: string;
  className?: string;
}

export const TokenAmountInput: React.FC<TokenAmountInputProps> = ({
  value,
  onChange,
  onSetPercentage,
  onMax,
  balance,
  symbol,
  usdValue,
  disabled = false,
  loadingBalance = false,
  invalid = false,
  label = 'Enter Amount',
  placeholder = '0.0',
  className,
}) => {
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    // Allow empty string, numbers, and a single decimal point
    if (inputValue === '' || /^[0-9]*\.?[0-9]*$/.test(inputValue)) {
       // Prevent explicitly entering negative signs or values < 0
       if (inputValue === '-' || parseFloat(inputValue) < 0) {
           onChange('');
       } else {
           onChange(inputValue);
       }
    }
  };

  const balanceDisplay = loadingBalance ? <Skeleton className="h-4 w-20 inline-block" /> : balance;

  return (
    <div className={cn("grid gap-4 p-4 bg-zinc-900/50 rounded-lg border border-zinc-800/50", className)}>
      {/* Header Row: Label and Balance */}
      <div className="grid grid-cols-[1fr_auto] items-center gap-4">
        <Label htmlFor="amount-input" className="text-sm text-zinc-300 font-medium">
          {label}
        </Label>
        <div className="text-xs text-zinc-400 justify-self-end">
          Balance: {balanceDisplay} {symbol}
        </div>
      </div>

      {/* Input Row */}
      <div className="relative">
        <Input
          id="amount-input"
          type="text" // Use text type for better regex control
          inputMode="decimal" // Hint for mobile keyboards
          autoComplete="off"
          autoCorrect="off"
          pattern="^[0-9]*[.,]?[0-9]*$" // Pattern for numbers
          minLength={1}
          maxLength={79}
          spellCheck="false"
          value={value}
          onChange={handleInputChange}
          placeholder={placeholder}
          disabled={disabled}
          className={cn(
            "pr-16 pl-4 bg-zinc-800 border border-zinc-700 h-14 text-2xl rounded-md focus-visible:ring-offset-0 focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-zinc-600",
            invalid && "border-red-500 focus-visible:ring-red-500"
          )}
          style={{}} // Ensure no inline styles interfere
        />
        {/* Display selected token symbol inside input */}
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 text-base pointer-events-none">
          {symbol}
        </span>
      </div>

      {/* Buttons and Optional USD Value Row */}
      <div className="flex justify-between items-center mt-1">
         {/* Optional USD Value */}
         <div className="text-xs text-zinc-500">
             {usdValue ? `≈ $${usdValue}` : ''} 
         </div>

         {/* Percentage Buttons */}
         <div className="flex justify-end space-x-2">
          {[25, 50, 75].map((percentage) => (
            <Button
              key={percentage}
              variant="outline"
              size="sm"
              onClick={() => onSetPercentage(percentage)}
              disabled={disabled || loadingBalance || balance === '0' || balance === '0.0'} // Disable if no balance
              className="text-xs px-2.5 py-1 h-auto bg-zinc-700/50 border-zinc-700 hover:bg-zinc-700 text-zinc-300 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {percentage}%
            </Button>
          ))}
          <Button
            variant="outline"
            size="sm"
            onClick={onMax}
            disabled={disabled || loadingBalance || balance === '0' || balance === '0.0'} // Disable if no balance
            className="text-xs px-2.5 py-1 h-auto bg-zinc-700/50 border-zinc-700 hover:bg-zinc-700 text-zinc-300 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            MAX
          </Button>
        </div>
      </div>
      
      {/* Invalid Input Indicator */}
      {invalid && (
          <p className="text-xs text-red-500 text-right -mt-2">
             Insufficient balance
          </p>
      )}
    </div>
  );
}; 