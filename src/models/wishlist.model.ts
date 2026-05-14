export interface WishlistProduct {
  id: string;
  product: {
    id: string;
    slug?: string;
    rating?: number;
    numReviews?: number;
    name: string;
    images: { url: string }[];
    price?: number;
  };
  variant?: {
    id: string;
    price: number;
    priceFinal: number;
    percentDiscount: number;
  };
  addedAt: string;
}
