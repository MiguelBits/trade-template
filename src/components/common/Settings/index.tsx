import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { useUserState } from "@/state/userStore";
import { Percent } from "@cryptoalgebra/satsuma-sdk";
import { SettingsIcon } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const Settings = () => {
    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button variant={"ghost"} size={"icon"} className="rounded-full h-9 w-9 text-zinc-400 hover:text-primary-button">
                    <SettingsIcon className="h-5 w-5" />
                </Button>
            </PopoverTrigger>
            <PopoverContent
                align={"end"}
                className="flex flex-col gap-4 p-6 w-fit bg-zinc-900 rounded-xl border border-zinc-800/50 text-white shadow-lg"
            >
                <div className="text-lg font-bold text-primary-button">Transaction Settings</div>
                <Separator orientation={"horizontal"} className="bg-zinc-800/50" />
                <SlippageTolerance />
                <TransactionDeadline />
                <Multihop />
                <ExpertMode />
            </PopoverContent>
        </Popover>
    );
};

const SlippageTolerance = () => {
    const {
        slippage,
        actions: { setSlippage },
    } = useUserState();

    const [slippageInput, setSlippageInput] = useState("");
    const [slippageError, setSlippageError] = useState<boolean>(false);

    function parseSlippageInput(value: string) {
        // populate what the user typed and clear the error
        setSlippageInput(value);
        setSlippageError(false);

        if (value.length === 0) {
            setSlippage("auto");
        } else {
            const parsed = Math.floor(Number.parseFloat(value) * 100);

            if (!Number.isInteger(parsed) || parsed < 0 || parsed > 5000) {
                setSlippage("auto");
                if (value !== ".") {
                    setSlippageError(true);
                }
            } else {
                setSlippage(new Percent(parsed, 10_000));
            }
        }
    }

    const tooLow = slippage !== "auto" && slippage.lessThan(new Percent(5, 10_000));
    const tooHigh = slippage !== "auto" && slippage.greaterThan(new Percent(1, 100));

    const slippageString = slippage !== "auto" ? slippage.toFixed(2) : "auto";

    return (
        <div className="flex flex-col gap-2">
            <div className="text-sm font-semibold text-white">Slippage Tolerance</div>
            <div className="flex gap-2">
                <Button
                    variant={slippageString === "auto" ? "iconActive" : "icon"}
                    size={"sm"}
                    onClick={() => parseSlippageInput("")}
                    className={
                        slippageString === "auto" ? "bg-zinc-800 hover:bg-zinc-700 text-primary-button" : "text-zinc-400 hover:text-primary-button"
                    }
                >
                    Auto
                </Button>
                <Button
                    variant={slippageString === "0.10" ? "iconActive" : "icon"}
                    size={"sm"}
                    onClick={() => parseSlippageInput("0.10")}
                    className={
                        slippageString === "0.10" ? "bg-zinc-800 hover:bg-zinc-700 text-primary-button" : "text-zinc-400 hover:text-primary-button"
                    }
                >
                    0.1%
                </Button>
                <Button
                    variant={slippageString === "0.50" ? "iconActive" : "icon"}
                    size={"sm"}
                    onClick={() => parseSlippageInput("0.5")}
                    className={
                        slippageString === "0.50" ? "bg-zinc-800 hover:bg-zinc-700 text-primary-button" : "text-zinc-400 hover:text-primary-button"
                    }
                >
                    0.5%
                </Button>
                <Button
                    variant={slippageString === "1.00" ? "iconActive" : "icon"}
                    size={"sm"}
                    onClick={() => parseSlippageInput("1")}
                    className={
                        slippageString === "1.00" ? "bg-zinc-800 hover:bg-zinc-700 text-primary-button" : "text-zinc-400 hover:text-primary-button"
                    }
                >
                    1%
                </Button>
                <div className="flex">
                    <Input
                        value={slippageInput.length > 0 ? slippageInput : slippage === "auto" ? "" : slippage.toFixed(2)}
                        onChange={(e) => parseSlippageInput(e.target.value)}
                        onBlur={() => {
                            setSlippageInput("");
                            setSlippageError(false);
                        }}
                        className={`text-right border-none text-md font-semibold bg-zinc-950 rounded-l-xl rounded-r-none w-[70px] text-primary-button`}
                        placeholder={"0.0"}
                    />
                    <div className="bg-zinc-950 text-sm p-2 pt-2.5 rounded-r-xl select-none text-primary-button">%</div>
                </div>
            </div>
            {slippageError || tooLow || tooHigh ? (
                <div>
                    {slippageError ? (
                        <div className="bg-red-900 text-red-200 px-2 py-1 rounded-xl text-xs">Enter a valid slippage percentage</div>
                    ) : (
                        <div className="bg-yellow-900 text-yellow-200 px-2 py-1 rounded-xl text-xs">
                            {tooLow ? "Your transaction may fail" : "Your transaction may be frontrun"}
                        </div>
                    )}
                </div>
            ) : null}
        </div>
    );
};

