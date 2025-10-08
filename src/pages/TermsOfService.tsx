import React from "react";
import PageContainer from "@/components/common/PageContainer";
import { FileText, AlertTriangle, Scale, Shield, Users, Globe } from "lucide-react";

const TermsOfService = () => {
    return (
        <PageContainer>
            <div className="max-w-4xl mx-auto py-8 px-4">
                <div className="text-center mb-8">
                    <FileText className="h-16 w-16 text-orange-500 mx-auto mb-4" />
                    <h1 className="text-4xl font-bold text-white mb-4">Terms of Service</h1>
                    <p className="text-gray-400 text-lg">Last updated: {new Date().toLocaleDateString()}</p>
                </div>

                <div className="space-y-8 text-gray-300">
                    {/* Introduction */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4 flex items-center">
                            <Scale className="h-6 w-6 text-orange-500 mr-2" />
                            Agreement to Terms
                        </h2>
                        <p className="mb-4">
                            By accessing and using Satsuma DEX ("the Platform"), you agree to be bound by these Terms of Service. If you do not agree
                            to these terms, please do not use our services.
                        </p>
                    </section>

                    {/* Service Description */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4 flex items-center">
                            <Globe className="h-6 w-6 text-orange-500 mr-2" />
                            Service Description
                        </h2>
                        <p className="mb-4">Satsuma DEX is a decentralized exchange platform that enables users to:</p>
                        <ul className="list-disc list-inside space-y-2 ml-4">
                            <li>Swap cryptocurrencies and tokens</li>
                            <li>Provide liquidity to earn rewards</li>
                            <li>Participate in governance and voting</li>
                            <li>Access DeFi yield farming opportunities</li>
                        </ul>
                    </section>

                    {/* User Responsibilities */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4 flex items-center">
                            <Users className="h-6 w-6 text-orange-500 mr-2" />
                            User Responsibilities
                        </h2>
                        <div className="space-y-4">
                            <div>
                                <h3 className="text-xl font-medium text-white mb-2">Compliance</h3>
                                <ul className="list-disc list-inside space-y-2 ml-4">
                                    <li>Comply with all applicable laws and regulations</li>
                                    <li>Use the platform only for lawful purposes</li>
                                    <li>Not engage in fraudulent or illegal activities</li>
                                    <li>Maintain the security of your wallet and private keys</li>
                                </ul>
                            </div>
                            <div>
                                <h3 className="text-xl font-medium text-white mb-2">Prohibited Activities</h3>
                                <ul className="list-disc list-inside space-y-2 ml-4">
                                    <li>Money laundering or terrorist financing</li>
                                    <li>Market manipulation or insider trading</li>
                                    <li>Unauthorized access to other users' accounts</li>
                                    <li>Spreading malware or malicious code</li>
                                </ul>
                            </div>
                        </div>
                    </section>

                    {/* Risk Disclosure */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4 flex items-center">
                            <AlertTriangle className="h-6 w-6 text-orange-500 mr-2" />
                            Risk Disclosure
                        </h2>
                        <div className="bg-orange-900/20 border border-orange-500/30 p-6 rounded-lg mb-4">
                            <p className="font-semibold text-orange-300 mb-2">⚠️ Important Risk Warning</p>
                            <p className="mb-4">
                                Cryptocurrency trading and DeFi activities involve substantial risk of loss and are not suitable for all investors.
                                Past performance is not indicative of future results.
                            </p>
                        </div>
                        <ul className="list-disc list-inside space-y-2 ml-4">
                            <li>Smart contract risks and potential bugs</li>
                            <li>Market volatility and price fluctuations</li>
                            <li>Regulatory changes and compliance risks</li>
                            <li>Technology risks and system failures</li>
                            <li>Liquidity risks and slippage</li>
                        </ul>
                    </section>

                    {/* Privacy and Data */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4 flex items-center">
                            <Shield className="h-6 w-6 text-orange-500 mr-2" />
                            Privacy and Data
                        </h2>
                        <p className="mb-4">
                            Your privacy is important to us. Please review our Privacy Policy to understand how we collect, use, and protect your
                            information. By using our services, you consent to our data practices.
                        </p>
                    </section>

                    {/* Intellectual Property */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">Intellectual Property</h2>
                        <p className="mb-4">
                            The Platform and its original content, features, and functionality are owned by Satsuma DEX and are protected by
                            international copyright, trademark, and other intellectual property laws.
                        </p>
                    </section>

                    {/* Limitation of Liability */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">Limitation of Liability</h2>
                        <p className="mb-4">
                            To the maximum extent permitted by law, Satsuma DEX shall not be liable for any indirect, incidental, special,
                            consequential, or punitive damages, including without limitation, loss of profits, data, or use.
                        </p>
                    </section>

                    {/* Termination */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">Termination</h2>
                        <p className="mb-4">
                            We may terminate or suspend your access to our services immediately, without prior notice, for any reason whatsoever,
                            including without limitation if you breach the Terms.
                        </p>
                    </section>

                    {/* Governing Law */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">Governing Law</h2>
                        <p className="mb-4">
                            These Terms shall be interpreted and governed by the laws of the jurisdiction in which Satsuma DEX operates, without
                            regard to its conflict of law provisions.
                        </p>
                    </section>

                    {/* Contact Information */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">Contact Information</h2>
                        <p className="mb-4">If you have any questions about these Terms of Service, please contact us at:</p>
                        <div className="bg-zinc-800 p-4 rounded-lg">
                            <p>
                                <strong>Email:</strong> legal@satsuma.exchange
                            </p>
                            <p>
                                <strong>Website:</strong> https://satsuma.exchange
                            </p>
                        </div>
                    </section>

                    {/* Changes to Terms */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">Changes to Terms</h2>
                        <p>
                            We reserve the right to modify these terms at any time. We will notify users of any material changes by posting the new
                            Terms of Service on this page and updating the "Last updated" date.
                        </p>
                    </section>
                </div>
            </div>
        </PageContainer>
    );
};

export default TermsOfService;
