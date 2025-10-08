import AlgebraLogo from "@/assets/algebra-logo.svg";
import AlgebraIntegral from "@/assets/algebra-integral.svg";
import { cn } from "@/lib/utils";

const PoweredByAlgebra = ({ className }: { className?: string }) => {
    return (
        <a href={"https://algebra.finance"} target="_blank" rel="noopener noreferrer" className={cn("flex items-center justify-end gap-1 p-1", className)}>
            <span className="text-[10px] text-zinc-500">Powered by</span>
            <div className="flex items-center gap-1">
                <div className="flex items-center justify-center w-[12px] h-[12px] rounded-full">
                    <img src={AlgebraLogo} width={12} height={12} />
                </div>
                <img src={AlgebraIntegral} width={70} height={12} />
            </div>
        </a>
    );
};

export default PoweredByAlgebra;
