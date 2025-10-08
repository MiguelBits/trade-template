// Inspired by react-hot-toast library
import * as React from "react";

import type { ToastActionElement, ToastProps } from "@/components/ui/toast";

const TOAST_LIMIT = 1;
const TOAST_REMOVE_DELAY = 1000000;

// Add a registry to track recent toast messages to prevent duplicates
const recentToastsRegistry = new Map<string, number>();
const TOAST_DEDUPLICATION_WINDOW = 3000; // 3 seconds

// Helper to generate a unique key for a toast based on its content
const generateToastKey = (title?: React.ReactNode, description?: React.ReactNode) => {
    return `${title?.toString()}-${description?.toString()}`;
};

// Helper to check if a toast with similar content was recently shown
const wasRecentlyShown = (title?: React.ReactNode, description?: React.ReactNode): boolean => {
    const key = generateToastKey(title, description);
    const lastShown = recentToastsRegistry.get(key);

    if (lastShown && Date.now() - lastShown < TOAST_DEDUPLICATION_WINDOW) {
        return true;
    }

    // Update the registry with the current timestamp
    recentToastsRegistry.set(key, Date.now());

    // Clean up old entries
    const now = Date.now();
    for (const [key, timestamp] of recentToastsRegistry.entries()) {
        if (now - timestamp > TOAST_DEDUPLICATION_WINDOW) {
            recentToastsRegistry.delete(key);
        }
    }

    return false;
};

// Simple check for mobile devices
const isMobile = (): boolean => {
    return typeof window !== "undefined" && window.innerWidth < 640;
};

type ToasterToast = ToastProps & {
    id: string;
    title?: React.ReactNode;
    description?: React.ReactNode;
    action?: ToastActionElement;
};

const actionTypes = {
    ADD_TOAST: "ADD_TOAST",
    UPDATE_TOAST: "UPDATE_TOAST",
    DISMISS_TOAST: "DISMISS_TOAST",
    REMOVE_TOAST: "REMOVE_TOAST",
    REPLACE_TOAST: "REPLACE_TOAST",
} as const;

let count = 0;

function genId() {
    count = (count + 1) % Number.MAX_VALUE;
    return count.toString();
}

type ActionType = typeof actionTypes;

type Action =
    | {
          type: ActionType["ADD_TOAST"];
          toast: ToasterToast;
      }
    | {
          type: ActionType["UPDATE_TOAST"];
          toast: Partial<ToasterToast>;
      }
    | {
          type: ActionType["DISMISS_TOAST"];
          toastId?: ToasterToast["id"];
      }
    | {
          type: ActionType["REMOVE_TOAST"];
          toastId?: ToasterToast["id"];
      }
    | {
          type: ActionType["REPLACE_TOAST"];
          toast: ToasterToast;
      };

interface State {
    toasts: ToasterToast[];
}

const toastTimeouts = new Map<string, ReturnType<typeof setTimeout>>();

const addToRemoveQueue = (toastId: string) => {
    if (toastTimeouts.has(toastId)) {
        return;
    }

    const timeout = setTimeout(() => {
        toastTimeouts.delete(toastId);
        dispatch({
            type: "REMOVE_TOAST",
            toastId: toastId,
        });
    }, TOAST_REMOVE_DELAY);

    toastTimeouts.set(toastId, timeout);
};

export const reducer = (state: State, action: Action): State => {
    switch (action.type) {
        case "ADD_TOAST":
            return {
                ...state,
                toasts: [action.toast, ...state.toasts].slice(0, TOAST_LIMIT),
            };

        case "UPDATE_TOAST":
            return {
                ...state,
                toasts: state.toasts.map((t) => (t.id === action.toast.id ? { ...t, ...action.toast } : t)),
            };

        case "REPLACE_TOAST":
            // Replace all existing toasts with the new one
            return {
                ...state,
                toasts: [action.toast],
            };

        case "DISMISS_TOAST": {
            const { toastId } = action;

            // ! Side effects ! - This could be extracted into a dismissToast() action,
            // but I'll keep it here for simplicity
            if (toastId) {
                addToRemoveQueue(toastId);
            } else {
                state.toasts.forEach((toast) => {
                    addToRemoveQueue(toast.id);
                });
            }

            return {
                ...state,
                toasts: state.toasts.map((t) =>
                    t.id === toastId || toastId === undefined
                        ? {
                              ...t,
                              open: false,
                          }
                        : t,
                ),
            };
        }
        case "REMOVE_TOAST":
            if (action.toastId === undefined) {
                return {
                    ...state,
                    toasts: [],
                };
            }
            return {
                ...state,
                toasts: state.toasts.filter((t) => t.id !== action.toastId),
            };
    }
};

const listeners: Array<(state: State) => void> = [];

let memoryState: State = { toasts: [] };

function dispatch(action: Action) {
    memoryState = reducer(memoryState, action);
    listeners.forEach((listener) => {
        listener(memoryState);
    });
}

type Toast = Omit<ToasterToast, "id">;

