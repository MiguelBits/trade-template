import { TokenFieldsFragment } from "@/graphql/generated/graphql";
import { Currency } from "@cryptoalgebra/satsuma-sdk";
import { useAccount } from "wagmi";
import { TokenRow } from "../TokenRow";

interface Props {
    data: TokenFieldsFragment[];
    index: number;
    style: React.CSSProperties;
    onSelect: (currency: Currency) => void;
    otherCurrency: Currency | null | undefined;
}

export const Row = ({ data, index, style, onSelect, otherCurrency }: Props) => {
    const { address: account } = useAccount();

    const token = data[index];

    if (!token) return null;

    return <TokenRow account={account} onSelect={onSelect} token={token} otherCurrency={otherCurrency} style={style} />;
};
