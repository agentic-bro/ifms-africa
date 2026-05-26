import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

// Page-scoped mascot renderer: removes light/neutral backgrounds (incl. checkerboard)
// without affecting the global Layout mascot.
function useBackgroundRemovedImage(src: string): string | null {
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

        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) {
          if (!cancelled) setProcessedSrc(src);
          return;
        }

        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;

        // Checkerboard removal strategy:
        // 1) Identify "background-like" pixels (light + low-saturation)
        // 2) Flood-fill from the image borders to only remove background connected to edges
        //    (keeps internal gray/neutral details like reflective strips on the vest).
        const bgBrightness = 205;
        const bgSaturation = 24;

        const total = w * h;
        const visited = new Uint8Array(total);
        const queue = new Int32Array(total);
        let qh = 0;
        let qt = 0;

        const isBgPixel = (p: number) => {
          const di = p * 4;
          const r = data[di];
          const g = data[di + 1];
          const b = data[di + 2];
          const a = data[di + 3];
          if (a === 0) return true;

          const brightness = (r + g + b) / 3;
          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          const saturation = max - min;
          return brightness >= bgBrightness && saturation <= bgSaturation;
        };

        const pushIfBg = (p: number) => {
          if (visited[p]) return;
          if (!isBgPixel(p)) return;
          visited[p] = 1;
          queue[qt++] = p;
        };

        // Seed flood-fill with border pixels
        for (let x = 0; x < w; x++) {
          pushIfBg(x); // top row
          pushIfBg((h - 1) * w + x); // bottom row
        }
        for (let y = 0; y < h; y++) {
          pushIfBg(y * w); // left col
          pushIfBg(y * w + (w - 1)); // right col
        }

        // BFS flood-fill (4-neighborhood)
        while (qh < qt) {
          const p = queue[qh++];
          const x = p % w;
          const y = (p / w) | 0;

          if (x > 0) pushIfBg(p - 1);
          if (x < w - 1) pushIfBg(p + 1);
          if (y > 0) pushIfBg(p - w);
          if (y < h - 1) pushIfBg(p + w);
        }

        // Apply transparency to the detected background region
        for (let p = 0; p < total; p++) {
          if (!visited[p]) continue;
          data[p * 4 + 3] = 0;
        }

        // Small halo cleanup: fade *very* light neutral pixels adjacent to removed background
        const haloBrightness = 220;
        const haloSaturation = 18;
        const hasBgNeighbor = (p: number) => {
          const x = p % w;
          const y = (p / w) | 0;
          for (let dy = -1; dy <= 1; dy++) {
            const ny = y + dy;
            if (ny < 0 || ny >= h) continue;
            for (let dx = -1; dx <= 1; dx++) {
              const nx = x + dx;
              if (nx < 0 || nx >= w) continue;
              const np = ny * w + nx;
              if (visited[np]) return true;
            }
          }
          return false;
        };

        for (let p = 0; p < total; p++) {
          if (visited[p]) continue;
          if (!hasBgNeighbor(p)) continue;

          const di = p * 4;
          const r = data[di];
          const g = data[di + 1];
          const b = data[di + 2];
          const a = data[di + 3];

          const brightness = (r + g + b) / 3;
          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          const saturation = max - min;

          if (brightness >= haloBrightness && saturation <= haloSaturation) {
            data[di + 3] = Math.round(a * 0.15);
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

interface PageMascotProps {
  imageSrc: string;
  className?: string;
  alt?: string;
}

export function PageMascot({ imageSrc, className, alt = "IFMS Mascot" }: PageMascotProps) {
  const processedSrc = useBackgroundRemovedImage(imageSrc);

  return (
    <div className={cn("fixed bottom-6 right-4 md:right-8 z-40 pointer-events-none animate-bounce-slow", className)}>
      <img
        src={processedSrc ?? imageSrc}
        alt={alt}
        className={cn("w-24 h-24 md:w-32 md:h-32 object-contain drop-shadow-lg")}
      />
    </div>
  );
}
