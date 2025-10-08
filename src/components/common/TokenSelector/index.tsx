import { TokenFieldsFragment } from "@/graphql/generated/graphql";
import { Currency, Token } from "@cryptoalgebra/satsuma-sdk";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FixedSizeList as RawFixedSizeList } from "react-window";

// import tokens from "@/../tokens/blockchains/base/tokenlist.json";
import { DEFAULT_NATIVE_NAME, DEFAULT_NATIVE_SYMBOL } from "@/constants/default-chain-id";
import { useAllTokens } from "@/hooks/tokens/useAllTokens";
import { ADDRESS_ZERO } from "@cryptoalgebra/satsuma-sdk";
import { ImportTokenRow } from "./ImportTokenRow";
import { LoadingRow } from "./LoadingRow";
import { PopularTokenGrid } from "./PopularTokenGrid";
import { Row } from "./Row";
import { Search } from "./Search";
import { TokenSelectorView } from "./tokenSelectorView";
import { useBlacklist } from "@/hooks/blacklist/useBlacklist";
import { Address } from "viem";
import { Skeleton } from "@/components/ui/skeleton";
import { TFY, USDC, WETH, newWETH, O33, ZNT, NUSD_TOKEN_SEPOLIA } from "@/constants/addresses";

// Create a wrapper component for FixedSizeList to fix TypeScript errors
const FixedSizeList = RawFixedSizeList as any;

