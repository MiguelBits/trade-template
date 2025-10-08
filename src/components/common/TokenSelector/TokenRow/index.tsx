import { useCurrency } from "@/hooks/common/useCurrency";
import { cn } from "@/lib/utils";
import { formatBalanceWithCommas } from "@/utils/common/formatBalance";
import { formatETHWithCommas, isETHorWETH } from "@/utils/common/formatETH";
import { ADDRESS_ZERO, Currency } from "@cryptoalgebra/satsuma-sdk";

import { TokenFieldsFragment } from "@/graphql/generated/graphql";
import { Copy } from "lucide-react";
import { useMemo, useState } from "react";
import { Address } from "viem";
import { useBalance } from "wagmi";
import TokenLogo from "../../TokenLogo";

export const TokenRow = ({
    account,
    token,
    onSelect,
    otherCurrency,
    style,
}: {
    token: TokenFieldsFragment;
    account: Address | undefined;
    onSelect: (currency: Currency) => void;
    otherCurrency: Currency | null | undefined;
    style: React.CSSProperties;
}) => {
    const currency = useCurrency(token.id as Address);

    const { data: balance, isLoading } = useBalance({
        address: account,
        token: token.id === ADDRESS_ZERO ? undefined : (token.id as Address),
    });

    const balanceString = useMemo(() => {
        if (isLoading || !balance) return "Loading...";

        // Use special ETH formatting for ETH and WETH tokens
        if (isETHorWETH(token.symbol)) {
            return formatETHWithCommas(balance.formatted);
        }

        return formatBalanceWithCommas(balance.formatted);
    }, [balance, isLoading, token.symbol]);

    const lock = otherCurrency?.isNative ? token.id === ADDRESS_ZERO : token.id.toLowerCase() === otherCurrency?.wrapped.address.toLowerCase();

    const [isCopied, setIsCopied] = useState(false);

    const handleCopy = (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
        e.stopPropagation();
        navigator.clipboard.writeText(token.id).then(() => {
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 3000);
        });
    };

    return (
        <div
            className={`flex items-center justify-between w-full py-2 px-3 text-left bg-card rounded-lg duration-75 hover:bg-zinc-800 disabled:hover:bg-card disabled:opacity-60 ${lock ? "cursor-not-allowed" : "cursor-pointer"}`}
            onClick={() => currency && !lock && onSelect(currency)}
            style={{ ...style, height: 76 - 8 }}
        >
            <div className="flex items-center gap-3">
                <TokenLogo token={currency} size={28} />
                <div>
                    <div className="flex items-center gap-2">
                        <div className="font-bold">{token.symbol}</div>
                        <button
                            className={cn(
                                'relative duration-75 hover:text-white/70 after:absolute after:text-xs after:left-5 after:top-1 after:content-["Copied"] after:duration-100',
                                isCopied ? "after:block" : "after:hidden",
                            )}
                            onClick={handleCopy}
                        >
                            <Copy size={12} />
                        </button>
                    </div>
                    <div className="text-xs text-zinc-400 truncate max-w-[180px]">{token.name}</div>
                </div>
            </div>
            <div className="text-sm text-zinc-400">{isLoading ? "Loading..." : balance ? balanceString : ""}</div>
        </div>
    );
};
