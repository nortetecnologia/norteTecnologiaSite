"use client";

import { useState } from "react";
import Image from "next/image";

interface GalleryImage {
  url: string;
  is_primary: boolean;
  alt?: string | null;
  position?: number;
}

interface ProductGalleryProps {
  images: GalleryImage[];
  name: string;
}

export function ProductGallery({ images, name }: ProductGalleryProps) {
  const [activeIdx, setActiveIdx] = useState(0);

  const hasMultiple = images.length > 1;
  const activeImage = images[activeIdx];

  return (
    <div role="region" aria-label={`Galeria de imagens de ${name}`}>
      {/* Imagem principal */}
      <div className="relative aspect-square overflow-hidden rounded-lg bg-brand-black">
        {activeImage ? (
          <Image
            src={activeImage.url}
            alt={activeImage.alt ?? `${name}${images.length > 1 ? `, imagem ${activeIdx + 1} de ${images.length}` : ""}`}
            fill
            unoptimized
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-contain"
            priority
          />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center"
            role="img"
            aria-label={`Sem imagem para ${name}`}
          >
            <svg
              className="h-24 w-24 text-brand-gray-light"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
        )}
      </div>

      {/* Thumbnails */}
      {hasMultiple && (
        <div className="mt-4 flex flex-wrap gap-3">
          {images.map((img, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActiveIdx(i)}
              aria-label={`Ver imagem ${i + 1}`}
              aria-pressed={activeIdx === i}
              className={`relative h-20 w-20 overflow-hidden rounded-md border-2 bg-brand-black transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow ${
                activeIdx === i
                  ? "border-brand-yellow"
                  : "border-brand-gray-mid hover:border-gray-500"
              }`}
            >
              <Image
                src={img.url}
                alt=""
                aria-hidden={true}
                fill
                unoptimized
                sizes="80px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
