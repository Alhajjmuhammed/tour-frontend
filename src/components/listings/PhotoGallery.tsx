"use client";
import { useState } from "react";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";

interface GalleryImage {
  id: string;
  image_url: string | null;
  caption?: string;
  is_primary?: boolean;
}

interface Props {
  images: GalleryImage[];
  name: string;
}

export function PhotoGallery({ images, name }: Props) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const valid = images.filter((img) => img.image_url);
  if (valid.length === 0) return null;

  const open = (i: number) => setLightboxIndex(i);
  const close = () => setLightboxIndex(null);
  const prev = () => setLightboxIndex((i) => (i! > 0 ? i! - 1 : valid.length - 1));
  const next = () => setLightboxIndex((i) => (i! < valid.length - 1 ? i! + 1 : 0));

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") prev();
    if (e.key === "ArrowRight") next();
    if (e.key === "Escape") close();
  };

  // Layout: 1 image = full width, 2 = side by side, 3+ = featured left + grid right
  return (
    <>
      {/* Gallery grid */}
      <div className="rounded-2xl overflow-hidden">
        {valid.length === 1 && (
          <div className="relative h-72 sm:h-96 cursor-pointer group" onClick={() => open(0)}>
            <Image src={valid[0].image_url!} alt={name} fill className="object-cover" unoptimized sizes="100vw" />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
              <ZoomIn size={32} className="text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-lg" />
            </div>
          </div>
        )}

        {valid.length === 2 && (
          <div className="grid grid-cols-2 gap-1 h-72 sm:h-96">
            {valid.map((img, i) => (
              <div key={img.id} className="relative cursor-pointer group overflow-hidden" onClick={() => open(i)}>
                <Image src={img.image_url!} alt={name} fill className="object-cover" unoptimized sizes="50vw" />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                  <ZoomIn size={24} className="text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-lg" />
                </div>
              </div>
            ))}
          </div>
        )}

        {valid.length >= 3 && (
          <div className="grid grid-cols-4 grid-rows-2 gap-1 h-72 sm:h-96">
            {/* Featured (spans 2 rows, 2 cols) */}
            <div className="col-span-2 row-span-2 relative cursor-pointer group overflow-hidden" onClick={() => open(0)}>
              <Image src={valid[0].image_url!} alt={name} fill className="object-cover" unoptimized sizes="50vw" />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                <ZoomIn size={28} className="text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-lg" />
              </div>
            </div>
            {/* Up to 4 thumbnails on the right */}
            {valid.slice(1, 5).map((img, i) => {
              const isLast = i === 3 && valid.length > 5;
              return (
                <div key={img.id} className="relative cursor-pointer group overflow-hidden" onClick={() => open(i + 1)}>
                  <Image src={img.image_url!} alt={name} fill className="object-cover" unoptimized sizes="25vw" />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                    {isLast ? (
                      <span className="text-white font-bold text-lg drop-shadow-lg">+{valid.length - 5} more</span>
                    ) : (
                      <ZoomIn size={20} className="text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-lg" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {valid.length > 1 && (
          <button
            onClick={() => open(0)}
            className="mt-2 text-sm text-[#0A7E8C] font-medium hover:underline flex items-center gap-1"
          >
            <ZoomIn size={14} /> View all {valid.length} photos
          </button>
        )}
      </div>

      {/* Lightbox */}
      {lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
          onClick={close}
          onKeyDown={onKey}
          tabIndex={0}
          // eslint-disable-next-line jsx-a11y/no-autofocus
          autoFocus
        >
          {/* Close */}
          <button
            onClick={close}
            className="absolute top-4 right-4 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 rounded-full p-2 transition-colors z-10"
          >
            <X size={22} />
          </button>

          {/* Counter */}
          <span className="absolute top-4 left-1/2 -translate-x-1/2 text-white/60 text-sm">
            {lightboxIndex + 1} / {valid.length}
          </span>

          {/* Prev */}
          {valid.length > 1 && (
            <button
              onClick={(e) => { e.stopPropagation(); prev(); }}
              className="absolute left-4 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 rounded-full p-3 transition-colors z-10"
            >
              <ChevronLeft size={26} />
            </button>
          )}

          {/* Image */}
          <div className="relative w-full max-w-5xl max-h-[85vh] mx-16" onClick={(e) => e.stopPropagation()}>
            <Image
              src={valid[lightboxIndex].image_url!}
              alt={valid[lightboxIndex].caption || name}
              width={1200}
              height={800}
              className="object-contain w-full max-h-[85vh] rounded-lg"
              unoptimized
            />
            {valid[lightboxIndex].caption && (
              <p className="text-white/50 text-sm text-center mt-3">{valid[lightboxIndex].caption}</p>
            )}
          </div>

          {/* Next */}
          {valid.length > 1 && (
            <button
              onClick={(e) => { e.stopPropagation(); next(); }}
              className="absolute right-4 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 rounded-full p-3 transition-colors z-10"
            >
              <ChevronRight size={26} />
            </button>
          )}

          {/* Thumbnail strip */}
          {valid.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 overflow-x-auto max-w-[90vw] px-2">
              {valid.map((img, i) => (
                <div
                  key={img.id}
                  onClick={(e) => { e.stopPropagation(); setLightboxIndex(i); }}
                  className={`relative w-14 h-10 shrink-0 rounded cursor-pointer overflow-hidden border-2 transition-all ${
                    i === lightboxIndex ? "border-white" : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  <Image src={img.image_url!} alt="" fill className="object-cover" unoptimized sizes="56px" />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
