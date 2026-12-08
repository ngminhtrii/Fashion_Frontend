import type { Review, ReviewableProduct } from "../models/review.model";

type RawRecord = Record<string, unknown>;

function toNum(value: unknown): number {
  if (typeof value === "number" && !Number.isNaN(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const n = Number(value);
    return Number.isNaN(n) ? 0 : n;
  }
  return 0;
}

function mapProductImages(images: unknown) {
  if (!Array.isArray(images)) return [];
  return images
    .filter((img): img is RawRecord => typeof img === "object" && img !== null)
    .map((img) => ({
      url: String(img.url ?? ""),
      publicId: String(img.publicId ?? img.public_id ?? ""),
      isMain: Boolean(img.isMain ?? img.is_main),
    }))
    .filter((img) => img.url);
}

const REVIEW_WINDOW_DAYS = 30;

function parseValidDate(value: unknown): Date | null {
  if (value == null || value === "") return null;
  const date = new Date(String(value));
  return Number.isNaN(date.getTime()) ? null : date;
}

function computeReviewWindow(deliveredAt: unknown) {
  const delivered = parseValidDate(deliveredAt) ?? new Date();
  const expires = new Date(delivered);
  expires.setDate(expires.getDate() + REVIEW_WINDOW_DAYS);
  const daysLeft = Math.max(
    0,
    Math.ceil((expires.getTime() - Date.now()) / (1000 * 60 * 60 * 24)),
  );
  return {
    deliveredAt: delivered.toISOString(),
    reviewExpiresAt: expires.toISOString(),
    daysLeftToReview: daysLeft,
  };
}

/** Map Prisma order item (reviewable) → frontend `ReviewableProduct`. */
export function normalizeReviewableProduct(raw: unknown): ReviewableProduct | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as RawRecord;

  const order = (r.order ?? {}) as RawRecord;
  const variant = (r.variant ?? {}) as RawRecord;
  const color = (variant.color ?? {}) as RawRecord;
  const product = (variant.product ?? r.product ?? {}) as RawRecord;
  const size = (r.size ?? {}) as RawRecord;

  const orderItemId = String(r.orderItemId ?? r.id ?? "");
  if (!orderItemId) return null;

  const deliveredAt = order.deliveredAt ?? r.deliveredAt;
  const window = computeReviewWindow(deliveredAt);
  const productImages = mapProductImages(product.images);
  const fallbackImage = String(r.image ?? "");

  return {
    orderItemId,
    orderId: String(r.orderId ?? order.id ?? ""),
    orderCode: String(r.orderCode ?? order.code ?? ""),
    product: {
      id: String(product.id ?? ""),
      name: String(product.name ?? r.productName ?? ""),
      slug: String(product.slug ?? ""),
      images: productImages.length > 0 ? productImages : undefined,
    },
    variant: {
      id: String(variant.id ?? ""),
      color: {
        id: String(color.id ?? ""),
        name: String(color.name ?? "N/A"),
        code: String(color.code ?? ""),
      },
      price: toNum(variant.price ?? r.price),
    },
    size: {
      id: String(size.id ?? ""),
      value: toNum(size.value),
      description:
        size.description != null ? String(size.description) : undefined,
    },
    price: toNum(r.price),
    quantity: toNum(r.quantity),
    image: fallbackImage,
    deliveredAt: deliveredAt
      ? parseValidDate(deliveredAt)?.toISOString() ?? window.deliveredAt
      : window.deliveredAt,
    reviewExpiresAt: window.reviewExpiresAt,
    daysLeftToReview:
      r.daysLeftToReview != null
        ? toNum(r.daysLeftToReview)
        : window.daysLeftToReview,
  };
}

export function normalizeReviewableProducts(raw: unknown): ReviewableProduct[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => normalizeReviewableProduct(item))
    .filter((item): item is ReviewableProduct => item !== null);
}

/** Map Prisma review → frontend `Review`. */
export function normalizeReview(raw: unknown): Review | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as RawRecord;

  const id = String(r.id ?? r._id ?? "");
  if (!id) return null;

  const productRaw = (r.product ?? {}) as RawRecord;
  const orderItemRaw = r.orderItem;
  const userRaw = (r.user ?? {}) as RawRecord;

  let images = mapProductImages(productRaw.images);
  if (images.length === 0 && orderItemRaw && typeof orderItemRaw === "object") {
    const oi = orderItemRaw as RawRecord;
    const img = String(oi.image ?? "");
    if (img) {
      images = [{ url: img, publicId: "", isMain: true }];
    }
  }

  const avatarUrl = String(
    userRaw.avatarUrl ??
      userRaw.avatar_url ??
      r.userAvatarUrl ??
      r.user_avatar_url ??
      "",
  );
  const avatar =
    userRaw.avatar && typeof userRaw.avatar === "object"
      ? {
          url: String((userRaw.avatar as RawRecord).url ?? ""),
          publicId: String(
            (userRaw.avatar as RawRecord).publicId ??
              (userRaw.avatar as RawRecord).public_id ??
              "",
          ),
        }
      : avatarUrl
        ? { url: avatarUrl, publicId: "" }
        : undefined;

  const createdAtRaw = r.createdAt ?? r.created_at;
  const updatedAtRaw = r.updatedAt ?? r.updated_at;

  return {
    id,
    user: {
      id: String(userRaw.id ?? r.userId ?? r.user_id ?? ""),
      name: String(userRaw.name ?? r.userName ?? r.user_name ?? "Khách hàng"),
      avatar,
    },
    product: {
      id: String(productRaw.id ?? r.productId ?? ""),
      name: String(productRaw.name ?? ""),
      slug: String(productRaw.slug ?? ""),
      images: images.length > 0 ? images : undefined,
    },
    orderItem:
      typeof orderItemRaw === "string"
        ? orderItemRaw
        : String(
            (orderItemRaw as RawRecord | undefined)?.id ?? r.orderItemId ?? "",
          ),
    rating: toNum(r.rating),
    content: String(r.content ?? ""),
    numberOfLikes: toNum(r.numberOfLikes ?? r.number_of_likes),
    isActive: r.isActive !== false && r.is_active !== false,
    deletedAt: r.deletedAt != null ? String(r.deletedAt) : null,
    deletedBy: r.deletedById != null ? String(r.deletedById) : null,
    createdAt: createdAtRaw != null ? String(createdAtRaw) : "",
    updatedAt: updatedAtRaw != null ? String(updatedAtRaw) : "",
  };
}

export function normalizeReviews(raw: unknown): Review[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => normalizeReview(item))
    .filter((item): item is Review => item !== null);
}
