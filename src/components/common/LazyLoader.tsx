import { lazy, Suspense, ComponentType } from "react";

// Lazy load heavy components
export const LazyChart = lazy(() => import("@/components/charts/TradingViewChart"));
export const LazyDashboard = lazy(() => import("@/pages/Dashboard/Dashboard"));
export const LazyVotePage = lazy(() => import("@/pages/Vote/VotePage"));

interface LazyLoaderProps {
    component: ComponentType<any>;
    fallback?: React.ReactNode;
    [key: string]: any;
}

export const LazyLoader: React.FC<LazyLoaderProps> = ({
    component: Component,
    fallback = <div className="flex items-center justify-center p-8">Loading...</div>,
    ...props
}) => {
    return (
        <Suspense fallback={fallback}>
            <Component {...props} />
        </Suspense>
    );
};
