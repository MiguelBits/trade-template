import React from "react";
import PageContainer from "@/components/common/PageContainer";
import { Info, Mail, Globe, Users, Shield, Zap } from "lucide-react";

const About = () => {
    return (
        <PageContainer>
            <div className="max-w-4xl mx-auto py-8 px-4">
                <div className="text-center mb-12">
                    <div className="bg-orange-500/20 rounded-full p-4 w-24 h-24 mx-auto mb-6 flex items-center justify-center">
                        <Info className="h-12 w-12 text-orange-500" />
                    </div>
                    <h1 className="text-4xl font-bold text-white mb-4">About Satsuma DEX</h1>
                    <p className="text-gray-400 text-lg max-w-2xl mx-auto">
                        The s(3,3) DeFi protocol on Citrea that makes Yield accessible on Bitcoin
                    </p>
                </div>

                <div className="space-y-12 text-gray-300">
                    {/* Mission */}
                    <section>
                        <h2 className="text-3xl font-semibold text-white mb-6 flex items-center">
                            <Zap className="h-8 w-8 text-orange-500 mr-3" />
                            Our Mission
                        </h2>
                        <p className="text-lg leading-relaxed mb-6">
                            Satsuma DEX is revolutionizing Bitcoin DeFi by bringing sophisticated yield farming and liquidity provision to the Bitcoin
                            ecosystem. We believe that Bitcoin holders should have access to the same advanced DeFi tools available on other chains.
                        </p>
                        <p className="text-lg leading-relaxed">
                            Our platform combines the security and decentralization of Bitcoin with the innovation of modern DeFi protocols, creating
                            a sustainable and profitable ecosystem for all participants.
                        </p>
                    </section>

                    {/* Features */}
                    <section>
                        <h2 className="text-3xl font-semibold text-white mb-6 flex items-center">
                            <Shield className="h-8 w-8 text-orange-500 mr-3" />
                            Key Features
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-zinc-800/50 p-6 rounded-xl border border-zinc-700/50">
                                <h3 className="text-xl font-semibold text-white mb-3">Decentralized Exchange</h3>
                                <p className="text-gray-400">Swap Bitcoin and other cryptocurrencies with minimal slippage and competitive rates.</p>
                            </div>
                            <div className="bg-zinc-800/50 p-6 rounded-xl border border-zinc-700/50">
                                <h3 className="text-xl font-semibold text-white mb-3">Liquidity Provision</h3>
                                <p className="text-gray-400">Earn rewards by providing liquidity to our automated market maker pools.</p>
                            </div>
                            <div className="bg-zinc-800/50 p-6 rounded-xl border border-zinc-700/50">
                                <h3 className="text-xl font-semibold text-white mb-3">Governance</h3>
                                <p className="text-gray-400">Participate in protocol governance and vote on important decisions.</p>
                            </div>
                            <div className="bg-zinc-800/50 p-6 rounded-xl border border-zinc-700/50">
                                <h3 className="text-xl font-semibold text-white mb-3">Yield Farming</h3>
                                <p className="text-gray-400">Access advanced yield farming strategies optimized for Bitcoin DeFi.</p>
                            </div>
                        </div>
                    </section>

                    {/* Technology */}
                    <section>
                        <h2 className="text-3xl font-semibold text-white mb-6 flex items-center">
                            <Globe className="h-8 w-8 text-orange-500 mr-3" />
                            Technology
                        </h2>
                        <div className="space-y-4">
                            <p className="text-lg leading-relaxed">
                                Built on Citrea, a Bitcoin Layer 2 solution, Satsuma DEX leverages cutting-edge technology to provide fast, secure,
                                and cost-effective DeFi services.
                            </p>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="text-center p-4">
                                    <div className="bg-orange-500/20 rounded-full w-16 h-16 mx-auto mb-3 flex items-center justify-center">
                                        <span className="text-2xl font-bold text-orange-500">s(3,3)</span>
                                    </div>
                                    <h3 className="font-semibold text-white mb-2">s(3,3) Model</h3>
                                    <p className="text-sm text-gray-400">Sustainable tokenomics</p>
                                </div>
                                <div className="text-center p-4">
                                    <div className="bg-orange-500/20 rounded-full w-16 h-16 mx-auto mb-3 flex items-center justify-center">
                                        <span className="text-2xl font-bold text-orange-500">AMM</span>
                                    </div>
                                    <h3 className="font-semibold text-white mb-2">AMM Protocol</h3>
                                    <p className="text-sm text-gray-400">Automated market making</p>
                                </div>
                                <div className="text-center p-4">
                                    <div className="bg-orange-500/20 rounded-full w-16 h-16 mx-auto mb-3 flex items-center justify-center">
                                        <span className="text-2xl font-bold text-orange-500">L2</span>
                                    </div>
                                    <h3 className="font-semibold text-white mb-2">Layer 2</h3>
                                    <p className="text-sm text-gray-400">Bitcoin scaling solution</p>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Team */}
                    <section>
                        <h2 className="text-3xl font-semibold text-white mb-6 flex items-center">
                            <Users className="h-8 w-8 text-orange-500 mr-3" />
                            Our Team
                        </h2>
                        <p className="text-lg leading-relaxed mb-6">
                            Satsuma DEX is built by a team of experienced DeFi developers and Bitcoin enthusiasts who are passionate about bringing
                            advanced financial tools to the Bitcoin ecosystem.
                        </p>
                        <div className="bg-zinc-800/50 p-6 rounded-xl border border-zinc-700/50">
                            <h3 className="text-xl font-semibold text-white mb-3">Core Values</h3>
                            <ul className="space-y-2 text-gray-400">
                                <li>• Decentralization and user sovereignty</li>
                                <li>• Security and reliability</li>
                                <li>• Innovation and continuous improvement</li>
                                <li>• Community-driven development</li>
                                <li>• Transparent and open-source development</li>
                            </ul>
                        </div>
                    </section>

                    {/* Contact */}
                    <section>
                        <h2 className="text-3xl font-semibold text-white mb-6 flex items-center">
                            <Mail className="h-8 w-8 text-orange-500 mr-3" />
                            Contact Us
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-zinc-800/50 p-6 rounded-xl border border-zinc-700/50">
                                <h3 className="text-xl font-semibold text-white mb-4">Get in Touch</h3>
                                <div className="space-y-3">
                                    <div className="flex items-center">
                                        <Mail className="h-5 w-5 text-orange-500 mr-3" />
                                        <span>contact@satsuma.exchange</span>
                                    </div>
                                    <div className="flex items-center">
                                        <Globe className="h-5 w-5 text-orange-500 mr-3" />
                                        <span>https://satsuma.exchange</span>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-zinc-800/50 p-6 rounded-xl border border-zinc-700/50">
                                <h3 className="text-xl font-semibold text-white mb-4">Support</h3>
                                <div className="space-y-3">
                                    <div className="flex items-center">
                                        <Mail className="h-5 w-5 text-orange-500 mr-3" />
                                        <span>support@satsuma.exchange</span>
                                    </div>
                                    <div className="flex items-center">
                                        <Globe className="h-5 w-5 text-orange-500 mr-3" />
                                        <span>Documentation</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </PageContainer>
    );
};

export default About;
