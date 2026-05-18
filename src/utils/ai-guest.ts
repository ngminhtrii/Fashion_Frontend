const GUEST_ID_KEY = "fashion_ai_guest_id";
const CHAT_SESSION_KEY = "fashion_ai_chat_session_id";

export const getOrCreateGuestId = (): string => {
  const existing = localStorage.getItem(GUEST_ID_KEY);
  if (existing) return existing;
  const id = crypto.randomUUID();
  localStorage.setItem(GUEST_ID_KEY, id);
  return id;
};

export const getStoredGuestId = (): string | null =>
  localStorage.getItem(GUEST_ID_KEY);

export const setStoredGuestId = (guestId: string): void => {
  localStorage.setItem(GUEST_ID_KEY, guestId);
};

export const getStoredChatSessionId = (): string | null =>
  localStorage.getItem(CHAT_SESSION_KEY);

export const setStoredChatSessionId = (sessionId: string): void => {
  localStorage.setItem(CHAT_SESSION_KEY, sessionId);
};

export const clearStoredChatSessionId = (): void => {
  localStorage.removeItem(CHAT_SESSION_KEY);
};
