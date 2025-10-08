import { Book, TwitterIcon } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
    return (
        <footer className="absolute bottom-0 left-0 w-full backdrop-blur-lg p-1 bg-zinc-950/70 text-sm">
            <div className="max-w-screen-xl mx-auto flex justify-between items-center">
                <div>© {new Date().getFullYear()} Satsuma. All rights reserved.</div>
                <div className="flex items-center gap-3">
                    <a href="https://x.com/SatsumaDEX" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1">
                        <TwitterIcon size={16} /> @SatsumaDEX
                    </a>
                    <Link to="/docs" className="flex items-center gap-1">
                        <Book size={16} /> Docs
                    </Link>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
