import { Button } from "@/components/ui/button";
import { useAccount, useBalance } from "wagmi";

const Balance = () => {
    const { address } = useAccount();
    const { data: balance } = useBalance({
        address: address,
    });

    const shortenAddress = (addr: string) => {
        if (!addr) return "";
        return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
    };

    return (
        <Button variant="outline" size="sm" className="flex items-center gap-2 px-2">
            <div className="flex items-center gap-2">
                <span className="text-sm font-medium">
                    {balance?.formatted.slice(0, 6)} {balance?.symbol}
                </span>
                <span className="text-sm text-zinc-400">{shortenAddress(address || "")}</span>
            </div>
        </Button>
    );
};

export default Balance;
