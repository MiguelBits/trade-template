import { TokenFieldsFragment } from "@/graphql/generated/graphql";
import { useCurrency } from "@/hooks/common/useCurrency";
import { ADDRESS_ZERO, Currency } from "@cryptoalgebra/satsuma-sdk";
import { Address } from "viem";
import { useAccount } from "wagmi";
import TokenLogo from "../../TokenLogo";

interface Props {
    token: TokenFieldsFragment;
    onSelect: (currency: Currency) => void;
    otherCurrency: Currency | null | undefined;
}

export const PopularTokenGrid = ({ token, onSelect, otherCurrency }: Props) => {
    const { address: account } = useAccount();
    const currency = useCurrency(token.id as Address);
    const lock = otherCurrency?.isNative ? token.id === ADDRESS_ZERO : token.id.toLowerCase() === otherCurrency?.wrapped.address.toLowerCase();

    return (
        <div
            onClick={() => !lock && currency && onSelect(currency)}
            className={`flex items-center justify-between p-3 w-[140px] h-[70px] flex-shrink-0 bg-card rounded-lg duration-75 hover:bg-zinc-800 disabled:hover:bg-card disabled:opacity-60 ${lock ? "cursor-not-allowed" : "cursor-pointer"}`}
        >
            <div className="flex items-center gap-2">
                <TokenLogo token={token} size={24} />
                <div className="min-w-0">
                    <div className="font-bold text-base truncate">{token.symbol}</div>
                    <div className="text-xs text-zinc-400 truncate">{token.name}</div>
                </div>
            </div>
        </div>
    );
};
