import React, { useMemo, useRef, useEffect, memo } from 'react';
import { Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import ErrorBoundary from './ErrorBoundary';

// Add a global registry to track shown toasts by transaction hash
const shownToastsRegistry = new Set<string>();

export type TransactionStatusProps = {
  isLoading?: boolean;
  isSuccess?: boolean;
  isError?: boolean;
  loadingText?: string;
  successText?: string;
  errorText?: string;
  className?: string;
  txHash?: string; // Add transaction hash to identify unique transactions
  showToast?: boolean; // Add option to control toast display
};

/**
 * TransactionStatus component displays the current status of a transaction
 * It shows loading, success, or error states with appropriate icons and messages
 * This component is optimized to prevent re-render loops
 */
const TransactionStatusInner: React.FC<TransactionStatusProps> = ({
  isLoading = false,
  isSuccess = false,
  isError = false,
  loadingText = 'Transaction in progress...',
  successText = 'Transaction successful',
  errorText = 'Transaction failed',
  className = '',
  txHash = '',
  showToast = true,
}) => {
  // Use a ref to track previous props to prevent unnecessary re-renders
  const prevPropsRef = useRef<TransactionStatusProps>({
    isLoading,
    isSuccess,
    isError,
    txHash,
  });
  
  // Track if this component instance has shown a toast
  const hasShownToastRef = useRef(false);
  
  // Determine the current status using memoization to avoid recalculating on every render
  const status = useMemo(() => {
    // Only update status if props have changed
    const hasChanged = 
      prevPropsRef.current.isLoading !== isLoading ||
      prevPropsRef.current.isSuccess !== isSuccess ||
      prevPropsRef.current.isError !== isError ||
      prevPropsRef.current.txHash !== txHash;
      
    if (!hasChanged) {
      // If props haven't changed, use the previous status calculation
      return prevPropsRef.current.isLoading ? 'loading' :
             prevPropsRef.current.isSuccess ? 'success' :
             prevPropsRef.current.isError ? 'error' : 'idle';
    }
    
    // Calculate new status
    if (isLoading) return 'loading';
    if (isSuccess) return 'success';
    if (isError) return 'error';
    return 'idle';
  }, [isLoading, isSuccess, isError, txHash]);
  
  // Update the ref when props change, but only after render
  useEffect(() => {
    // Use RAF to ensure this happens after render
    const rafId = requestAnimationFrame(() => {
      prevPropsRef.current = {
        isLoading,
        isSuccess,
        isError,
        txHash,
      };
    });
    
    return () => cancelAnimationFrame(rafId);
  }, [isLoading, isSuccess, isError, txHash]);
  
  // Don't render anything if there's no status to show
  if (status === 'idle') return null;
  
  return (
    <div className={cn('flex items-center gap-2 text-sm', className)}>
      {status === 'loading' && (
        <>
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          <span>{loadingText}</span>
        </>
      )}
      
      {status === 'success' && (
        <>
          <CheckCircle2 className="h-4 w-4 text-green-500" />
          <span className="text-green-500">{successText}</span>
        </>
      )}
      
      {status === 'error' && (
        <>
          <XCircle className="h-4 w-4 text-red-500" />
          <span className="text-red-500">{errorText}</span>
        </>
      )}
    </div>
  );
};

// Create a memoized version of the inner component
const MemoizedTransactionStatusInner = memo(TransactionStatusInner);

// Wrap the component with ErrorBoundary and memoize it to prevent unnecessary re-renders
const TransactionStatus: React.FC<TransactionStatusProps> = (props) => {
  return (
    <ErrorBoundary fallback={<div className="text-red-500 text-sm">Error displaying transaction status</div>}>
      <MemoizedTransactionStatusInner {...props} />
    </ErrorBoundary>
  );
};

// Export a memoized version of the component to optimize rendering performance
export default memo(TransactionStatus); 