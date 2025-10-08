import { Switch } from "@/components/ui/switch";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { PositionsStatus } from "@/types/position-filter-status";
import { usePositionFilterStore } from "@/state/positionFilterStore";
import { cn } from "@/lib/utils";
import { SlidersHorizontal } from "lucide-react";

interface FilterPopoverProps {
    positionTypeFilter: "all" | "automated" | "manual";
    setPositionTypeFilter: (type: "all" | "automated" | "manual") => void;
}

const FilterPopover: React.FC<FilterPopoverProps> = ({ positionTypeFilter, setPositionTypeFilter }) => {
    const [isOpen, setIsOpen] = useState<boolean>(false);
    const {
        filterStatus,
        actions: { setFilterStatus },
    } = usePositionFilterStore();

    return (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    size="sm"
                    className={cn(
                        "bg-transparent border border-zinc-800 text-zinc-400 text-sm px-4 py-1 h-8 ml-1",
                        isOpen && "bg-zinc-800 text-primary-button",
                    )}
                >
                    <SlidersHorizontal className="h-4 w-4 mr-2" />
                    Filters
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-56 p-4 bg-zinc-900 border border-zinc-800">
                <div className="space-y-4">
                    <div className="space-y-2">
                        <h4 className="text-sm font-medium text-zinc-400">Position Type</h4>
                        <div className="flex flex-col gap-2">
                            <Button
                                variant={positionTypeFilter === "all" ? "default" : "outline"}
                                size="sm"
                                onClick={() => setPositionTypeFilter("all")}
                                className={cn(
                                    "w-full justify-start text-xs",
                                    positionTypeFilter === "all"
                                        ? "bg-zinc-800 text-primary-button hover:bg-zinc-700 hover:text-primary-button"
                                        : "bg-transparent border-zinc-800 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-300",
                                )}
                            >
                                All
                            </Button>
                            <Button
                                variant={positionTypeFilter === "automated" ? "default" : "outline"}
                                size="sm"
                                onClick={() => setPositionTypeFilter("automated")}
                                className={cn(
                                    "w-full justify-start text-xs",
                                    positionTypeFilter === "automated"
                                        ? "bg-zinc-800 text-primary-button hover:bg-zinc-700 hover:text-primary-button"
                                        : "bg-transparent border-zinc-800 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-300",
                                )}
                            >
                                Automated
                            </Button>
                            <Button
                                variant={positionTypeFilter === "manual" ? "default" : "outline"}
                                size="sm"
                                onClick={() => setPositionTypeFilter("manual")}
                                className={cn(
                                    "w-full justify-start text-xs",
                                    positionTypeFilter === "manual"
                                        ? "bg-zinc-800 text-primary-button hover:bg-zinc-700 hover:text-primary-button"
                                        : "bg-transparent border-zinc-800 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-300",
                                )}
                            >
                                Manual
                            </Button>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <h4 className="text-sm font-medium text-zinc-400">Status</h4>
                        <div className="flex flex-col gap-3">
                            <label className="flex justify-between items-center">
                                <span className="text-sm text-zinc-400">Open</span>
                                <Switch
                                    checked={Boolean(filterStatus[PositionsStatus.OPEN])}
                                    onCheckedChange={() => setFilterStatus(PositionsStatus.OPEN)}
                                    className="data-[state=checked]:bg-primary-button"
                                />
                            </label>
                            <label className="flex justify-between items-center">
                                <span className="text-sm text-zinc-400">Closed</span>
                                <Switch
                                    checked={Boolean(filterStatus[PositionsStatus.CLOSED])}
                                    onCheckedChange={() => setFilterStatus(PositionsStatus.CLOSED)}
                                    className="data-[state=checked]:bg-primary-button"
                                />
                            </label>
                        </div>
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    );
};

export default FilterPopover;
