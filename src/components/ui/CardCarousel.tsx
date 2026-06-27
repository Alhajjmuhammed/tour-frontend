"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface CardCarouselProps {
  children: React.ReactNode[];
  className?: string;
  autoPlayInterval?: number; // ms, default 3000
  cardsPerView?: number; // default 4
}

export function CardCarousel({ children, className, autoPlayInterval = 3000, cardsPerView = 4 }: CardCarouselProps) {
  const gapPx = 20; // gap-5
  const cardWidthStyle = {
    width: `calc(${100 / cardsPerView}% - ${((cardsPerView - 1) * gapPx) / cardsPerView}px)`,
    minWidth: "200px",
  };
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const total = children.length;

  const scrollTo = useCallback((index: number) => {
    const clamped = Math.max(0, Math.min(total - 1, index));
    setActiveIndex(clamped);
    const track = trackRef.current;
    if (!track) return;
    const card = track.children[clamped] as HTMLElement;
    if (card) {
      track.scrollTo({ left: card.offsetLeft - track.offsetLeft, behavior: "smooth" });
    }
  }, [total]);

  // Auto-play: advance and loop
  useEffect(() => {
    const id = setInterval(() => {
      setActiveIndex((prev) => {
        const next = prev >= total - 1 ? 0 : prev + 1;
        const track = trackRef.current;
        if (track) {
          const card = track.children[next] as HTMLElement;
          if (card) track.scrollTo({ left: card.offsetLeft - track.offsetLeft, behavior: "smooth" });
        }
        return next;
      });
    }, autoPlayInterval);
    return () => clearInterval(id);
  }, [total, autoPlayInterval]);

  const prev = () => scrollTo(activeIndex - 1);
  const next = () => scrollTo(activeIndex + 1);

  return (
    <div className={cn("relative", className)}>
      {/* Track */}
      <div
        ref={trackRef}
        className="flex gap-5 overflow-x-auto pb-2 [&::-webkit-scrollbar]:hidden scroll-smooth"
        onScroll={(e) => {
          const track = e.currentTarget;
          const cardWidth = (track.children[0] as HTMLElement)?.offsetWidth ?? 1;
          const newIndex = Math.round(track.scrollLeft / (cardWidth + 20));
          if (newIndex !== activeIndex) setActiveIndex(Math.min(newIndex, total - 1));
        }}
      >
        {children.map((child, i) => (
          <div key={i} className="shrink-0" style={cardWidthStyle}>
            {child}
          </div>
        ))}
      </div>

      {/* Controls row */}
      <div className="flex items-center justify-between mt-6">
        {/* Dot indicators */}
        <div className="flex items-center gap-2">
          {children.map((_, i) => (
            <button
              key={i}
              onClick={() => scrollTo(i)}
              aria-label={`Go to slide ${i + 1}`}
              className={cn(
                "transition-all duration-300 rounded-full",
                i === activeIndex
                  ? "w-6 h-2.5 bg-[#0A7E8C]"
                  : "w-2.5 h-2.5 bg-gray-200 hover:bg-gray-400"
              )}
            />
          ))}
        </div>

        {/* Arrow buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={prev}
            disabled={activeIndex === 0}
            aria-label="Previous"
            className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-900 hover:text-white hover:border-gray-900 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={next}
            disabled={activeIndex === total - 1}
            aria-label="Next"
            className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-900 hover:text-white hover:border-gray-900 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

