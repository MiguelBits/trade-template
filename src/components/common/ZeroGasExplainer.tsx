import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, DollarSign, Layers, Zap, ArrowRightLeft, Coins } from "lucide-react";
import { Link } from "react-router-dom";
import ThirdfyIcon from "@/components/icons/ThirdfyIcon";

interface ZeroGasExplainerProps {
    hasZeroGas?: boolean;
}

const ZeroGasExplainer: React.FC<ZeroGasExplainerProps> = ({ hasZeroGas = false }) => {
    return (
        <Card className="bg-card border border-zinc-800/50 rounded-xl overflow-hidden">
            <CardHeader className="pb-2 border-b border-zinc-800/30">
                <CardTitle className="text-base text-zinc-400 flex items-center">
                    <Zap className="mr-2 h-4 w-4 text-white" />
                    veSUMA
                </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 pb-6">
                <p className="text-sm text-zinc-400 mb-6">
                    Earn rebates from user and emission costs by staking veSUMA. Receive 100% of protocol's fees and vote incentives.
                </p>

                <div className="flex justify-center mb-8">
                    <div className="flex items-center space-x-6">
                        <div className="flex flex-col items-center animate-pulse">
                            <div className="p-2 bg-white rounded-full mb-2">
                                <DollarSign className="h-5 w-5 text-black" />
                            </div>
                            <span className="text-xs text-zinc-500">Fees</span>
                        </div>
                        <ArrowRight className="h-4 w-4 text-zinc-600" />
                        <div className="flex flex-col items-center animate-pulse">
                            <div className="p-2 bg-zinc-900 rounded-full border border-zinc-700 mb-2">
                                <ThirdfyIcon variant="xTFY" size="lg" />
                            </div>
                            <span className="text-xs text-zinc-500">veSUMA</span>
                        </div>
                        <ArrowRight className="h-4 w-4 text-zinc-600" />
                        <div className="flex flex-col items-center animate-pulse">
                            <div className="p-2 bg-zinc-900 rounded-full mb-2">
                                <Layers className="h-5 w-5 text-white" />
                            </div>
                            <span className="text-xs text-zinc-500">Rewards</span>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    {!hasZeroGas ? (
                        <Link to="/trade" className="w-full sm:w-auto">
                            <Button className="bg-zinc-800 hover:bg-zinc-700 text-primary-button border-zinc-800 rounded-lg font-medium px-6 py-2 h-10 w-full">
                                Buy SUMA
                            </Button>
                        </Link>
                    ) : (
                        <Link to="/vesuma" className="w-full sm:w-auto">
                            <Button className="bg-zinc-800 hover:bg-zinc-700 text-primary-button border-zinc-800 rounded-lg font-medium px-6 py-2 h-10 w-full flex items-center justify-center">
                                <ArrowRightLeft className="h-4 w-4 mr-2" />
                                Convert to veSUMA
                            </Button>
                        </Link>
                    )}
                </div>
            </CardContent>
        </Card>
    );
};

export default ZeroGasExplainer;
