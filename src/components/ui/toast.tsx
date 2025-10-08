import * as React from "react";
import * as ToastPrimitives from "@radix-ui/react-toast";
import { cva, type VariantProps } from "class-variance-authority";
import { X, CheckCircle2, AlertCircle, Loader2, Info } from "lucide-react";

import { cn } from "@/lib/utils";

const ToastProvider = ToastPrimitives.Provider;

const ToastViewport = React.forwardRef<
    React.ElementRef<typeof ToastPrimitives.Viewport>,
    React.ComponentPropsWithoutRef<typeof ToastPrimitives.Viewport>
>(({ className, ...props }, ref) => (
    <ToastPrimitives.Viewport
        ref={ref}
        className={cn(
            "fixed z-[9999] flex max-h-screen w-full flex-col gap-3 p-4 md:max-w-[420px]",
            "top-0 right-0 flex-col",
            "items-end", // Right-aligned on all screen sizes
            className,
        )}
        {...props}
    />
));
ToastViewport.displayName = ToastPrimitives.Viewport.displayName;

const toastVariants = cva(
    "group pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-lg border bg-background text-foreground shadow-lg transition-all data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[var(--radix-toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[swipe=move]:transition-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out data-[state=closed]:fade-out-80 data-[state=open]:slide-in-from-top-full data-[state=closed]:slide-out-to-top-full",
    {
        variants: {
            variant: {
                default: "bg-zinc-800/90 border-orange-500/30 text-orange-400 rounded-xl text-left backdrop-blur-sm",
                destructive: "group border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-400",
                success: "group border-green-500/20 bg-green-500/10 text-green-600 dark:text-green-400",
                warning: "group border-yellow-500/20 bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
                loading: "group border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400",
                info: "group border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400",
                orange: "bg-zinc-800/90 border-orange-500/50 text-orange-400 rounded-xl text-left backdrop-blur-sm orange-border-animation",
            },
        },
        defaultVariants: {
            variant: "default",
        },
    },
);

const Toast = React.forwardRef<
    React.ElementRef<typeof ToastPrimitives.Root>,
    React.ComponentPropsWithoutRef<typeof ToastPrimitives.Root> & VariantProps<typeof toastVariants>
>(({ className, variant, ...props }, ref) => (
    <ToastPrimitives.Root
        ref={ref}
        className={cn(
            toastVariants({ variant }),
            "max-w-[90vw] sm:max-w-[420px]", // Limit width on mobile
            "p-4 sm:p-6", // Smaller padding on mobile
            "backdrop-blur-sm", // Add backdrop blur for better visibility
            className,
        )}
        {...props}
    />
));
Toast.displayName = ToastPrimitives.Root.displayName;

const ToastAction = React.forwardRef<React.ElementRef<typeof ToastPrimitives.Action>, React.ComponentPropsWithoutRef<typeof ToastPrimitives.Action>>(
    ({ className, ...props }, ref) => (
        <ToastPrimitives.Action
            ref={ref}
            className={cn(
                "inline-flex h-8 shrink-0 items-center justify-center rounded-md border bg-transparent px-3 text-sm font-medium ring-offset-background transition-colors hover:bg-secondary focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 group-[.destructive]:border-muted/40 group-[.destructive]:hover:border-destructive/30 group-[.destructive]:hover:bg-destructive group-[.destructive]:hover:text-destructive-foreground group-[.destructive]:focus:ring-destructive",
                className,
            )}
            {...props}
        />
    ),
);
ToastAction.displayName = ToastPrimitives.Action.displayName;

const ToastClose = React.forwardRef<React.ElementRef<typeof ToastPrimitives.Close>, React.ComponentPropsWithoutRef<typeof ToastPrimitives.Close>>(
    ({ className, ...props }, ref) => (
        <ToastPrimitives.Close
            ref={ref}
            className={cn(
                "absolute right-2 top-2 rounded-md p-1 text-foreground/50 opacity-0 transition-opacity hover:text-foreground focus:opacity-100 focus:outline-none focus:ring-2 group-hover:opacity-100 group-[.destructive]:text-red-300 group-[.destructive]:hover:text-red-50 group-[.success]:text-green-300 group-[.success]:hover:text-green-50 group-[.warning]:text-yellow-300 group-[.warning]:hover:text-yellow-50 group-[.loading]:text-blue-300 group-[.loading]:hover:text-blue-50 group-[.info]:text-blue-300 group-[.info]:hover:text-blue-50 group-[.default]:text-orange-300 group-[.default]:hover:text-orange-50 group-[.orange]:text-orange-300 group-[.orange]:hover:text-orange-50",
                className,
            )}
            toast-close=""
            {...props}
        >
            <X className="h-4 w-4" />
        </ToastPrimitives.Close>
    ),
);
ToastClose.displayName = ToastPrimitives.Close.displayName;

const ToastTitle = React.forwardRef<React.ElementRef<typeof ToastPrimitives.Title>, React.ComponentPropsWithoutRef<typeof ToastPrimitives.Title>>(
    ({ className, ...props }, ref) => <ToastPrimitives.Title ref={ref} className={cn("text-sm font-semibold", className)} {...props} />,
);
ToastTitle.displayName = ToastPrimitives.Title.displayName;

const ToastDescription = React.forwardRef<
    React.ElementRef<typeof ToastPrimitives.Description>,
    React.ComponentPropsWithoutRef<typeof ToastPrimitives.Description>
>(({ className, ...props }, ref) => <ToastPrimitives.Description ref={ref} className={cn("text-sm opacity-90", className)} {...props} />);
ToastDescription.displayName = ToastPrimitives.Description.displayName;

// Toast Icon component for different variants
const ToastIcon = ({ variant }: { variant?: string }) => {
    switch (variant) {
        case "success":
            return <CheckCircle2 className="h-5 w-5 text-green-500" />;
        case "destructive":
            return <AlertCircle className="h-5 w-5 text-red-500" />;
        case "warning":
            return <AlertCircle className="h-5 w-5 text-yellow-500" />;
        case "loading":
            return <Loader2 className="h-5 w-5 text-blue-500 animate-spin" />;
        case "info":
            return <Info className="h-5 w-5 text-blue-500" />;
        default:
            return null;
    }
};

type ToastProps = React.ComponentPropsWithoutRef<typeof Toast>;

type ToastActionElement = React.ReactElement<typeof ToastAction>;

export {
    type ToastProps,
    type ToastActionElement,
    ToastProvider,
    ToastViewport,
    Toast,
    ToastTitle,
    ToastDescription,
    ToastClose,
    ToastAction,
    ToastIcon,
};
