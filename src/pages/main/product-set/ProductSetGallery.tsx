import React, { useMemo, useState } from "react";
import type { ProductSetImage } from "../../../models/product-set.model";

type Props = {
  images: ProductSetImage[];
  fallbackCoverUrl?: string | null;
  alt: string;
};

/**
 * Gallery khách: ảnh upload (visible) trước, rồi ảnh variant.
 */
const ProductSetGallery: React.FC<Props> = ({
  images,
  fallbackCoverUrl,
  alt,
}) => {
  const gallery = useMemo(() => {
    const visible = images.filter((img) => img.isVisible && img.url);
    if (visible.length) return visible;
    if (fallbackCoverUrl) {
      return [
        {
          id: "fallback",
          sourceType: "upload" as const,
          url: fallbackCoverUrl,
          publicId: null,
          productId: null,
          productImageId: null,
          variantImageId: null,
          isVisible: true,
          displayOrder: 0,
        },
      ];
    }
    return [];
  }, [images, fallbackCoverUrl]);

  const [activeIndex, setActiveIndex] = useState(0);
  const active = gallery[Math.min(activeIndex, Math.max(gallery.length - 1, 0))];

  if (!gallery.length) {
    return (
      <div className="flex aspect-square items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
        Không có ảnh
      </div>
    );
  }

  return (
    <div>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
        <img
          src={active.url}
          alt={alt}
          className="aspect-square w-full object-contain"
        />
      </div>
      {gallery.length > 1 ? (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {gallery.map((img, index) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg border bg-slate-50 ${
                index === activeIndex
                  ? "border-slate-900"
                  : "border-slate-200 opacity-80"
              }`}
            >
              <img
                src={img.url}
                alt=""
                className="h-full w-full object-contain"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
};

export default ProductSetGallery;
