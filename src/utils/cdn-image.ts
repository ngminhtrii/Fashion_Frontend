const FALLBACK =
  "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=80";

/** Prefer auto format/quality when URL is on Cloudinary (CDN). */
export function optimizeBannerSrc(url: string | undefined | null): string {
  if (!url?.trim()) return FALLBACK;
  try {
    const u = new URL(url);
    if (u.hostname.includes("res.cloudinary.com") && u.pathname.includes("/upload/")) {
      const parts = u.pathname.split("/upload/");
      if (parts.length === 2) {
        const rest = parts[1];
        if (!rest.startsWith("f_auto") && !rest.includes("q_")) {
          u.pathname = `${parts[0]}/upload/f_auto,q_90,w_1920,c_limit/${rest}`;
          return u.toString();
        }
      }
    }
  } catch {
    /* ignore */
  }
  return url;
}

export const BANNER_IMAGE_FALLBACK = FALLBACK;
