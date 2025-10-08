import React from "react";
import PageContainer from "@/components/common/PageContainer";
import { Shield, Eye, Database, Lock, Users, Globe } from "lucide-react";

const PrivacyPolicy = () => {
    return (
        <PageContainer>
            <div className="max-w-4xl mx-auto py-8 px-4">
                <div className="text-center mb-8">
                    <Shield className="h-16 w-16 text-orange-500 mx-auto mb-4" />
                    <h1 className="text-4xl font-bold text-white mb-4">Privacy Policy</h1>
                    <p className="text-gray-400 text-lg">Last updated: {new Date().toLocaleDateString()}</p>
                </div>

                <div className="space-y-8 text-gray-300">
                    {/* Introduction */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4 flex items-center">
                            <Eye className="h-6 w-6 text-orange-500 mr-2" />
                            Introduction
                        </h2>
                        <p className="mb-4">
                            Satsuma DEX ("we," "our," or "us") respects your privacy and is committed to protecting your personal information. This
                            Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our decentralized
                            exchange platform.
                        </p>
                    </section>

                    {/* Information We Collect */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4 flex items-center">
                            <Database className="h-6 w-6 text-orange-500 mr-2" />
                            Information We Collect
                        </h2>
                        <div className="space-y-4">
                            <div>
                                <h3 className="text-xl font-medium text-white mb-2">Personal Information</h3>
                                <ul className="list-disc list-inside space-y-2 ml-4">
                                    <li>Wallet addresses and transaction data</li>
                                    <li>IP addresses and device information</li>
                                    <li>Usage analytics and interaction data</li>
                                </ul>
                            </div>
                            <div>
                                <h3 className="text-xl font-medium text-white mb-2">Automatically Collected Information</h3>
                                <ul className="list-disc list-inside space-y-2 ml-4">
                                    <li>Browser type and version</li>
                                    <li>Operating system information</li>
                                    <li>Pages visited and time spent on site</li>
                                    <li>Referral sources and exit pages</li>
                                </ul>
                            </div>
                        </div>
                    </section>

                    {/* How We Use Information */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4 flex items-center">
                            <Lock className="h-6 w-6 text-orange-500 mr-2" />
                            How We Use Your Information
                        </h2>
                        <ul className="list-disc list-inside space-y-2 ml-4">
                            <li>Provide and maintain our DeFi services</li>
                            <li>Process transactions and manage your account</li>
                            <li>Improve our platform and user experience</li>
                            <li>Comply with legal obligations</li>
                            <li>Prevent fraud and ensure security</li>
                            <li>Display relevant advertisements through Google AdSense</li>
                        </ul>
                    </section>

                    {/* Third-Party Services */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4 flex items-center">
                            <Globe className="h-6 w-6 text-orange-500 mr-2" />
                            Third-Party Services
                        </h2>
                        <div className="space-y-4">
                            <div>
                                <h3 className="text-xl font-medium text-white mb-2">Google AdSense</h3>
                                <p className="mb-2">
                                    We use Google AdSense to display advertisements on our platform. Google may use cookies and similar technologies
                                    to serve ads based on your visits to our site and other sites.
                                </p>
                                <p className="mb-2">
                                    You can opt out of personalized advertising by visiting
                                    <a href="https://www.google.com/settings/ads" className="text-orange-500 hover:underline ml-1">
                                        Google Ad Settings
                                    </a>
                                    .
                                </p>
                            </div>
                            <div>
                                <h3 className="text-xl font-medium text-white mb-2">Analytics</h3>
                                <p>
                                    We use Google Analytics to understand how visitors interact with our site. This helps us improve our services and
                                    user experience.
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Data Security */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4 flex items-center">
                            <Shield className="h-6 w-6 text-orange-500 mr-2" />
                            Data Security
                        </h2>
                        <p className="mb-4">
                            We implement appropriate security measures to protect your personal information against unauthorized access, alteration,
                            disclosure, or destruction. However, no method of transmission over the internet is 100% secure.
                        </p>
                    </section>

                    {/* Your Rights */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4 flex items-center">
                            <Users className="h-6 w-6 text-orange-500 mr-2" />
                            Your Rights
                        </h2>
                        <ul className="list-disc list-inside space-y-2 ml-4">
                            <li>Access your personal information</li>
                            <li>Correct inaccurate data</li>
                            <li>Request deletion of your data</li>
                            <li>Opt out of marketing communications</li>
                            <li>Withdraw consent for data processing</li>
                        </ul>
                    </section>

                    {/* Contact Information */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">Contact Us</h2>
                        <p className="mb-4">If you have any questions about this Privacy Policy or our data practices, please contact us at:</p>
                        <div className="bg-zinc-800 p-4 rounded-lg">
                            <p>
                                <strong>Email:</strong> privacy@satsuma.exchange
                            </p>
                            <p>
                                <strong>Website:</strong> https://satsuma.exchange
                            </p>
                        </div>
                    </section>

                    {/* Changes to Policy */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">Changes to This Policy</h2>
                        <p>
                            We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy
                            on this page and updating the "Last updated" date.
                        </p>
                    </section>
                </div>
            </div>
        </PageContainer>
    );
};

export default PrivacyPolicy;
