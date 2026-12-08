export type ProductQuestionStatus = "pending" | "answered" | "hidden";

export interface ProductQuestionPublic {
  id: string;
  content: string;
  answer: string;
  askedByName: string;
  createdAt: string;
  answeredAt: string;
}

export interface ProductQuestionAdmin {
  id: string;
  productId: string;
  productName: string;
  productSlug: string;
  content: string;
  status: ProductQuestionStatus;
  answer: string | null;
  askedByName: string;
  answeredByName: string | null;
  createdAt: string;
  answeredAt: string | null;
}
