import type { Product } from "./product.model";

export type AiRecommendationSource = "ai" | "fallback";

export interface AiRecommendationPayload {
  products: Product[];
  reason: string;
  source: AiRecommendationSource;
}

export interface AiChatSessionPayload {
  sessionId: string;
  guestId?: string;
}

export interface AiChatProductHint {
  id: string;
  name: string;
  slug: string;
}

export interface AiChatPageContextPayload {
  productId: string;
  productName?: string;
  selectedSizeId?: string;
  selectedSizeLabel?: string;
}

export interface AiChatReplyPayload {
  sessionId: string;
  reply: string;
  suggestions?: string[];
  products?: AiChatProductHint[];
}

export interface AiChatMessageItem {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

export interface AiChatHistoryPayload {
  sessionId: string;
  messages: AiChatMessageItem[];
}

export interface AiApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