function toast({ ...props }: Toast) {
    const id = genId();

    // Check if a similar toast was recently shown
    if (wasRecentlyShown(props.title, props.description)) {
        // Skip showing duplicate toast
        return {
            id,
            dismiss: () => {}, // No-op
            update: () => {}, // No-op
        };
    }

    // Set default duration based on device type and variant if not provided
    if (!props.duration) {
        // Different durations for different variants
        if (props.variant === "loading") {
            props.duration = 10000; // 10 seconds for loading states
        } else if (props.variant === "success") {
            props.duration = isMobile() ? 4000 : 6000; // Longer for success
        } else if (props.variant === "destructive") {
            props.duration = isMobile() ? 5000 : 8000; // Longer for errors
        } else {
            props.duration = isMobile() ? 3000 : 5000; // Default
        }
    }

    const update = (props: ToasterToast) =>
        dispatch({
            type: "UPDATE_TOAST",
            toast: { ...props, id },
        });
    const dismiss = () => dispatch({ type: "DISMISS_TOAST", toastId: id });

    dispatch({
        type: "ADD_TOAST",
        toast: {
            ...props,
            id,
            open: true,
            onOpenChange: (open) => {
                if (!open) dismiss();
            },
        },
    });

    return {
        id: id,
        dismiss,
        update,
    };
}

// Convenience functions for different toast types
function successToast(props: Omit<Toast, "variant">) {
    return toast({ ...props, variant: "success" });
}

function errorToast(props: Omit<Toast, "variant">) {
    return toast({ ...props, variant: "destructive" });
}

function warningToast(props: Omit<Toast, "variant">) {
    return toast({ ...props, variant: "warning" });
}

function loadingToast(props: Omit<Toast, "variant">) {
    return toast({ ...props, variant: "loading" });
}

function infoToast(props: Omit<Toast, "variant">) {
    return toast({ ...props, variant: "info" });
}

function orangeToast(props: Omit<Toast, "variant">) {
    return toast({ ...props, variant: "orange" });
}

// Function to replace previous toast
function replaceToast({ ...props }: Toast) {
    const id = genId();

    // Set default duration based on device type and variant if not provided
    if (!props.duration) {
        // Different durations for different variants
        if (props.variant === "loading") {
            props.duration = 10000; // 10 seconds for loading states
        } else if (props.variant === "success") {
            props.duration = isMobile() ? 4000 : 6000; // Longer for success
        } else if (props.variant === "destructive") {
            props.duration = isMobile() ? 5000 : 8000; // Longer for errors
        } else {
            props.duration = isMobile() ? 3000 : 5000; // Default
        }
    }

    const update = (props: ToasterToast) =>
        dispatch({
            type: "UPDATE_TOAST",
            toast: { ...props, id },
        });
    const dismiss = () => dispatch({ type: "DISMISS_TOAST", toastId: id });

    dispatch({
        type: "REPLACE_TOAST",
        toast: {
            ...props,
            id,
            open: true,
            onOpenChange: (open) => {
                if (!open) dismiss();
            },
        },
    });

    return {
        id: id,
        dismiss,
        update,
    };
}

// Convenience functions for replacing toasts
function replaceSuccessToast(props: Omit<Toast, "variant">) {
    return replaceToast({ ...props, variant: "success" });
}

function replaceErrorToast(props: Omit<Toast, "variant">) {
    return replaceToast({ ...props, variant: "destructive" });
}

function replaceWarningToast(props: Omit<Toast, "variant">) {
    return replaceToast({ ...props, variant: "warning" });
}

function replaceLoadingToast(props: Omit<Toast, "variant">) {
    return replaceToast({ ...props, variant: "loading" });
}

function replaceInfoToast(props: Omit<Toast, "variant">) {
    return replaceToast({ ...props, variant: "info" });
}

function replaceOrangeToast(props: Omit<Toast, "variant">) {
    return replaceToast({ ...props, variant: "orange" });
}

function useToast() {
    const [state, setState] = React.useState<State>(memoryState);

    React.useEffect(() => {
        listeners.push(setState);
        return () => {
            const index = listeners.indexOf(setState);
            if (index > -1) {
                listeners.splice(index, 1);
            }
        };
    }, [state]);

    return {
        ...state,
        toast,
        successToast,
        errorToast,
        warningToast,
        loadingToast,
        infoToast,
        orangeToast,
        replaceToast,
        replaceSuccessToast,
        replaceErrorToast,
        replaceWarningToast,
        replaceLoadingToast,
        replaceInfoToast,
        replaceOrangeToast,
        dismiss: (toastId?: string) => dispatch({ type: "DISMISS_TOAST", toastId }),
    };
}

export {
    useToast,
    toast,
    successToast,
    errorToast,
    warningToast,
    loadingToast,
    infoToast,
    orangeToast,
    replaceToast,
    replaceSuccessToast,
    replaceErrorToast,
    replaceWarningToast,
    replaceLoadingToast,
    replaceInfoToast,
    replaceOrangeToast,
};
