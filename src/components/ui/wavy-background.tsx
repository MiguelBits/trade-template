"use client";
import { cn } from "@/lib/utils";
import React, { useEffect, useRef, useState } from "react";
import { createNoise3D } from "simplex-noise";
 
export const WavyBackground = ({
  children,
  className,
  containerClassName,
  colors,
  waveWidth,
  backgroundFill,
  blur = 10,
  speed = "fast",
  waveOpacity = 0.5,
  ...props
}: {
  children?: any;
  className?: string;
  containerClassName?: string;
  colors?: string[];
  waveWidth?: number;
  backgroundFill?: string;
  blur?: number;
  speed?: "slow" | "fast";
  waveOpacity?: number;
  [key: string]: any;
}) => {
  const noise = createNoise3D();
  let w: number,
    h: number,
    nt: number,
    i: number,
    x: number,
    ctx: any,
    canvas: any;
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const getSpeed = () => {
    switch (speed) {
      case "slow":
        return 0.0002;
      case "fast":
        return 0.0005;
      default:
        return 0.0002;
    }
  };
 
  const init = () => {
    canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    
    ctx = canvas.getContext("2d");
    w = ctx.canvas.width = container.clientWidth;
    h = ctx.canvas.height = container.clientHeight;
    ctx.filter = `blur(${blur}px)`;
    nt = 0;
    
    // Handle resize
    const handleResize = () => {
      if (!canvas || !container) return;
      w = ctx.canvas.width = container.clientWidth;
      h = ctx.canvas.height = container.clientHeight;
      ctx.filter = `blur(${blur}px)`;
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  };
 
  const waveColors = colors ?? [
    "#38bdf8",
    "#818cf8",
    "#c084fc",
    "#e879f9",
    "#22d3ee",
  ];
  
  const drawWave = (n: number) => {
    nt += getSpeed();
    for (i = 0; i < n; i++) {
      ctx.beginPath();
      ctx.lineWidth = waveWidth || 50;
      ctx.strokeStyle = waveColors[i % waveColors.length];
      
      // Start path at the left edge
      const startY = noise(0, 0.3 * i, nt) * 120 + h * 0.75;
      ctx.moveTo(0, startY);
      
      for (x = 0; x < w; x += 5) {
        var y = noise(x / 800, 0.3 * i, nt) * 120;
        ctx.lineTo(x, y + h * 0.75); // Position waves more at the bottom (75% of container height)
      }
      
      ctx.stroke();
      ctx.closePath();
    }
  };
 
  let animationId: number;
  const render = () => {
    if (!ctx) return;
    
    ctx.fillStyle = backgroundFill || "black";
    ctx.globalAlpha = waveOpacity || 0.5;
    ctx.fillRect(0, 0, w, h);
    drawWave(5);
    
    // Use requestAnimationFrame with throttling for better performance
    // Only request a new frame every other frame when not in view
    if (isInView) {
      animationId = requestAnimationFrame(render);
    } else {
      // When not in view, reduce animation frame rate for better performance
      animationId = setTimeout(() => {
        requestAnimationFrame(render);
      }, 100) as unknown as number;
    }
  };
 
  // Track if component is in viewport to optimize rendering
  const [isInView, setIsInView] = useState(false);
  
  useEffect(() => {
    // Set up intersection observer to only animate when in view
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { rootMargin: '100px' }
    );
    
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    
    return () => {
      if (containerRef.current) {
        observer.unobserve(containerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const cleanupFn = init();
    
    // Start rendering with a slight delay to ensure canvas is properly initialized
    const timeoutId = setTimeout(() => {
      render();
    }, 200);
    
    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      if (animationId) {
        if (isInView) {
          cancelAnimationFrame(animationId);
        } else {
          clearTimeout(animationId);
        }
      }
      if (cleanupFn) cleanupFn();
    };
  }, [isInView]);
 
  const [isSafari, setIsSafari] = useState(false);
  useEffect(() => {
    setIsSafari(
      typeof window !== "undefined" &&
        navigator.userAgent.includes("Safari") &&
        !navigator.userAgent.includes("Chrome")
    );
  }, []);
 
  return (
    <div
      ref={containerRef}
      className={cn(
        "relative w-full overflow-hidden",
        containerClassName
      )}
    >
      <canvas
        className="absolute inset-0 w-full h-full"
        ref={canvasRef}
        style={{
          display: "block",
          ...(isSafari ? { filter: `blur(${blur}px)` } : {}),
        }}
      ></canvas>
      <div className={cn("relative z-10 w-full h-full", className)} {...props}>
        {children}
      </div>
    </div>
  );
}; 