import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Coins, Settings2, Sparkles, Zap, UserCheck, Box } from "lucide-react";
import { ReactNode } from "react";

const CardDecorator = ({ children }: { children: ReactNode }) => (
    <div className="relative mx-auto size-36 duration-200 [--color-border:color-mix(in_oklab,hsl(var(--zinc-950))_10%,transparent)] group-hover:[--color-border:color-mix(in_oklab,hsl(var(--zinc-950))_20%,transparent)] dark:[--color-border:color-mix(in_oklab,hsl(var(--white))_15%,transparent)] dark:group-hover:bg-white/5 dark:group-hover:[--color-border:color-mix(in_oklab,hsl(var(--white))_20%,transparent)]">
        <div
            aria-hidden
            className="absolute inset-0 bg-[linear-gradient(to_right,var(--color-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-border)_1px,transparent_1px)] bg-[size:24px_24px]"
        />
        <div aria-hidden className="bg-radial to-background absolute inset-0 from-transparent to-75% dark:to-black" />
        <div className="bg-background absolute inset-0 m-auto flex size-12 items-center justify-center border-l border-t dark:bg-black dark:border-zinc-800">
            {children}
        </div>
    </div>
);

export default function Features() {
    return (
        <section className="py-16 md:py-24 dark:bg-black">
            <div className="mx-auto max-w-5xl px-6">
                <div className="text-center mb-10 md:mb-16">
                    <h2 className="text-balance text-3xl md:text-4xl font-semibold text-white lg:text-5xl">Unlock the Power of Satsuma</h2>
                    <p className="mt-4 text-zinc-400 max-w-2xl mx-auto">Simple, Efficient, Community-Driven DeFi on Citrea.</p>
                </div>
                <div className="mx-auto mt-8 grid max-w-sm divide-y dark:divide-zinc-800 overflow-hidden border dark:border-zinc-800 dark:bg-black md:mt-16 md:max-w-none md:grid-cols-3 md:divide-x md:divide-y-0 rounded-lg">
                    <div className="group p-6 md:p-8 text-center">
                        <div className="pb-4">
                            <CardDecorator>
                                <Coins className="size-6 text-primary" aria-hidden />
                            </CardDecorator>
                            <h3 className="mt-6 font-medium text-white">Gasless Transactions</h3>
                        </div>
                        <div className="p-0">
                            <p className="text-sm text-zinc-400">Swap, stake, and vote with zero gas fees via our meta-transaction network.</p>
                        </div>
                    </div>

                    <div className="group p-6 md:p-8 text-center">
                        <div className="pb-4">
                            <CardDecorator>
                                <UserCheck className="size-6 text-primary" aria-hidden />
                            </CardDecorator>
                            <h3 className="mt-6 font-medium text-white">Simplified Experience</h3>
                        </div>
                        <div className="p-0">
                            <p className="mt-3 text-sm text-zinc-400">Easy onboarding with social login and automated reward compounding.</p>
                        </div>
                    </div>

                    <div className="group p-6 md:p-8 text-center">
                        <div className="pb-4">
                            <CardDecorator>
                                <Box className="size-6 text-primary" aria-hidden />
                            </CardDecorator>
                            <h3 className="mt-6 font-medium text-white">Open & Accessible</h3>
                        </div>
                        <div className="p-0">
                            <p className="mt-3 text-sm text-zinc-400">Built on Base L2 for broad adoption, welcoming everyone to the community.</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
