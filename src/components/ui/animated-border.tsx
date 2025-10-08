"use client";

import { cn } from "@/lib/utils";
import { BorderBeam } from "@/components/magicui/border-beam";
import React from "react";

interface AnimatedBorderProps {
    children: React.ReactNode;
    className?: string;
    borderSize?: number;
    duration?: number;
    reverse?: boolean;
    colorIntensity?: "light" | "medium" | "strong";
    borderRadius?: string;
}

export const AnimatedBorder = ({
    children,
    className,
    borderSize = 200,
    duration = 6,
    reverse = false,
    colorIntensity = "medium",
    borderRadius = "32px",
    ...rest
}: AnimatedBorderProps) => {
    const intensityMap = {
        light: "from-[#D35400]/40 via-[#E67E22]/40 to-transparent",
        medium: "from-[#D35400]/60 via-[#E67E22]/60 to-transparent",
        strong: "from-[#D35400]/80 via-[#E67E22]/80 to-transparent",
    };

    // Remove borderRadius from props passed to DOM element
    const safeRest = { ...rest };
    if ("borderRadius" in safeRest) delete safeRest.borderRadius;

    return (
        <div className={cn("relative overflow-hidden", className)} style={{ borderRadius }} {...safeRest}>
            {children}
            <BorderBeam
                size={borderSize}
                duration={duration}
                className={cn("from-transparent to-transparent", intensityMap[colorIntensity])}
                reverse={reverse}
            />
        </div>
    );
};

export default AnimatedBorder;
