import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import classNames from "classnames";
import { ArrowRight } from "lucide-react";
import styles from "./Bento.module.scss";

type BentoProps = {
    title: string;
    content: string;
    image: string;
    titleButton: string;
    link?: string;
    className?: string;
    variant?: "default" | "square" | "horizontal" | "bottomRow";
    darkMode?: boolean;
    imageFilter?: string;
};

const Bento = ({
    title,
    content,
    image,
    titleButton,
    link = "#",
    className,
    variant = "default",
    darkMode = true,
    imageFilter = "brightness(0.9) contrast(1.1) saturate(0.9)",
}: BentoProps) => {
    const [loaded, setLoaded] = useState<boolean>(false);
    const [isVisible, setIsVisible] = useState<boolean>(false);
    const bentoRef = useRef<HTMLDivElement>(null);

    // Use IntersectionObserver to detect when Bento is visible
    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    observer.unobserve(entry.target);
                }
            },
            {
                rootMargin: "200px",
                threshold: 0.1,
            },
        );

        if (bentoRef.current) {
            observer.observe(bentoRef.current);
        }

        return () => {
            if (bentoRef.current) {
                observer.unobserve(bentoRef.current);
            }
        };
    }, []);

    return (
        <div
            ref={bentoRef}
            className={classNames(
                styles.bento,
                variant === "square" && styles.bentoSquare,
                variant === "horizontal" && styles.bentoHorizontal,
                variant === "bottomRow" && styles.bentoBottomRow,
                darkMode && styles.darkMode,
                className,
            )}
        >
            <div className={styles.overlay}>
                <div className={styles.preview}>
                    {isVisible && (
                        <img
                            className={`inline-block align-top ${loaded ? "opacity-100" : "opacity-0"}`}
                            style={{
                                filter: darkMode ? imageFilter : "none",
                                maxWidth: "100%",
                                height: "auto",
                                transition: "opacity 0.2s", // Quick fade-in only
                            }}
                            onLoad={() => setLoaded(true)}
                            src={image}
                            alt={title}
                            loading="eager" // Change to eager for first visible cards
                            decoding="async"
                            {...{ fetchpriority: "high" }} // Use HTML attribute spread for DOM compatibility
                        />
                    )}
                </div>
            </div>
            <div className={styles.inner}>
                <div className={styles.details}>
                    <div className={styles.title}>{title}</div>
                    <div className={styles.content}>{content}</div>
                    <Link to={link} className={styles.button}>
                        <ArrowRight className={styles.arrowIcon} size={24} />
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Bento;
