import React from "react";
import { Sprout } from "lucide-react";

interface FarmingPositionImgProps {
    positionId: bigint;
    size?: number;
    className?: string;
}

export const FarmingPositionImg: React.FC<FarmingPositionImgProps> = ({ positionId, size = 40, className = "" }) => {
    return (
        <div
            className={`flex items-center justify-center bg-gradient-to-br from-yellow-500 to-orange-600 rounded-lg ${className}`}
            style={{ width: size, height: size }}
        >
            <Sprout className="text-white" size={size * 0.6} />
        </div>
    );
};
