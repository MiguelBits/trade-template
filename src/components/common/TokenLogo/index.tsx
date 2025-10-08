import { Currency } from "@cryptoalgebra/satsuma-sdk";
import React from "react";
import TokenIcon from "@/components/common/TokenIcon";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { TokenFieldsFragment } from "@/graphql/generated/graphql";

interface TokenLogoProps {
    token: TokenFieldsFragment | Currency | undefined | null;
    size: number;
    className?: string;
    style?: React.CSSProperties;
}

const TokenLogo = ({ token, size, className, style = {} }: TokenLogoProps) => {
    if (!token)
        return (
            <Skeleton
                className={cn(`flex rounded-full bg-zinc-950`, className)}
                style={{ minWidth: `${size}px`, minHeight: `${size}px`, width: `${size}px`, height: `${size}px`, ...style }}
            />
        );

    // Special case: s33 or o33, render image directly
    if (token?.symbol?.toLowerCase() === "s33" || token?.symbol?.toLowerCase() === "o33") {
        return (
            <div
                className={cn(
                    `w-[${size}px] h-[${size}px] min-w-[${size}px] min-h-[${size}px] bg-zinc-950 rounded-full border-2 border-[#FFBE0Ad9] flex items-center justify-center`,
                    className,
                )}
                style={{ width: size, height: size, ...style }}
            >
                <img src="/s33.png" alt="s33 Token logo" style={{ width: "90%", height: "90%", borderRadius: "50%", objectFit: "cover" }} />
            </div>
        );
    }

    // Special case: ZNT, render zentra image directly
    if (token?.symbol?.toLowerCase() === "znt") {
        return (
            <div
                className={cn(
                    `w-[${size}px] h-[${size}px] min-w-[${size}px] min-h-[${size}px] bg-zinc-950 rounded-full flex items-center justify-center`,
                    className,
                )}
                style={{ width: size, height: size, ...style }}
            >
                <img src="/zentra-1.png" alt="ZNT Token logo" style={{ width: "90%", height: "90%", borderRadius: "50%", objectFit: "cover" }} />
            </div>
        );
    }

    const classString = cn(`w-[${size}px] h-[${size}px] min-w-[${size}px] min-h-[${size}px] bg-zinc-950 rounded-full`, className);

    const Fallback = () => {
        return (
            <div
                className={`${classString} flex items-center justify-center `}
                style={{ minWidth: `${size}px`, minHeight: `${size}px`, width: `${size}px`, height: `${size}px`, ...style }}
            >
                {token.symbol?.slice(0, 2)}
            </div>
        );
    };

    return <TokenIcon symbol={token.symbol!} size={size} variant="background" fallback={<Fallback />} className="rounded-full" />;
};

export default TokenLogo;