// Improved token loading skeleton component
const TokenLoadingSkeleton = () => {
    return (
        <div className="flex flex-col gap-2">
            {/* Popular tokens section skeleton */}
            <div className="pt-1 font-semibold text-lg">Popular</div>
            <div className="flex overflow-x-auto pb-4 gap-4 no-scrollbar">
                {[...Array(4)].map((_, index) => (
                    <div key={index} className="flex items-center p-3 w-[150px] h-[70px] bg-zinc-900/40 border border-zinc-800/30 rounded-lg">
                        <div className="flex items-center gap-3">
                            <Skeleton className="h-7 w-7 rounded-full" />
                            <div>
                                <Skeleton className="h-5 w-14 mb-1" />
                                <Skeleton className="h-3 w-20" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Token list skeleton */}
            {[...Array(5)].map((_, index) => (
                <div key={index} className="flex items-center gap-3 py-2 px-3 bg-zinc-900/40 border border-zinc-800/30 rounded-lg mb-2">
                    <Skeleton className="h-7 w-7 rounded-full" />
                    <div className="flex flex-col flex-1 gap-1">
                        <Skeleton className="h-5 w-16" />
                        <Skeleton className="h-3 w-24" />
                    </div>
                    <Skeleton className="h-4 w-16" />
                </div>
            ))}
        </div>
    );
};

type TokenSelectorViewType = (typeof TokenSelectorView)[keyof typeof TokenSelectorView];

export const TokenSelector = ({
    onSelect,
    otherCurrency,
    showNativeToken,
}: {
    onSelect: (currency: Currency) => void;
    otherCurrency: Currency | null | undefined;
    showNativeToken?: boolean;
}) => {
    const [selectorView, setSelectorView] = useState<TokenSelectorViewType>(TokenSelectorView.DEFAULT_LIST);
    const [matchedTokens, setMatchedTokens] = useState<Array<TokenFieldsFragment>>([]);
    const [tokenForImport, setTokenForImport] = useState<Token>();
    const [popularTokens, setPopularTokens] = useState<Array<TokenFieldsFragment>>([]);

    const { tokens, isLoading } = useAllTokens(showNativeToken);

    // Use the blacklist hook
    const { isTokenBlacklisted } = useBlacklist();

    // Filter out blacklisted tokens
    const filteredNonBlacklistedTokens = useMemo(() => {
        if (!tokens) return [];
        return tokens.filter((token) => !isTokenBlacklisted(token.id as Address));
    }, [tokens, isTokenBlacklisted]);

    // Filter out blacklisted tokens from matched tokens
    const filteredMatchedTokens = useMemo(() => {
        if (!matchedTokens.length) return [];
        return matchedTokens.filter((token) => !isTokenBlacklisted(token.id as Address));
    }, [matchedTokens, isTokenBlacklisted]);

    // Use either filtered matched tokens or all filtered tokens
    const filteredTokens = useMemo(
        () => (filteredMatchedTokens.length ? filteredMatchedTokens : filteredNonBlacklistedTokens),
        [filteredMatchedTokens, filteredNonBlacklistedTokens],
    );

    const handleSearch = (matchedTokens: TokenFieldsFragment[], importToken: Token | undefined) => {
        if (matchedTokens.length) {
            setMatchedTokens(matchedTokens);
            setSelectorView(TokenSelectorView.DEFAULT_LIST);
        } else if (importToken) {
            // Check if import token is blacklisted
            if (importToken.address && isTokenBlacklisted(importToken.address as Address)) {
                setSelectorView(TokenSelectorView.NOT_FOUND);
                return;
            }
            setTokenForImport(importToken);
            setSelectorView(TokenSelectorView.IMPORT_TOKEN);
        } else if (!isLoading) {
            setSelectorView(TokenSelectorView.NOT_FOUND);
        }
    };

    const itemKey = useCallback((index: number, data: TokenFieldsFragment[]) => {
        const currency = data[index];
        return currency.id;
    }, []);

    const getPopularTokens = useCallback(async () => {
        try {
            // TODO: ADD API REQUEST
            // const getData = await fetch("https://api.thirdfy.com/api/v1/tokens/8453/popular", {
            //     "X-API-Key": "ed37ua0r-4f45-250f-8638-92f05633be5e",
            // });
            // const dataJson = await getData.json();
            const POPULARS_TOKENS: Array<TokenFieldsFragment> = [
                // Added SUMA as the first token in the popular list
                {
                    id: TFY,
                    symbol: "SUMA",
                    name: "Satsuma Token",
                    decimals: 18,
                    derivedMatic: 1,
                    __typename: "Token",
                },
                {
                    id: ADDRESS_ZERO,
                    symbol: DEFAULT_NATIVE_SYMBOL,
                    name: DEFAULT_NATIVE_NAME,
                    decimals: 18,
                    derivedMatic: 1,
                    __typename: "Token",
                },
                {
                    id: NUSD_TOKEN_SEPOLIA,
                    symbol: "NUSD",
                    name: "NUSD",
                    decimals: 18,
                    derivedMatic: 1,
                    __typename: "Token",
                },
                {
                    id: USDC,
                    symbol: "USDC",
                    name: "USDC",
                    decimals: 6,
                    derivedMatic: 1,
                    __typename: "Token",
                },
                {
                    id: ZNT,
                    symbol: "ZNT",
                    name: "Zentra",
                    decimals: 18,
                    derivedMatic: 1,
                    __typename: "Token",
                },
                {
                    id: O33,
                    symbol: "s33",
                    name: "s33 Token",
                    decimals: 18,
                    derivedMatic: 1,
                    __typename: "Token",
                },
            ];

            // Filter popular tokens to exclude blacklisted ones
            const filteredPopulars = POPULARS_TOKENS.filter((token) => !isTokenBlacklisted(token.id as Address));

            setPopularTokens(filteredPopulars);
        } catch (error) {
            console.log({ error });
        }
    }, [isTokenBlacklisted]);

    useEffect(() => {
        getPopularTokens();
    }, [getPopularTokens]);

    return (
        <div className="flex flex-col gap-1 pt-2 w-full px-4">
            <Search data={tokens} onSearch={handleSearch} />
            {selectorView === TokenSelectorView.DEFAULT_LIST ? (
                isLoading ? (
                    <TokenLoadingSkeleton />
                ) : (
                    <>
                        <div className="pt-1 font-semibold text-lg">Popular</div>
                        <div className="flex overflow-x-auto pb-4 gap-4 no-scrollbar w-full">
                            {!!popularTokens?.length &&
                                popularTokens.map((token) => {
                                    return <PopularTokenGrid key={token.id} token={token} onSelect={onSelect} otherCurrency={otherCurrency} />;
                                })}
                        </div>

                        <FixedSizeList
                            width={"100%"}
                            height={304}
                            itemData={filteredTokens}
                            itemCount={filteredTokens.length}
                            itemKey={itemKey}
                            itemSize={76}
                        >
                            {({ data, index, style }: any) => (
                                <Row data={data} index={index} style={style} onSelect={onSelect} otherCurrency={otherCurrency} />
                            )}
                        </FixedSizeList>
                    </>
                )
            ) : selectorView === TokenSelectorView.IMPORT_TOKEN && tokenForImport ? (
                <ImportTokenRow token={tokenForImport} setSelectorView={setSelectorView} setTokenForImport={setTokenForImport} />
            ) : (
                <div className="flex items-center justify-center h-[304px]">Token not found</div>
            )}
        </div>
    );
};
