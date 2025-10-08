import React from "react";

interface NewXTFYIconProps {
    size?: number;
    className?: string;
}

const NewXTFYIcon: React.FC<NewXTFYIconProps> = ({ size = 24, className = "" }) => {
    return (
        <div
            className={`flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600 rounded-full ${className}`}
            style={{ width: size, height: size }}
        >
            <span className="text-white font-bold" style={{ fontSize: size * 0.5 }}>
                X
            </span>
        </div>
    );
};

export default NewXTFYIcon;
