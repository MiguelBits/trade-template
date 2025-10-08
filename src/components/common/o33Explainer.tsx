import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkles, ArrowRight, Droplets, Coins } from "lucide-react";
import { Link } from "react-router-dom";
import TokenIcon from "./TokenIcon";
import NewO33Icon from "../icons/NewO33Icon";

const O33Explainer = () => {
    return (
        <Card className="bg-card border border-zinc-800/50 rounded-xl overflow-hidden">
            <CardHeader className="pb-2 border-b border-zinc-800/30">
                <CardTitle className="text-base text-zinc-400 flex items-center">
                    <Sparkles className="mr-2 h-4 w-4 text-white animate-pulse" />
                    s33 Liquid Staking
                </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 pb-6">
                <p className="text-sm text-zinc-400 mb-6">s33 is a liquid staking solution for SUMA.</p>

                <div className="flex justify-center mb-8">
                    <div className="flex items-center space-x-6">
                        <div className="flex flex-col items-center animate-pulse">
                            <div className="p-2 bg-zinc-900 rounded-full border border-zinc-700 mb-2">
                                <TokenIcon symbol="SUMA" size={25} className="rounded-full" />
                            </div>
                            <span className="text-xs text-zinc-500">SUMA</span>
                        </div>
                        <ArrowRight className="h-4 w-4 text-zinc-600" />
                        <div className="flex flex-col items-center animate-pulse">
                            <div className="p-2 bg-zinc-900 rounded-full border border-zinc-700 mb-2">
                                <NewO33Icon size={25} className="rounded-full" />
                            </div>
                            <span className="text-xs text-zinc-500">s33</span>
                        </div>
                        <ArrowRight className="h-4 w-4 text-zinc-600" />
                        <div className="flex flex-col items-center animate-pulse">
                            <div className="p-2 bg-zinc-900 rounded-full border border-zinc-700 mb-2">
                                <Coins className="h-5 w-5 text-white" />
                            </div>
                            <span className="text-xs text-zinc-500">Rewards</span>
                        </div>
                    </div>
                </div>

                <div className="flex justify-center">
                    <Link to="/stake">
                        <Button className="bg-zinc-800 hover:bg-zinc-700 text-primary-button border-zinc-800 rounded-lg font-medium px-6 py-2 h-10 flex items-center">
                            <Coins className="h-4 w-4 mr-2" />
                            Stake
                        </Button>
                    </Link>
                </div>
            </CardContent>
        </Card>
    );
};

export default O33Explainer;
