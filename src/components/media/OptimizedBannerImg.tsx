import React, { useState } from "react";
import { optimizeBannerSrc, BANNER_IMAGE_FALLBACK } from "../../utils/cdn-image";

type Props = {
  src: string | undefined | null;
  alt: string;
  className?: string;
  loading?: "lazy" | "eager";
  fetchPriority?: "high" | "low" | "auto";
};

const OptimizedBannerImg: React.FC<Props> = ({
  src,
  alt,
  className,
  loading = "lazy",
  fetchPriority = "auto",
}) => {
  const [failed, setFailed] = useState(false);
  const resolved = failed ? BANNER_IMAGE_FALLBACK : optimizeBannerSrc(src || "");

  return (
    <img
      src={resolved}
      alt={alt}
      className={className}
      loading={loading}
      decoding="async"
      fetchPriority={fetchPriority}
      sizes="(max-width: 768px) 100vw, 66vw"
      onError={() => setFailed(true)}
    />
  );
};

export default OptimizedBannerImg;
