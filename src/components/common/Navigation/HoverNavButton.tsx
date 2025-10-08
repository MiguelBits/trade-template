import React from "react";
import { Link } from "react-router-dom";
import { HoverBorderGradient } from "@/components/ui/hover-border-gradient";

interface HoverNavButtonProps {
    to: string;
    children: React.ReactNode;
    onClick?: () => void;
    active?: boolean;
}

const HoverNavButton: React.FC<HoverNavButtonProps> = ({ to, children, onClick = () => {}, active = false }) => {
    return (
        <Link to={to} onClick={onClick}>
            <HoverBorderGradient
                containerClassName="rounded-full"
                as="button"
                className={`${active ? "text-primary/95" : "text-white"} bg-zinc-900 py-1 px-4 font-normal`}
                duration={2}
            >
                <span>{children}</span>
            </HoverBorderGradient>
        </Link>
    );
};

export default HoverNavButton;
