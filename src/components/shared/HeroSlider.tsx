import { useState, useEffect, useCallback, ReactNode } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import Fade from "embla-carousel-fade";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface SlideData {
  image: string;
  alt: string;
}

interface HeroSliderProps {
  slides: SlideData[];
  title: string;
  subtitle?: string;
  description?: string;
  children?: ReactNode;
  autoplayDelay?: number;
  className?: string;
}

export function HeroSlider({
  slides,
  title,
  subtitle,
  description,
  children,
  autoplayDelay = 5000,
  className,
}: HeroSliderProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const autoplayPlugin = Autoplay({
    delay: autoplayDelay,
    stopOnInteraction: false,
    stopOnMouseEnter: true,
  });

  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true, duration: 30 },
    [Fade(), autoplayPlugin]
  );

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  const scrollTo = useCallback(
    (index: number) => {
      if (emblaApi) emblaApi.scrollTo(index);
    },
    [emblaApi]
  );

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi, onSelect]);

  return (
    <section
      className={cn("relative overflow-hidden", className)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Slider Container */}
      <div className="absolute inset-0" ref={emblaRef}>
        <div className="flex h-full">
          {slides.map((slide, index) => (
            <div
              key={index}
              className="relative flex-[0_0_100%] min-w-0 h-full"
            >
              <img
                src={slide.image}
                alt={slide.alt}
                className="absolute inset-0 w-full h-full object-cover"
                loading={index === 0 ? "eager" : "lazy"}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Navy Overlay for Text Readability */}
      <div className="absolute inset-0 bg-primary/75" />
      
      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary/90 via-primary/60 to-transparent" />

      {/* Content */}
      <div className="relative z-10 py-20 md:py-28">
        <div className="container-wide mx-auto px-4 md:px-8">
          <div className="max-w-4xl">
            {subtitle && (
              <p className="text-secondary font-semibold text-sm uppercase tracking-wider mb-4 animate-fade-in">
                {subtitle}
              </p>
            )}
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl text-primary-foreground mb-4 animate-slide-up">
              {title}
            </h1>
            {/* Orange accent divider */}
            <div
              className="h-1 w-20 bg-secondary/80 rounded-full mb-6 animate-fade-in"
              style={{ animationDelay: "0.15s" }}
            />
            {description && (
              <p
                className="text-lg md:text-xl leading-relaxed mb-8 text-primary-foreground/90 font-sans animate-slide-up"
                style={{ animationDelay: "0.2s" }}
              >
                {description}
              </p>
            )}
            {children && (
              <div className="animate-slide-up" style={{ animationDelay: "0.25s" }}>
                {children}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Arrows - Desktop Only */}
      <button
        onClick={scrollPrev}
        className={cn(
          "absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-20",
          "w-10 h-10 md:w-12 md:h-12 rounded-full",
          "bg-primary-foreground/10 hover:bg-primary-foreground/20 backdrop-blur-sm",
          "border border-primary-foreground/20",
          "flex items-center justify-center",
          "transition-all duration-300",
          "hidden md:flex",
          isHovered ? "opacity-100" : "opacity-0"
        )}
        aria-label="Slide précédente"
      >
        <ChevronLeft className="w-5 h-5 md:w-6 md:h-6 text-primary-foreground" />
      </button>

      <button
        onClick={scrollNext}
        className={cn(
          "absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-20",
          "w-10 h-10 md:w-12 md:h-12 rounded-full",
          "bg-primary-foreground/10 hover:bg-primary-foreground/20 backdrop-blur-sm",
          "border border-primary-foreground/20",
          "flex items-center justify-center",
          "transition-all duration-300",
          "hidden md:flex",
          isHovered ? "opacity-100" : "opacity-0"
        )}
        aria-label="Slide suivante"
      >
        <ChevronRight className="w-5 h-5 md:w-6 md:h-6 text-primary-foreground" />
      </button>

      {/* Navigation Dots */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => scrollTo(index)}
            className={cn(
              "w-2.5 h-2.5 rounded-full transition-all duration-300",
              selectedIndex === index
                ? "bg-secondary w-8"
                : "bg-primary-foreground/40 hover:bg-primary-foreground/60"
            )}
            aria-label={`Aller à la slide ${index + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
