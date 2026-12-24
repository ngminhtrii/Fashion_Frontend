export interface OrderItem {
  id: string;
  _id?: string;
  variant: {
    id: string;
    color: {
      id: string;
      name: string;
      code: string;
      type?: string;
    };
    product: {
      id: string;
      name: string;
      slug: string;
      images: Array<{
        url: string;
        public_id: string;
        isMain: boolean;
        displayOrder: number;
      }>;
    };
    price: number;
  };
  size: {
    id: string;
    value: string;
    description?: string;
  };
  productName: string;
  quantity: number;
  price: number;
  image: string;
}
