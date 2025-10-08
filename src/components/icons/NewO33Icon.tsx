import React from "react";

interface NewO33IconProps {
    size?: number;
    className?: string;
}

const NewO33Icon: React.FC<NewO33IconProps> = ({ size = 24, className = "" }) => {
    return (
        <div
            className={`flex items-center justify-center bg-gradient-to-br from-green-500 to-emerald-600 rounded-full ${className}`}
            style={{ width: size, height: size }}
        >
            <span className="text-white font-bold" style={{ fontSize: size * 0.5 }}>
                O
            </span>
        </div>
    );
};

export default NewO33Icon;
