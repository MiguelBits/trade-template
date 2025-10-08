import * as React from "react"

import { cn } from "@/lib/utils"

const inputRegex = RegExp(`^\\d*(?:\\\\[.])?\\d*$`);
export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  onUserInput?: (value: string) => void;
  maxDecimals?: number;
  selectTextOnFocus?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, onUserInput, maxDecimals = 18, ...props }, ref) => {
    // Add ref for focusing
    const innerRef = React.useRef<HTMLInputElement>(null);
    const combinedRef = (node: HTMLInputElement) => {
      // Update both refs
      innerRef.current = node;
      if (typeof ref === 'function') {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    };

    // Keep track of selection to restore it after changes
    const [selection, setSelection] = React.useState<{start: number | null, end: number | null}>({
      start: null,
      end: null
    });
    
    // Track whether we're actively editing to prevent focus loss
    const isEditingRef = React.useRef(false);

    // Handle input changes with better focus management
    const handleChange = React.useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
      // Mark that we're actively editing
      isEditingRef.current = true;
      
      // Save current selection
      const currentStart = e.target.selectionStart;
      const currentEnd = e.target.selectionEnd;
      
      // Basic validation without trying to be too clever
      let value = e.target.value.replace(/,/g, ".")
      value = value.indexOf(".") >= 0 ? value.slice(0, value.indexOf(".") + maxDecimals + 1) : value
      
      // Pass through to onUserInput if valid
      if (value === "" || inputRegex.test(value.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))) {
        onUserInput && onUserInput(value)
        
        // Adjust selection position if needed (most often just maintain current position)
        setSelection({
          start: currentStart,
          end: currentEnd
        });
      }
      
      // Set a timeout to clear the editing flag
      setTimeout(() => {
        isEditingRef.current = false;
      }, 100);
    }, [maxDecimals, onUserInput]);

    // Restore selection/cursor position after update with improved timing
    React.useEffect(() => {
      if (!isEditingRef.current) return;
      
      const input = innerRef.current;
      if (input && selection.start !== null && selection.end !== null) {
        // Use requestAnimationFrame for better timing with React's render cycle
        requestAnimationFrame(() => {
          if (document.activeElement === input) {
            try {
              input.setSelectionRange(selection.start, selection.end);
            } catch (e) {
              // Ignore errors that might occur if input is no longer in the DOM
            }
          }
        });
      }
    }, [selection]);
    
    // Add focus handler to ensure we clear any pending operations
    const handleFocus = React.useCallback((e: React.FocusEvent<HTMLInputElement>) => {
      if (props.onFocus) {
        props.onFocus(e);
      }
      
      // When gaining focus, ensure we're ready for editing
      isEditingRef.current = true;
      
      // Select entire content on focus if requested via props
      if (props.selectTextOnFocus) {
        e.target.select();
      }
    }, [props]);

    return (
      <input
        type={type}
        className={cn(
          "flex h-10 w-full rounded-md border border-zinc-800 bg-transparent px-3 py-2 text-sm text-zinc-300 ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-700 focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={combinedRef}
        onChange={handleChange}
        onFocus={handleFocus}
        inputMode={'decimal'}
        pattern="^[0-9]*[.,]?[0-9]*$"
        minLength={1}
        maxLength={100}
        spellCheck="false"
        autoComplete="off"
        autoCorrect="off"
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
