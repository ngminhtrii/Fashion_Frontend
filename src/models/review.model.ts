export interface ReviewAvatar {
  url: string;
  publicId: string;
}

export interface ReviewUserRef {
  id: string;
  name: string;
  avatar?: ReviewAvatar;
}

export interface ReviewProductRef {
  id: string;
  name: string;
  slug: string;
  images?: Array<{
    url: string;
    publicId: string;
    isMain?: boolean;
  }>;
}

export interface ReviewImage {
  id: string;
  url: string;
  publicId: string;
}

export interface Review {
  id: string;
  user: ReviewUserRef;
  product: ReviewProductRef;
  orderItem: string;
  rating: number;
  content: string;
  images?: ReviewImage[];
  numberOfLikes: number;
  isActive: boolean;
  deletedAt: string | null;
  deletedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewableVariantColor {
  id: string;
  name: string;
  code: string;
}

export interface ReviewableVariant {
  id: string;
  color: ReviewableVariantColor;
  price: number;
}

export interface ReviewableSize {
  id: string;
  value: number;
  description?: string;
}

export interface ReviewableProductLine {
  id: string;
  name: string;
  slug: string;
  images?: Array<{
    url: string;
    publicId: string;
    isMain?: boolean;
  }>;
}

export interface ReviewableProduct {
  orderItemId: string;
  orderId: string;
  orderCode: string;
  product: ReviewableProductLine;
  variant: ReviewableVariant;
  size: ReviewableSize;
  price: number;
  quantity: number;
  image?: string;
  deliveredAt: string;
}
