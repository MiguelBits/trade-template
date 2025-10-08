import { cn } from "@/lib/utils";
import { TokenIcon as Web3TokenIcon } from "@web3icons/react";
import React, { ReactNode } from "react";
import NewO33Icon from "@/components/icons/NewO33Icon";
// Import the TVariant type from @web3icons/common if available, otherwise use a type union
type IconVariant = "mono" | "branded" | "background";

interface CustomTokenIconProps {
    symbol: string;
    size: number;
    variant?: IconVariant;
    className?: string;
    fallback?: ReactNode;
}

const CustomTokenLogo: React.FC<{ size: number; className?: string }> = ({ size, className }) => {
    return (
        <div className={cn("relative flex items-center justify-center bg-zinc-950 rounded-full", className)} style={{ width: size, height: size }}>
            <img src="/satsuma-logo.svg" alt="Token logo" width={size * 0.9} height={size * 0.9} />
            <div className="absolute inset-0 rounded-full border-2 border-[#FFBE0Ad9]" style={{ width: size, height: size }} />
        </div>
    );
};

const XTokenLogo: React.FC<{ size: number; className?: string }> = ({ size, className }) => {
    return (
        <div className={cn("relative flex items-center justify-center bg-zinc-950 rounded-full", className)} style={{ width: size, height: size }}>
            <img src="/(x)satsuma-logo.png" alt="xToken logo" width={size * 3} height={size * 3} />
            <div className="absolute inset-0 rounded-full border-2 border-[#FFBE0Ad9]" style={{ width: size, height: size }} />
        </div>
    );
};

const NectarTokenLogo: React.FC<{ size: number; className?: string }> = ({ size, className }) => {
    return (
        <div className={cn("relative flex items-center justify-center bg-[#FFBE0A] rounded-full", className)} style={{ width: size, height: size }}>
            <img src="/nusd-icon.svg" alt="NUSD logo" width={size * 0.9} height={size * 0.9} />
        </div>
    );
};

const O33TokenLogo: React.FC<{ size: number; className?: string }> = ({ size, className }) => {
    return <NewO33Icon size={size} className={className} />;
};

const CBTCLogo: React.FC<{ size: number; className?: string }> = ({ size, className }) => {
    return <img src="/cBTC-logo.svg" alt="CBTC logo" width={size * 0.9} height={size * 0.9} />;
};

const ZNTLogo: React.FC<{ size: number; className?: string }> = ({ size, className }) => {
    return (
        <div className={cn("relative flex items-center justify-center bg-zinc-950 rounded-full", className)} style={{ width: size, height: size }}>
            <img src="/zentra-1.png" alt="ZNT logo" width={size * 0.9} height={size * 0.9} />
        </div>
    );
};

/**
 * Custom TokenIcon component that handles special cases like WETH, SUMA, and xSAT
 * - If the token is WETH, it will display the ETH logo instead
 * - If the token is SUMA or TFY, it will use the custom token logo
 * - If the token is xTFY, it will use the xToken logo
 * - If the token is 0GAS or x0GAS, it will use the ZeroGasIcon component
 * - If the token is WCBTC or CBTC, it will display the BTC logo
 * - If the token is NUSD, it will use the NectarTokenLogo component
 * - If the token is ZNT, it will use the ZNTLogo component
 */
const TokenIcon: React.FC<CustomTokenIconProps> = ({ symbol, size, variant = "background", className = "", fallback }) => {
    // Handle special cases for SUMA, TFY, and xTFY
    if (["SUMA", "TFY"].includes(symbol)) {
        return <CustomTokenLogo size={size} className={className} />;
    }

    if (["veSUMA", "xTFY"].includes(symbol)) {
        return <XTokenLogo size={size} className={className} />;
    }

    if (symbol === "s33") {
        return <O33TokenLogo size={size} className={className} />;
    }

    if (symbol === "NUSD") {
        return <NectarTokenLogo size={size} className={className} />;
    }

    if (symbol === "CBTC") {
        return <CBTCLogo size={size} className={className} />;
    }

    if (symbol === "ZNT") {
        return <ZNTLogo size={size} className={className} />;
    }

    // Handle WETH case and BTC variants
    let displaySymbol = symbol;
    if (symbol?.toUpperCase() === "WETH") {
        displaySymbol = "ETH";
    } else if (symbol?.toUpperCase() === "WCBTC") {
        displaySymbol = "WBTC";
    }

    // Default case: use Web3TokenIcon
    return <Web3TokenIcon symbol={displaySymbol} size={size} variant={variant} className={className} fallback={fallback} />;
};

export default TokenIcon;
