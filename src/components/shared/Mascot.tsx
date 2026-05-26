import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import mascotImage from "@/assets/ifms-mascot-new.png";

// Runtime background removal - converts white/near-white pixels to transparent
function useTransparentImage(src: string): string | null {
  const [processedSrc, setProcessedSrc] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const processImage = async () => {
      try {
        const img = new Image();
        img.crossOrigin = "anonymous";
        
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () => reject(new Error("Failed to load image"));
          img.src = src;
        });

        const canvas = document.createElement("canvas");
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        canvas.width = w;
        canvas.height = h;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          if (!cancelled) setProcessedSrc(src);
          return;
        }

        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;

        // Remove white/near-white pixels (threshold: brightness > 250, low saturation)
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          
          const brightness = (r + g + b) / 3;
          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          const saturation = max - min;

          // Pure white or near-white with low saturation
          if (brightness > 248 && saturation < 15) {
            data[i + 3] = 0; // Set alpha to 0 (transparent)
          }
          // Slightly less white - fade out
          else if (brightness > 240 && saturation < 20) {
            const fade = (255 - brightness) / 15;
            data[i + 3] = Math.round(data[i + 3] * fade);
          }
        }

        ctx.putImageData(imageData, 0, 0);
        const dataUrl = canvas.toDataURL("image/png");
        
        if (!cancelled) setProcessedSrc(dataUrl);
      } catch {
        if (!cancelled) setProcessedSrc(src);
      }
    };

    processImage();

    return () => {
      cancelled = true;
    };
  }, [src]);

  return processedSrc;
}

interface MascotProps {
  size?: "sm" | "md" | "lg";
  position?: "left" | "right";
  className?: string;
  animate?: boolean;
}

export function Mascot({ 
  size = "md", 
  position = "right",
  className,
  animate = true
}: MascotProps) {
  const processedSrc = useTransparentImage(mascotImage);

  const sizeClasses = {
    sm: "w-10 h-10 md:w-20 md:h-20",
    md: "w-12 h-12 md:w-32 md:h-32",
    lg: "w-16 h-16 md:w-40 md:h-40",
  };

  const positionClasses = {
    left: "left-4 md:left-8",
    right: "right-4 md:right-8",
  };

  return (
    <div 
      className={cn(
        "fixed bottom-6 z-40 pointer-events-none",
        positionClasses[position],
        animate && "animate-bounce-slow",
        className
      )}
    >
      <img 
        src={processedSrc ?? mascotImage} 
        alt="IFMS Mascot" 
        className={cn(
          sizeClasses[size],
          "object-contain drop-shadow-lg"
        )}
      />
    </div>
  );
}

// Inline mascot for use within content sections
interface InlineMascotProps {
  size?: "xs" | "sm" | "md";
  className?: string;
}

export function InlineMascot({ size = "sm", className }: InlineMascotProps) {
  const processedSrc = useTransparentImage(mascotImage);

  const sizeClasses = {
    xs: "w-10 h-10",
    sm: "w-16 h-16",
    md: "w-24 h-24",
  };

  return (
    <img 
      src={processedSrc ?? mascotImage} 
      alt="IFMS Mascot" 
      className={cn(
        sizeClasses[size],
        "object-contain",
        className
      )}
    />
  );
}
