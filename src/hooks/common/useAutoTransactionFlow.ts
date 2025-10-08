import { useCallback, useEffect, useState } from "react";
import { ApprovalState, ApprovalStateType } from "@/types/approve-state";

interface UseAutoTransactionFlowProps {
    approvalState: ApprovalStateType;
    approvalSubmitted: boolean;
    approvalCallback: () => Promise<any>;
    actionCallback: () => Promise<any>;
    onApprovalSubmitted?: () => void;
    onApprovalSuccess?: () => void;
    onActionSuccess?: () => void;
    onError?: (error: any) => void;
}

export function useAutoTransactionFlow({
    approvalState,
    approvalSubmitted,
    approvalCallback,
    actionCallback,
    onApprovalSubmitted,
    onApprovalSuccess,
    onActionSuccess,
    onError,
}: UseAutoTransactionFlowProps) {
    const [waitingForApprovalConfirmation, setWaitingForApprovalConfirmation] = useState(false);
    const [hasAttemptedAction, setHasAttemptedAction] = useState(false);

    // Handle approval and action in one function
    const handleApproveAndAction = useCallback(async () => {
        if (approvalState !== ApprovalState.APPROVED) {
            try {
                // Set waiting state to show user that action will happen automatically
                setWaitingForApprovalConfirmation(true);
                // Call onApprovalSubmitted to show user feedback
                onApprovalSubmitted?.();
                // Execute approval - don't wait for confirmation here
                // The action will be triggered automatically when approval is confirmed
                await approvalCallback();
            } catch (error) {
                console.error("Approval Failed:", error);
                setWaitingForApprovalConfirmation(false);
                onError?.(error);
            }
        } else {
            // If already approved, just execute action
            handleAction();
        }
    }, [approvalState, approvalCallback, onApprovalSubmitted, onError]);

    const handleAction = useCallback(async () => {
        setHasAttemptedAction(true);
        setWaitingForApprovalConfirmation(false);

        try {
            const result = await actionCallback();
            onActionSuccess?.();
            return result;
        } catch (error) {
            console.error("Action Failed:", error);
            onError?.(error);
            throw error;
        }
    }, [actionCallback, onActionSuccess, onError]);

    // Effect to automatically trigger action when approval is confirmed
    useEffect(() => {
        if (approvalState === ApprovalState.APPROVED && approvalSubmitted && waitingForApprovalConfirmation && !hasAttemptedAction) {
            // Small delay to ensure approval state is fully updated
            const timeoutId = setTimeout(() => {
                handleAction();
            }, 1000);

            return () => clearTimeout(timeoutId);
        }
    }, [approvalState, approvalSubmitted, waitingForApprovalConfirmation, hasAttemptedAction, handleAction]);

    // Reset states when approval state changes
    useEffect(() => {
        if (approvalState === ApprovalState.NOT_APPROVED) {
            setWaitingForApprovalConfirmation(false);
            setHasAttemptedAction(false);
        }
    }, [approvalState]);

    return {
        waitingForApprovalConfirmation,
        hasAttemptedAction,
        handleApproveAndAction,
        handleAction,
        setWaitingForApprovalConfirmation,
    };
}
