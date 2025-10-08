"use client";

import React from 'react';
import { useInView } from 'react-intersection-observer';
import { AnimatedBorder } from '@/components/ui/animated-border';
import { cn } from '@/lib/utils';

// Define props based on AnimatedBorderProps, adding IntersectionObserver options if needed
interface ConditionalAnimatedBorderProps {
  children: React.ReactNode;
  className?: string;
  borderSize?: number;
  duration?: number;
  reverse?: boolean;
  colorIntensity?: "light" | "medium" | "strong";
  borderRadius?: string;
  // Options for react-intersection-observer
  triggerOnce?: boolean;
  threshold?: number;
  rootMargin?: string;
  // A class for the placeholder div before animation starts
  placeholderClassName?: string; 
}

export const ConditionalAnimatedBorder = ({
  children,
  className,
  borderSize,
  duration,
  reverse,
  colorIntensity,
  borderRadius = "32px", // Default from AnimatedBorder
  triggerOnce = true, // Default to trigger only once
  threshold = 0.1, // Default threshold
  rootMargin = "0px",
  placeholderClassName,
  ...rest
}: ConditionalAnimatedBorderProps) => {
  const { ref, inView } = useInView({
    triggerOnce,
    threshold,
    rootMargin,
  });

  // Class for the outermost div (observer target)
  // Apply placeholderClassName here only when not in view
  const wrapperClassName = cn(
    !inView && placeholderClassName
  );

  // Class for the content div (mirrors AnimatedBorder's outer div)
  const contentClassName = cn("relative overflow-hidden", className);

  // Remove borderRadius from props passed to DOM element
  const safeRest = { ...rest };
  if ('borderRadius' in safeRest) delete safeRest.borderRadius;

  return (
    // Outermost div for the observer ref and optional placeholder styling
    <div ref={ref} className={wrapperClassName} {...safeRest}>
      {inView ? (
        // When in view, render the actual AnimatedBorder
        <AnimatedBorder
          className={className} // Pass className
          borderSize={borderSize}
          duration={duration}
          reverse={reverse}
          colorIntensity={colorIntensity}
          borderRadius={borderRadius} // Pass borderRadius
        >
          {children}
        </AnimatedBorder>
      ) : (
        // Placeholder: Render a div that mimics AnimatedBorder structure
        <div 
          className={contentClassName} // Apply the same core classes (padding, bg, etc.)
          style={{ borderRadius }}   // Apply the border radius
        >
          {children} 
          {/* No BorderBeam rendered here */}
        </div>
      )}
    </div>
  );
};

export default ConditionalAnimatedBorder; 