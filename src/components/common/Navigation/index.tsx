import { NavLink } from "react-router-dom";
import { ReactNode } from "react";

export const PATHS = {
    HOME: "/",
    ABOUT: "/about",
    PRIVACY: "/privacy",
    TERMS: "/terms",
};

interface MenuItem {
    title: string | ReactNode;
    link: string;
    active: string[];
    disabled?: boolean;
    comingSoon?: boolean;
    special?: boolean;
    tag?: string;
    animated?: boolean;
    mobileOnly?: boolean;
}

const menuItems: (MenuItem & { dropdown?: MenuItem[] })[] = [
    {
        title: "Home",
        link: "/",
        active: [PATHS.HOME],
    },
    {
        title: "About",
        link: "/about",
        active: [PATHS.ABOUT],
    },
    {
        title: "Privacy Policy",
        link: "/privacy",
        active: [PATHS.PRIVACY],
        mobileOnly: true,
    },
    {
        title: "Terms of Service",
        link: "/terms",
        active: [PATHS.TERMS],
        mobileOnly: true,
    },
];

const Navigation = ({ className = "", onItemClick = () => {} }) => {
    // Filter out mobile-only items for desktop navigation
    const isMobile = className.includes("flex-col");
    const filteredMenuItems = isMobile ? menuItems : menuItems.filter((item) => !item.mobileOnly);

    return (
        <nav>
            <ul className={`flex ${className} gap-4 rounded-full whitespace-nowrap`}>
                {filteredMenuItems.map((item) => (
                    <li key={`nav-item-${item.link}`}>
                        <NavLink
                            to={item.link}
                            onClick={onItemClick}
                            className={({ isActive }) =>
                                `py-2 px-4 font-normal select-none duration-200 relative rounded-full
                ${isActive ? "text-primary font-semibold bg-zinc-800" : "text-primary/60 hover:text-primary hover:bg-zinc-900"}`
                            }
                        >
                            {item.title}
                        </NavLink>
                    </li>
                ))}
            </ul>
        </nav>
    );
};

export default Navigation;
