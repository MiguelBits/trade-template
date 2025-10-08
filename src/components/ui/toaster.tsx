import { Toast, ToastClose, ToastDescription, ToastProvider, ToastTitle, ToastViewport, ToastIcon } from "@/components/ui/toast";
import { useToast } from "@/components/ui/use-toast";

export function Toaster() {
    const { toasts } = useToast();

    return (
        <ToastProvider>
            {toasts.map(function ({ id, title, description, action, variant, ...props }) {
                return (
                    <Toast key={id} variant={variant} {...props}>
                        <div className="flex items-start gap-3 w-full">
                            {/* Icon for different variants */}
                            <div className="flex-shrink-0 mt-0.5">
                                <ToastIcon variant={variant} />
                            </div>

                            {/* Content */}
                            <div className="grid gap-1 flex-1 min-w-0">
                                {title && <ToastTitle>{title}</ToastTitle>}
                                {description && <ToastDescription>{description}</ToastDescription>}
                            </div>

                            {/* Action button if provided */}
                            {action && <div className="flex-shrink-0">{action}</div>}
                        </div>
                        <ToastClose />
                    </Toast>
                );
            })}
            <ToastViewport />
        </ToastProvider>
    );
}
