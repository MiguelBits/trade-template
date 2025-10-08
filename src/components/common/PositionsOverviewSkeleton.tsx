import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Layers, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PositionsOverviewSkeletonProps {
    showEmptyState?: boolean;
}

// Position row skeleton that matches the table design
const PositionRowSkeleton = () => {
    return (
        <div className="border-b border-zinc-800/30">
            <div className="flex items-center py-4 px-4">
                <div className="flex items-center mr-8">
                    <div className="flex -space-x-2 mr-2">
                        <div className="h-5 w-5 bg-zinc-800/50 rounded-full ring-1 ring-[#0F1218] flex items-center justify-center">
                            <Skeleton className="h-4 w-4 rounded-full animate-pulse" />
                        </div>
                        <div className="h-5 w-5 bg-zinc-800/50 rounded-full ring-1 ring-[#0F1218] flex items-center justify-center">
                            <Skeleton className="h-4 w-4 rounded-full animate-pulse" />
                        </div>
                    </div>
                    <span className="font-medium text-white">
                        <Skeleton className="h-5 w-16 bg-zinc-800/30 animate-pulse rounded-md" />
                    </span>
                </div>
                <Skeleton className="h-5 w-16 mr-8 bg-zinc-800/30 animate-pulse rounded-md" />
                <Skeleton className="h-5 w-16 mr-8 bg-zinc-800/30 animate-pulse rounded-md" />
                <Skeleton className="h-5 w-12 mr-8 bg-zinc-800/30 animate-pulse rounded-md" />
                <Skeleton className="h-6 w-16 mr-8 bg-zinc-800/30 animate-pulse rounded-full" />
                <Skeleton className="h-8 w-20 ml-auto bg-zinc-800/50 animate-pulse rounded-lg" />
            </div>
        </div>
    );
};

const PositionsOverviewSkeleton: React.FC<PositionsOverviewSkeletonProps> = ({ showEmptyState = false }) => {
    return (
        <Card className="bg-card border border-zinc-800/50 rounded-xl overflow-hidden mb-6">
            <CardHeader className="pb-2 border-b border-zinc-800/30">
                <div className="flex items-center justify-between">
                    <CardTitle className="text-base text-zinc-400 flex items-center">
                        <Layers className="mr-2 h-4 w-4" />
                        My Positions
                    </CardTitle>
                    <div className="text-xs text-zinc-500">
                        <Skeleton className="h-4 w-24 bg-zinc-800/30" />
                    </div>
                </div>
            </CardHeader>
            <CardContent className="pt-4 px-4">
                {showEmptyState ? (
                    // Show empty state skeleton
                    <div className="py-6 flex flex-col items-center">
                        <div className="flex items-center mb-4">
                            <div className="h-6 w-6 bg-zinc-800/50 rounded-full mr-1 ring-1 ring-[#0F1218] flex items-center justify-center">
                                <Skeleton className="h-5 w-5 rounded-full animate-pulse" />
                            </div>
                            <div className="h-6 w-6 bg-zinc-800/50 rounded-full -ml-2 ring-1 ring-[#0F1218] flex items-center justify-center">
                                <Skeleton className="h-5 w-5 rounded-full animate-pulse" />
                            </div>
                        </div>
                        <Skeleton className="h-4 w-52 bg-zinc-800/30 animate-pulse rounded-md mb-4" />
                        <Skeleton className="h-10 w-36 bg-zinc-800/50 animate-pulse rounded-lg" />
                    </div>
                ) : (
                    // Show positions table skeleton
                    <div className="space-y-4">
                        <div className="flex flex-col space-y-4">
                            {/* Table toolbar skeleton */}
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
                                <div className="relative w-full md:w-auto flex-1 max-w-md">
                                    <Skeleton className="h-10 w-full bg-zinc-800/30 animate-pulse rounded-lg" />
                                </div>
                                <div className="flex gap-2">
                                    <Skeleton className="h-8 w-16 bg-zinc-800/30 animate-pulse rounded-lg" />
                                    <Skeleton className="h-8 w-24 bg-zinc-800/30 animate-pulse rounded-lg" />
                                    <Skeleton className="h-8 w-28 bg-zinc-800/30 animate-pulse rounded-lg" />
                                </div>
                            </div>

                            {/* Table header skeleton */}
                            <div className="rounded-xl overflow-hidden border border-zinc-800/50 bg-card">
                                <div className="w-full">
                                    {/* Table header */}
                                    <div className="border-b border-zinc-800/30">
                                        <div className="flex items-center py-3 px-4 text-zinc-400 font-medium">
                                            <div className="mr-8 min-w-[120px]">Pair</div>
                                            <div className="mr-8 min-w-[80px]">Range</div>
                                            <div className="mr-8 min-w-[80px]">Value</div>
                                            <div className="mr-8 min-w-[80px]">APR</div>
                                            <div className="mr-8 min-w-[80px]">Fees</div>
                                            <div className="mr-8 min-w-[80px]">Status</div>
                                            <div className="ml-auto">Actions</div>
                                        </div>
                                    </div>

                                    {/* Position rows */}
                                    {[...Array(3)].map((_, index) => (
                                        <PositionRowSkeleton key={index} />
                                    ))}
                                </div>
                            </div>

                            {/* Pagination skeleton */}
                            <div className="flex justify-between items-center">
                                <Skeleton className="h-4 w-32 bg-zinc-800/30 animate-pulse rounded-md" />
                                <div className="flex items-center gap-2">
                                    <Skeleton className="h-8 w-20 bg-zinc-800/30 animate-pulse rounded-lg" />
                                    <Skeleton className="h-8 w-8 bg-zinc-800/30 animate-pulse rounded-md" />
                                    <Skeleton className="h-8 w-8 bg-zinc-800/30 animate-pulse rounded-md" />
                                    <Skeleton className="h-8 w-8 bg-zinc-800/30 animate-pulse rounded-md" />
                                    <Skeleton className="h-8 w-20 bg-zinc-800/30 animate-pulse rounded-lg" />
                                    <Skeleton className="h-8 w-28 bg-zinc-800/30 animate-pulse rounded-lg" />
                                </div>
                            </div>
                        </div>

                        <div className="mt-4 flex justify-end">
                            <Skeleton className="h-8 w-32 bg-zinc-800/50 animate-pulse rounded-lg" />
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
};

export default PositionsOverviewSkeleton;
