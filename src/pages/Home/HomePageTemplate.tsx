import { useAccount } from "wagmi";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Wallet, Code, Zap } from "lucide-react";

const HomePageTemplate = () => {
    const { address, isConnected } = useAccount();

    return (
        <div className="min-h-screen w-full bg-black text-white">
            <div className="container mx-auto px-4 py-16">
                {/* Hero Section */}
                <section className="text-center py-20">
                    <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-orange-500 via-orange-400 to-yellow-500 bg-clip-text text-transparent">
                        Web3 DApp Template
                    </h1>
                    <p className="text-xl md:text-2xl text-gray-400 mb-8 max-w-2xl mx-auto">
                        A clean, production-ready template for building decentralized applications
                    </p>
                    <div className="flex gap-4 justify-center">
                        <appkit-button />
                    </div>
                </section>

                {/* Wallet Status */}
                {isConnected && address && (
                    <section className="max-w-2xl mx-auto mb-16">
                        <Card className="bg-zinc-900 border-zinc-800">
                            <CardHeader>
                                <CardTitle className="text-white flex items-center gap-2">
                                    <Wallet className="h-5 w-5 text-orange-500" />
                                    Wallet Connected
                                </CardTitle>
                                <CardDescription>Your wallet is successfully connected</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="p-4 bg-zinc-950 rounded-lg">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-gray-400">Address:</span>
                                        <span className="text-sm font-mono text-orange-500">
                                            {address.slice(0, 6)}...{address.slice(-4)}
                                        </span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </section>
                )}

                {/* Features */}
                <section className="max-w-6xl mx-auto">
                    <h2 className="text-3xl font-bold text-center mb-12 text-white">Template Features</h2>
                    <div className="grid md:grid-cols-3 gap-6">
                        <Card className="bg-zinc-900 border-zinc-800">
                            <CardHeader>
                                <div className="bg-orange-500/20 rounded-full p-3 w-12 h-12 flex items-center justify-center mb-4">
                                    <Wallet className="h-6 w-6 text-orange-500" />
                                </div>
                                <CardTitle className="text-white">Wallet Connection</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-gray-400">Integrated with Reown AppKit and Wagmi for seamless wallet connections</p>
                            </CardContent>
                        </Card>

                        <Card className="bg-zinc-900 border-zinc-800">
                            <CardHeader>
                                <div className="bg-orange-500/20 rounded-full p-3 w-12 h-12 flex items-center justify-center mb-4">
                                    <Code className="h-6 w-6 text-orange-500" />
                                </div>
                                <CardTitle className="text-white">Smart Contracts</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-gray-400">Full Wagmi hooks support for reading and writing to contracts</p>
                            </CardContent>
                        </Card>

                        <Card className="bg-zinc-900 border-zinc-800">
                            <CardHeader>
                                <div className="bg-orange-500/20 rounded-full p-3 w-12 h-12 flex items-center justify-center mb-4">
                                    <Zap className="h-6 w-6 text-orange-500" />
                                </div>
                                <CardTitle className="text-white">TradingView Charts</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-gray-400">Full TradingView charting library integrated and ready to use</p>
                            </CardContent>
                        </Card>
                    </div>
                </section>

                {/* Getting Started */}
                <section className="max-w-4xl mx-auto mt-16">
                    <Card className="bg-zinc-900 border-zinc-800">
                        <CardHeader>
                            <CardTitle className="text-white text-2xl">Getting Started</CardTitle>
                            <CardDescription>Follow these steps to start building</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div>
                                <h3 className="text-white font-semibold mb-2">1. Connect Your Wallet</h3>
                                <p className="text-gray-400 text-sm">
                                    Click the wallet button above to connect with MetaMask, WalletConnect, or other supported wallets.
                                </p>
                            </div>
                            <div>
                                <h3 className="text-white font-semibold mb-2">2. Add Your Smart Contracts</h3>
                                <p className="text-gray-400 text-sm">
                                    Add your contract ABIs to src/abis/ and create hooks in src/hooks/ following the patterns in README.md
                                </p>
                            </div>
                            <div>
                                <h3 className="text-white font-semibold mb-2">3. Build Your Features</h3>
                                <p className="text-gray-400 text-sm">
                                    Create components and pages following the architecture patterns documented in the README.
                                </p>
                            </div>
                            <div className="pt-4 border-t border-zinc-800">
                                <a href="/examples/wallet">
                                    <Button variant="outline" className="w-full">
                                        View Wallet Integration Examples
                                    </Button>
                                </a>
                            </div>
                        </CardContent>
                    </Card>
                </section>
            </div>
        </div>
    );
};

export default HomePageTemplate;
