import React from "react";

const ANNOUNCEMENTS = ["SATSUMMER IS HERE!", "CHECK IT OUT NOW!", "SEE YOUR HEAT POINTS!"];

const REPEAT_COUNT = 10;

const AnnouncementBar: React.FC = () => {
    // Build the marquee content
    const marqueeContent = [];
    for (let i = 0; i < REPEAT_COUNT; i++) {
        // Always prepend ATTENTION : before the first set of announcements
        if (i === 0) {
            marqueeContent.push(
                <span key="attention" className="inline-block font-bold text-red-700 mr-3">
                    ATTENTION :
                </span>,
            );
        }
        ANNOUNCEMENTS.forEach((msg, idx) => {
            marqueeContent.push(
                <span key={`msg-${i}-${idx}`} className="inline-block">
                    <span role="img" aria-label="orange" className="mr-1">
                        🍊
                    </span>
                    {msg}
                </span>,
            );
        });
    }

    return (
        <a
            href="/summer"
            target="_self"
            tabIndex={0}
            aria-label="Go to Satsuma Summer page"
            className="block focus:outline-none"
            style={{ textDecoration: "none" }}
        >
            <div
                className="fixed bottom-0 left-0 w-full text-black py-1 px-2 overflow-hidden flex items-center z-40 md:block hidden announcement-bar-animated-bg hover:brightness-95 cursor-pointer"
                style={{
                    height: 32,
                    background: "linear-gradient(90deg, #FFBE0A, #FF9900, #FFBE0A)",
                    backgroundSize: "200% 100%",
                    // Slimmer padding for borders
                    paddingTop: 4,
                    paddingBottom: 4,
                }}
            >
                <div className="relative w-full h-full flex items-center">
                    <div
                        className="whitespace-nowrap animate-marquee font-semibold text-sm"
                        style={{
                            animation: "marquee 28s linear infinite",
                        }}
                    >
                        {marqueeContent}
                    </div>
                </div>
                {/* Inline marquee keyframes and danger tape border styles */}
                <style>{`
            @keyframes marquee {
              0% { transform: translateX(100%); }
              100% { transform: translateX(-100%); }
            }
            .animate-marquee {
              display: inline-block;
              min-width: 100%;
              will-change: transform;
            }
            .announcement-bar-animated-bg {
              animation: gradient-move 3s linear infinite;
            }
            @keyframes gradient-move {
              0% { background-position: 0% 50%; }
              100% { background-position: 100% 50%; }
            }
            /* .announcement-bar-animated-bg::before,
            .announcement-bar-animated-bg::after {
              content: '';
              position: absolute;
              left: 0;
              width: 100%;
              height: 6px;
              background-image: url("data:image/svg+xml;utf8,<svg width='80' height='6' viewBox='0 0 80 6' xmlns='http://www.w3.org/2000/svg'><rect width='80' height='6' fill='%23000000'/><g><polygon points='0,6 4,0 12,0 8,6' fill='%23000000'/><polygon points='8,6 12,0 20,0 16,6' fill='%23000000'/><polygon points='16,6 20,0 28,0 24,6' fill='%23000000'/><polygon points='24,6 28,0 36,0 32,6' fill='%23000000'/><polygon points='32,6 36,0 44,0 40,6' fill='%23000000'/><polygon points='40,6 44,0 52,0 48,6' fill='%23000000'/><polygon points='48,6 52,0 60,0 56,6' fill='%23000000'/><polygon points='56,6 60,0 68,0 64,6' fill='%23000000'/><polygon points='64,6 68,0 76,0 72,6' fill='%23000000'/><polygon points='72,6 76,0 80,0 80,6' fill='%23000000'/></g></svg>");
              background-repeat: repeat-x;
              background-size: 80px 6px;
              z-index: 2;
            }
            .announcement-bar-animated-bg::before {
              top: 0;
            }
            .announcement-bar-animated-bg::after {
              bottom: 0;
            } */
          `}</style>
            </div>
        </a>
    );
};

export default AnnouncementBar;
