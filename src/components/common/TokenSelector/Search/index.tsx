import { TokenFieldsFragment } from "@/graphql/generated/graphql";
import { useAlgebraToken } from "@/hooks/common/useAlgebraToken";
import useDebounce from "@/hooks/common/useDebounce";
import { useFuse } from "@/hooks/common/useFuse";
import { ExtendedNative, Token } from "@cryptoalgebra/satsuma-sdk";
import { useEffect, useMemo, useState } from "react";
import { Address, isAddress } from "viem";

export const Search = ({
    data,
    onSearch,
}: {
    data: TokenFieldsFragment[];
    onSearch: (matchedTokens: TokenFieldsFragment[], importToken: Token | undefined) => void;
}) => {
    const [query, setQuery] = useState<Address | string | undefined>(undefined);
    const debouncedQuery = useDebounce(query, 200);
    const tokenEntity = useAlgebraToken(debouncedQuery && isAddress(debouncedQuery) ? debouncedQuery : undefined);

    const fuseOptions = useMemo(
        () => ({
            keys: ["id", "symbol", "name"],
            threshold: 0,
        }),
        [],
    );

    const { result, pattern, search } = useFuse<TokenFieldsFragment>({
        data,
        options: fuseOptions,
    });

    const handleInput = (input: string | undefined) => {
        setQuery(input);
    };

    useEffect(() => {
        search(query);
    }, [query, search]);

    useEffect(() => {
        onSearch(result, tokenEntity instanceof ExtendedNative ? undefined : tokenEntity);
    }, [result, tokenEntity, pattern, onSearch]);

    return (
        <input
            type="text"
            placeholder="Search name or paste address"
            autoComplete="off"
            className="w-full max-w-full text-white px-4 py-3 bg-zinc-950 rounded-xl border border-card-border"
            onChange={(e) => handleInput(e.target.value)}
        />
    );
};
