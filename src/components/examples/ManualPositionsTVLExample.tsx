import React from "react";
import { useAccount } from "wagmi";
import { useUserManualPositionsTVL, useFormattedUserManualTVL } from "@/hooks/positions/useUserManualPositionsTVL";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Wallet, TrendingUp, BarChart3 } from "lucide-react";

/**
 * Example component demonstrating how to use the useUserManualPositionsTVL hook
 * Shows the user's manual positions TVL with detailed breakdown
 */
export function ManualPositionsTVLExample() {
    const { address, isConnected } = useAccount();

    // Use the full hook for detailed data
    const { totalTVL, formattedTVL, activePositionsCount, totalPositionsCount, positions, loading, hasPositions, hasActivePositions } =
        useUserManualPositionsTVL();

    // Use the simple hook for just the formatted value
    const { formattedTVL: simpleFormattedTVL } = useFormattedUserManualTVL();

    if (!isConnected) {
        return (
            <Card className="bg-card border-0 rounded-xl overflow-hidden">
                <CardHeader className="pb-2 border-b border-zinc-800/30">
                    <CardTitle className="text-base text-zinc-400 flex items-center">
                        <Wallet className="mr-2 h-4 w-4" />
                        Manual Positions TVL
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-6 text-center">
                    <p className="text-zinc-500">Connect wallet to view your manual positions TVL</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="space-y-4">
            {/* Main TVL Card */}
            <Card className="bg-card border-0 rounded-xl overflow-hidden">
                <CardHeader className="pb-2 border-b border-zinc-800/30">
                    <CardTitle className="text-base text-zinc-400 flex items-center">
                        <TrendingUp className="mr-2 h-4 w-4" />
                        Manual Positions TVL
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                    <div className="text-center">
                        <div className="text-3xl font-bold text-white mb-2">
                            {loading ? (
                                <div className="h-8 flex items-center justify-center">
                                    <div className="h-5 w-5 animate-spin rounded-full border-b-2 border-white"></div>
                                </div>
                            ) : (
                                formattedTVL
                            )}
                        </div>
                        <p className="text-sm text-zinc-500">Total Value Locked in Manual Positions</p>
                    </div>
                </CardContent>
            </Card>

            {/* Statistics Card */}
            <Card className="bg-card border-0 rounded-xl overflow-hidden">
                <CardHeader className="pb-2 border-b border-zinc-800/30">
                    <CardTitle className="text-base text-zinc-400 flex items-center">
                        <BarChart3 className="mr-2 h-4 w-4" />
                        Position Statistics
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="text-center">
                            <div className="text-2xl font-bold text-white">{activePositionsCount}</div>
                            <p className="text-sm text-zinc-500">Active Positions</p>
                        </div>
                        <div className="text-center">
                            <div className="text-2xl font-bold text-white">{totalPositionsCount}</div>
                            <p className="text-sm text-zinc-500">Total Positions</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Position Details */}
            {hasActivePositions && (
                <Card className="bg-card border-0 rounded-xl overflow-hidden">
                    <CardHeader className="pb-2 border-b border-zinc-800/30">
                        <CardTitle className="text-base text-zinc-400">Active Position Details</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-zinc-900/50">
                                    <tr>
                                        <th className="text-left p-3 text-xs font-medium text-zinc-400">Position ID</th>
                                        <th className="text-left p-3 text-xs font-medium text-zinc-400">Pair</th>
                                        <th className="text-right p-3 text-xs font-medium text-zinc-400">Value USD</th>
                                        <th className="text-left p-3 text-xs font-medium text-zinc-400">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-800/30">
                                    {positions.map((position) => (
                                        <tr key={position.id} className="hover:bg-zinc-900/30">
                                            <td className="p-3 text-sm text-white">#{position.id}</td>
                                            <td className="p-3 text-sm text-zinc-300">{position.pair}</td>
                                            <td className="p-3 text-sm text-white text-right">${position.valueUSD.toFixed(2)}</td>
                                            <td className="p-3 text-sm">
                                                <span
                                                    className={`px-2 py-1 rounded-full text-xs ${
                                                        position.status === "In Range"
                                                            ? "bg-green-500/20 text-green-400"
                                                            : "bg-red-500/20 text-red-400"
                                                    }`}
                                                >
                                                    {position.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Debug Information */}
            <Card className="bg-card border-0 rounded-xl overflow-hidden">
                <CardHeader className="pb-2 border-b border-zinc-800/30">
                    <CardTitle className="text-base text-zinc-400">Debug Information</CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                            <span className="text-zinc-400">Loading:</span>
                            <span className="text-white">{loading ? "Yes" : "No"}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-zinc-400">Has Positions:</span>
                            <span className="text-white">{hasPositions ? "Yes" : "No"}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-zinc-400">Has Active Positions:</span>
                            <span className="text-white">{hasActivePositions ? "Yes" : "No"}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-zinc-400">Simple Formatted TVL:</span>
                            <span className="text-white">{simpleFormattedTVL}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-zinc-400">Raw Total TVL:</span>
                            <span className="text-white">${totalTVL.toFixed(2)}</span>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

export default ManualPositionsTVLExample;