const TransactionDeadline = () => {
    const {
        txDeadline,
        actions: { setTxDeadline },
    } = useUserState();

    const [deadlineInput, setDeadlineInput] = useState("");
    const [deadlineError, setDeadlineError] = useState<boolean>(false);

    function parseCustomDeadline(value: string) {
        setDeadlineInput(value);
        setDeadlineError(false);

        if (value.length === 0) {
            setTxDeadline(60 * 30);
        } else {
            try {
                const parsed: number = Math.floor(Number.parseFloat(value) * 60);
                if (!Number.isInteger(parsed) || parsed < 60 || parsed > 180 * 60) {
                    setDeadlineError(true);
                } else {
                    setTxDeadline(parsed);
                }
            } catch (error) {
                setDeadlineError(true);
            }
        }
    }

    return (
        <div className="flex flex-col gap-2">
            <div className="text-sm font-semibold text-white">Transaction Deadline</div>
            <div className="flex">
                <Input
                    placeholder={"30"}
                    value={deadlineInput.length > 0 ? deadlineInput : txDeadline === 180 ? "" : (txDeadline / 60).toString()}
                    onChange={(e) => parseCustomDeadline(e.target.value)}
                    onBlur={() => {
                        setDeadlineInput("");
                        setDeadlineError(false);
                    }}
                    color={deadlineError ? "red" : ""}
                    className={`text-left border-none text-md font-semibold bg-zinc-950 rounded-l-xl rounded-r-none w-full`}
                />
                <div className="bg-zinc-950 text-sm p-2 pt-2.5 rounded-r-xl select-none">minutes</div>
            </div>
        </div>
    );
};

const ExpertMode = () => {
    const {
        isExpertMode,
        actions: { setIsExpertMode },
    } = useUserState();

    return (
        <div className="flex flex-col gap-1 max-w-[332px]">
            <div className="flex justify-between items-center gap-2 text-sm font-semibold">
                <label htmlFor="expert-mode" className="text-white">
                    Expert mode
                </label>
                <Switch
                    id="expert-mode"
                    checked={isExpertMode}
                    onCheckedChange={setIsExpertMode}
                    className="data-[state=checked]:bg-primary-button"
                />
            </div>
            <p className="text-xs text-zinc-400">Advanced control over swap parameters such as price setting and gas management.</p>
        </div>
    );
};

const Multihop = () => {
    const {
        isMultihop,
        actions: { setIsMultihop },
    } = useUserState();

    return (
        <div className="flex flex-col gap-1 max-w-[332px]">
            <div className="flex justify-between items-center gap-2 text-sm font-semibold">
                <label htmlFor="multihop" className="text-white">
                    Multihop
                </label>
                <Switch id="multihop" checked={isMultihop} onCheckedChange={setIsMultihop} className="data-[state=checked]:bg-primary-button" />
            </div>
            <p className="text-xs text-zinc-400">Optimized trades across multiple liquidity pools.</p>
        </div>
    );
};

export default Settings;
