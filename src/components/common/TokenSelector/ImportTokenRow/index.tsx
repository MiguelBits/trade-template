import { Token } from "@cryptoalgebra/satsuma-sdk";
import { Address } from "viem";

import { useTokensState } from "@/state/tokensStore";
import TokenLogo from "../../TokenLogo";
import { TokenSelectorView } from "../tokenSelectorView";

interface Props {
    token: Token;
    setSelectorView: React.Dispatch<React.SetStateAction<string>>;
    setTokenForImport: React.Dispatch<React.SetStateAction<Token | undefined>>;
}

export const ImportTokenRow = ({ token, setSelectorView, setTokenForImport }: Props) => {
    const {
        actions: { importToken },
    } = useTokensState();

    const handleImport = (token: Token) => {
        importToken(token.address as Address, token.symbol || "Unknown", token.name || "Unknown", token.decimals, token.chainId);
        setSelectorView(TokenSelectorView.DEFAULT_LIST);
        setTokenForImport(undefined);
    };

    return (
        <div className="flex justify-between w-full text-left">
            <div className="flex items-center gap-4">
                <div>
                    <TokenLogo token={token} size={28} />
                </div>
                <div>
                    <div>{token.symbol}</div>
                    <div>{token.name}</div>
                </div>
            </div>
            <button
                className="px-4 bg-primary-button text-primary-foreground font-bold hover:bg-primary-button/80 rounded-lg text-md"
                onClick={() => handleImport(token)}
            >
                Import
            </button>
        </div>
    );
};
