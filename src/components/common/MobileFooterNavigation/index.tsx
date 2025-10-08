import React from "react";
import { Link, useLocation } from "react-router-dom";
import { TrendingUp, Plus, Droplets, LayoutDashboard, Rocket } from "lucide-react";

// Define PATHS locally since it's not in a separate file
const PATHS = {
    DASHBOARD: "/dashboard",
    SWAP: "/trade",
    POOLS: "/pools",
    LIQUIDITY: "/liquidity",
    XSAT: "/earn",
    STAKE: "/stake",
    INCENTIVES: "/incentives",
    VOTE: "/vote",
};

interface NavItem {
    title: string;
    link: string;
    icon: React.ComponentType<{ className?: string }>;
    activePaths: string[];
}

const navItems: NavItem[] = [
    {
        title: "Trade",
        link: "/trade",
        icon: TrendingUp,
        activePaths: [PATHS.SWAP, "/trade"],
    },
    {
        title: "Earn",
        link: "/earn",
        icon: Plus,
        activePaths: [PATHS.XSAT, PATHS.STAKE, PATHS.INCENTIVES, "/earn"],
    },
    {
        title: "Liquidity",
        link: "/liquidity",
        icon: Droplets,
        activePaths: [PATHS.POOLS, PATHS.LIQUIDITY, "/liquidity"],
    },
    {
        title: "Dashboard",
        link: "/dashboard",
        icon: LayoutDashboard,
        activePaths: [PATHS.DASHBOARD, "/dashboard"],
    },
    {
        title: "LaunchBapps",
        link: "/bapps",
        icon: Rocket,
        activePaths: ["/bapps"],
    },
];

const MobileFooterNavigation = () => {
    const { pathname } = useLocation();

    const isActive = (activePaths: string[]) => {
        return activePaths.some((path) => pathname.startsWith(path));
    };

    return (
        <nav className="fixed bottom-0 left-0 right-0 z-50 bg-black/95 backdrop-blur-sm border-t border-gray-800 lg:hidden">
            <div className="flex items-center justify-around px-2 py-2">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.activePaths);

                    return (
                        <Link
                            key={item.title}
                            to={item.link}
                            className={`flex flex-col items-center justify-center py-2 px-3 rounded-lg transition-all duration-200 min-w-0 flex-1 ${
                                active ? "text-orange-500" : "text-gray-400 hover:text-gray-300"
                            }`}
                        >
                            <Icon className={`w-5 h-5 mb-1 ${active ? "text-orange-500" : "text-gray-400"}`} />
                            <span className={`text-xs font-medium truncate ${active ? "text-orange-500" : "text-gray-400"}`}>{item.title}</span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
};

export default MobileFooterNavigation;
