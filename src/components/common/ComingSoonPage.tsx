import React from "react";
import { Clock, Sparkles, Zap } from "lucide-react";
import PageContainer from "./PageContainer";
import { AnimatedBorder } from "@/components/ui/animated-border";

interface ComingSoonPageProps {
    title: string;
    description?: string;
    icon?: React.ReactNode;
}

const ComingSoonPage: React.FC<ComingSoonPageProps> = ({
    title,
    description = "We're working hard to bring you something amazing. Stay tuned!",
    icon,
}) => {
    return (
        <PageContainer>
            <div className="flex w-full items-center justify-center pt-5 pb-12 px-4">
                {/* Main Content Card */}
                <div className="w-full max-w-4xl mx-auto text-center">
                    {/* Animated Border Container */}
                    <AnimatedBorder className="p-8 rounded-2xl">
                        <div className="relative">
                            {/* Background Gradient */}
                            <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 via-transparent to-orange-600/5 rounded-2xl" />

                            {/* Content */}
                            <div className="relative z-10">
                                {/* Icon */}
                                <div className="flex justify-center mb-6">
                                    <div className="relative">
                                        <div className="mt-10 w-20 h-20 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center shadow-lg shadow-orange-500/25">
                                            {icon || <Clock className="w-10 h-10 text-white" />}
                                        </div>
                                        {/* Floating sparkles */}
                                        <div className="absolute -top-2 -right-2 mt-10">
                                            <Sparkles className="w-6 h-6 text-orange-400 animate-pulse" />
                                        </div>
                                        <div className="absolute -bottom-1 -left-1 mt-15">
                                            <Zap className="w-4 h-4 text-orange-300 animate-bounce" />
                                        </div>
                                    </div>
                                </div>

                                {/* Title */}
                                <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 bg-gradient-to-r from-orange-400 to-orange-600 bg-clip-text text-transparent">
                                    {title}
                                </h1>

                                {/* Description */}
                                <p className="text-lg md:text-xl text-gray-300 mb-8 leading-relaxed">{description}</p>

                                {/* Progress Bar */}
                                <div className="w-full max-w-md mx-auto mb-8">
                                    <div className="bg-gray-800 rounded-full h-2 overflow-hidden">
                                        <div
                                            className="bg-gradient-to-r from-orange-500 to-orange-600 h-full rounded-full animate-pulse"
                                            style={{ width: "75%" }}
                                        />
                                    </div>
                                    <p className="text-sm text-gray-400 mt-2">Development in progress...</p>
                                </div>

                                {/* Features Preview */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 ml-4 mr-4">
                                    <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-3 border border-gray-700/50">
                                        <div className="w-6 h-6 bg-orange-500/20 rounded-lg flex items-center justify-center mb-2 mx-auto">
                                            <Sparkles className="w-4 h-4 text-orange-400" />
                                        </div>
                                        <h3 className="text-white font-medium text-xs">Innovative Features</h3>
                                    </div>
                                    <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-3 border border-gray-700/50">
                                        <div className="w-6 h-6 bg-orange-500/20 rounded-lg flex items-center justify-center mb-2 mx-auto">
                                            <Zap className="w-4 h-4 text-orange-400" />
                                        </div>
                                        <h3 className="text-white font-medium text-xs">Lightning Fast</h3>
                                    </div>
                                    <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-3 border border-gray-700/50">
                                        <div className="w-6 h-6 bg-orange-500/20 rounded-lg flex items-center justify-center mb-2 mx-auto">
                                            <Clock className="w-4 h-4 text-orange-400" />
                                        </div>
                                        <h3 className="text-white font-medium text-xs">Coming Soon</h3>
                                    </div>
                                </div>

                                {/* Call to Action */}
                                <div className="space-y-4 mb-10">
                                    <div className="flex justify-center">
                                        <a
                                            href="https://x.com/SatsumaDEX"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="mb-5 px-8 py-3 bg-gradient-to-r from-gray-700 to-gray-600 hover:from-orange-500 hover:to-orange-600 text-white rounded-lg font-medium transition-all duration-300 hover:shadow-lg hover:shadow-orange-500/25 transform hover:scale-105 hover:animate-pulse flex items-center gap-2"
                                        >
                                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                                            </svg>
                                            Follow Us
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </AnimatedBorder>
                </div>
            </div>
        </PageContainer>
    );
};

export default ComingSoonPage;
