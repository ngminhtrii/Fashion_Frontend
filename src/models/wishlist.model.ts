export interface WishlistProduct {
  id: string;
  product: {
    id: string;
    slug?: string;
    rating?: number;
    numReviews?: number;
    name: string;
    images: { url: string }[];
    price?: number | string;
    /** GET wishlist include: dùng khi không có `variant` */
    variants?: Array<{
      id: string;
      price?: number | string;
      percentDiscount?: number;
    }>;
  };
  variant?: {
    id: string;
    price: number | string;
    priceFinal?: number | string;
    percentDiscount: number;
  };
  addedAt: string;
}
