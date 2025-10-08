import { cn } from "@/lib/utils";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useState } from "react";
import { BorderBeam } from "@/components/magicui/border-beam";

interface BentoCardProps {
  title: string;
  content: string;
  image: string;
  buttonText: string;
  buttonLink: string;
  className?: string;
  imageClassName?: string;
  size?: "small" | "medium" | "large";
}

export function BentoCard({
  title,
  content,
  image,
  buttonText,
  buttonLink,
  className,
  imageClassName,
  size = "medium"
}: BentoCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <div className={cn(
      "relative rounded-xl overflow-hidden bg-black border border-zinc-800/50 h-full flex flex-col",
      size === "small" && "p-5",
      size === "medium" && "p-6",
      size === "large" && "p-8",
      className
    )}>
      <div className="absolute inset-0 bg-zinc-900/70 backdrop-filter backdrop-blur-md" />
      
      {/* Image container */}
      <div className={cn(
        "relative rounded-lg overflow-hidden mb-4",
        size === "small" && "h-40",
        size === "medium" && "h-52",
        size === "large" && "h-64",
        imageClassName
      )}>
        <img
          src={image}
          alt={title}
          className={cn(
            "w-full h-full object-cover transition-opacity duration-500 ease-in-out",
            imageLoaded ? "opacity-100" : "opacity-0"
          )}
          onLoad={() => setImageLoaded(true)}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
      </div>
      
      {/* Content */}
      <div className="relative flex flex-col flex-grow z-10">
        <h3 className={cn(
          "font-bold text-white mb-2",
          size === "small" && "text-lg",
          size === "medium" && "text-xl",
          size === "large" && "text-2xl"
        )}>{title}</h3>
        
        <p className={cn(
          "text-zinc-400 mb-4 flex-grow",
          size === "small" && "text-sm",
          size === "medium" && "text-sm",
          size === "large" && "text-base"
        )}>{content}</p>
        
        <Button 
          variant="outline" 
          asChild 
          className="w-fit group mt-auto"
        >
          <Link to={buttonLink} className="flex items-center">
            {buttonText}
            <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </Button>
      </div>
      
      <BorderBeam
        duration={6}
        size={size === "large" ? 250 : size === "medium" ? 200 : 150}
        className="from-transparent via-primary/40 to-transparent"
      />
    </div>
  );
} 