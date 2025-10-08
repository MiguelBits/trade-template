import { Skeleton } from "@/components/ui/skeleton";

export const LoadingRow = () => {
    return (
        <div className="flex items-center gap-3 py-3 px-3 bg-zinc-900/40 border border-zinc-800/30 rounded-lg mb-2">
            <Skeleton className="h-8 w-8 rounded-full" />
            <div className="flex flex-col flex-1 gap-1">
                <Skeleton className="h-5 w-20" />
                <Skeleton className="h-3 w-28" />
            </div>
            <Skeleton className="h-4 w-16" />
        </div>
    );
};
