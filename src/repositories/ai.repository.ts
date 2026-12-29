import { axiosInstanceAuth } from "../utils/axiosIntance";
import type {
  AiApiResponse,
  AiChatHistoryPayload,
  AiChatPageContextPayload,
  AiChatReplyPayload,
  AiChatSessionPayload,
  AiRecommendationPayload,
} from "../models/ai.model";

const AI_BASE = "/api/v1/ai";
const AI_TIMEOUT_MS = 60000;

export const aiRepository = {
  async getRecommendations(body?: {
    productId?: string;
    limit?: number;
  }): Promise<AiRecommendationPayload> {
    const res = await axiosInstanceAuth.post<
      AiApiResponse<AiRecommendationPayload>
    >(`${AI_BASE}/recommendations`, body ?? {}, { timeout: AI_TIMEOUT_MS });
    return res.data.data;
  },

  async createChatSession(guestId?: string): Promise<AiChatSessionPayload> {
    const res = await axiosInstanceAuth.post<
      AiApiResponse<AiChatSessionPayload>
    >(
      `${AI_BASE}/chat/sessions`,
      guestId ? { guestId } : {},
      { timeout: AI_TIMEOUT_MS },
    );
    return res.data.data;
  },

  async sendChatMessage(body: {
    sessionId: string;
    message: string;
    guestId?: string;
    pageContext?: AiChatPageContextPayload;
  }): Promise<AiChatReplyPayload> {
    const res = await axiosInstanceAuth.post<AiApiResponse<AiChatReplyPayload>>(
      `${AI_BASE}/chat/messages`,
      body,
      { timeout: AI_TIMEOUT_MS },
    );
    return res.data.data;
  },

  async getChatHistory(
    sessionId: string,
    guestId?: string,
  ): Promise<AiChatHistoryPayload> {
    const res = await axiosInstanceAuth.get<AiApiResponse<AiChatHistoryPayload>>(
      `${AI_BASE}/chat/sessions/${sessionId}/messages`,
      {
        params: guestId ? { guestId } : undefined,
        timeout: AI_TIMEOUT_MS,
      },
    );
    return res.data.data;
  },
};
