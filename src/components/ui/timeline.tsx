"use client";
import {
  useMotionValueEvent,
  useScroll,
  useTransform,
  motion,
} from "motion/react";
import React, { useEffect, useRef, useState } from "react";
 
interface TimelineEntry {
  title: string;
  content: React.ReactNode;
}
 
export const Timeline = ({ data }: { data: TimelineEntry[] }) => {
  const ref = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);
 
  // Update height calculation when component mounts and on window resize
  useEffect(() => {
    const updateHeight = () => {
      if (ref.current) {
        const rect = ref.current.getBoundingClientRect();
        setHeight(rect.height);
      }
    };

    // Initial calculation
    updateHeight();
    
    // Add resize listener
    window.addEventListener('resize', updateHeight);
    
    // Cleanup
    return () => window.removeEventListener('resize', updateHeight);
  }, []);
 
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 90%", "end center"], // Modified offset for better visibility
  });
  
  // Add scroll progress event listener for debugging
  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    // Optional: Console log for debugging
    // console.log("Scroll progress:", latest);
  });
 
  const heightTransform = useTransform(scrollYProgress, [0, 0.9], [0, height]); // Adjusted input range
  const opacityTransform = useTransform(scrollYProgress, [0, 0.2], [0, 1]);
 
  return (
    <div
      className="w-full bg-transparent dark:bg-transparent font-sans px-2 md:px-10 min-h-[60vh] relative z-10 overflow-visible"
      ref={containerRef}
    >
      <div ref={ref} className="relative max-w-7xl mx-auto pb-12 md:pb-20">
        {data.map((item, index) => (
          <div
            key={index}
            data-step={index + 1}
            className="flex justify-start pt-8 sm:pt-10 md:pt-16 lg:pt-32 md:gap-6 lg:gap-10 relative will-change-scroll"
          >
            <div className="flex flex-col md:flex-row z-30 items-center md:items-start self-start max-w-xs lg:max-w-sm md:w-full sticky top-16 md:top-28 lg:top-40 will-change-position">
              <div className="h-9 w-9 md:h-12 md:w-12 bg-black dark:bg-black rounded-full flex items-center justify-center relative z-30">
                <motion.div 
                  initial={{ scale: 0.8, opacity: 0.5 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  transition={{ delay: index * 0.2, duration: 0.5 }}
                  viewport={{ once: true }}
                  className="h-7 w-7 md:h-10 md:w-10 rounded-full bg-primary/20 dark:bg-primary/20 border border-primary dark:border-primary flex items-center justify-center">
                  <span className="text-primary font-bold text-sm md:text-lg">{index + 1}</span>
                </motion.div>
              </div>
              <h3 className="hidden md:block text-lg md:text-xl lg:text-3xl font-bold text-white dark:text-white text-left md:pl-12 lg:pl-16 md:mt-2">
                {item.title}
              </h3>
            </div>
 
            <div className="relative pl-5 sm:pl-8 md:pl-12 lg:pl-16 pr-2 md:pr-4 w-full z-20">
              <h3 className="md:hidden block text-lg sm:text-xl mb-3 md:mb-6 text-left font-bold text-white dark:text-white pt-1">
                {item.title}
              </h3>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.6 }}
                viewport={{ once: true, margin: "-100px" }}
                className="relative z-20"
              >
                {item.content}
              </motion.div>
            </div>
          </div>
        ))}
        {/* Main timeline line */}
        <div
          style={{
            height: height + "px",
          }}
          className="absolute left-[18px] sm:left-[18px] md:left-[22px] lg:left-[22px] top-0 overflow-hidden w-[2px] z-0 bg-[linear-gradient(to_bottom,var(--tw-gradient-stops))] from-transparent from-[0%] via-primary/30 dark:via-primary/30 to-transparent to-[99%]  [mask-image:linear-gradient(to_bottom,transparent_0%,black_10%,black_90%,transparent_100%)] "
        >
          <motion.div
            style={{
              height: heightTransform,
              opacity: opacityTransform,
            }}
            className="absolute inset-x-0 top-0 w-[2px] bg-gradient-to-t from-primary via-primary to-transparent from-[0%] via-[10%] rounded-full"
          />
        </div>
      </div>
    </div>
  );
}; 