import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiMessageCircle,
  FiX,
  FiSend,
  FiTrash2,
  FiExternalLink,
} from "react-icons/fi";
import { useAuth } from "../../hooks/useAuth";
import { aiRepository } from "../../repositories/ai.repository";
import type {
  AiChatMessageItem,
  AiChatProductHint,
} from "../../models/ai.model";
import {
  clearStoredChatSessionId,
  getOrCreateGuestId,
  getStoredChatSessionId,
  setStoredChatSessionId,
  setStoredGuestId,
} from "../../utils/ai-guest";
import { useAiPageContext } from "../../contexts/AiPageContext";

type UiMessage = AiChatMessageItem & {
  products?: AiChatProductHint[];
};

const AiChatWidget: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const { pageContext } = useAiPageContext();
  const [open, setOpen] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [guestId, setGuestId] = useState<string | null>(null);
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [input, setInput] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [bootstrapping, setBootstrapping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    requestAnimationFrame(() => {
      if (listRef.current) {
        listRef.current.scrollTop = listRef.current.scrollHeight;
      }
    });
  };

  const ensureSession = useCallback(async (): Promise<{
    sessionId: string;
    guestId?: string;
  }> => {
    const stored = getStoredChatSessionId();
    const gid = isAuthenticated ? undefined : getOrCreateGuestId();
    if (!isAuthenticated && gid) {
      setGuestId(gid);
    }

    if (stored) {
      setSessionId(stored);
      try {
        const history = await aiRepository.getChatHistory(
          stored,
          isAuthenticated ? undefined : gid,
        );
        setMessages(history.messages ?? []);
        return { sessionId: stored, guestId: gid };
      } catch {
        clearStoredChatSessionId();
      }
    }

    const created = await aiRepository.createChatSession(gid);
    setStoredChatSessionId(created.sessionId);
    if (created.guestId) {
      setStoredGuestId(created.guestId);
      setGuestId(created.guestId);
    }
    setSessionId(created.sessionId);
    setMessages([]);
    return { sessionId: created.sessionId, guestId: created.guestId ?? gid };
  }, [isAuthenticated]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    (async () => {
      try {
        setBootstrapping(true);
        setError(null);
        await ensureSession();
        if (!cancelled) scrollToBottom();
      } catch {
        if (!cancelled) {
          setError("Không thể khởi tạo phiên chat. Vui lòng thử lại.");
        }
      } finally {
        if (!cancelled) setBootstrapping(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, ensureSession]);

  useEffect(() => {
    if (open) {
      scrollToBottom();
      inputRef.current?.focus();
    }
  }, [open, messages]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setInput("");
    setError(null);
    setLoading(true);

    const optimistic: UiMessage = {
      id: `local-${Date.now()}`,
      role: "user",
      content: trimmed,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimistic]);

    try {
      const session = sessionId
        ? { sessionId, guestId: guestId ?? undefined }
        : await ensureSession();

      const reply = await aiRepository.sendChatMessage({
        sessionId: session.sessionId,
        message: trimmed,
        guestId: isAuthenticated ? undefined : session.guestId,
        pageContext: pageContext ?? undefined,
      });

      setSessionId(reply.sessionId);
      setStoredChatSessionId(reply.sessionId);
      if (reply.suggestions?.length) {
        setSuggestions(reply.suggestions);
      }

      const assistant: UiMessage = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: reply.reply,
        createdAt: new Date().toISOString(),
        products: reply.products,
      };
      setMessages((prev) => [...prev, assistant]);
    } catch (err: unknown) {
      const msg =
        typeof err === "object" &&
        err &&
        "response" in err &&
        (err as { response?: { data?: { message?: string } } }).response?.data
          ?.message;
      setError(
        typeof msg === "string" ? msg : "Không gửi được tin nhắn. Thử lại sau.",
      );
    } finally {
      setLoading(false);
    }
  };

  const startNewSession = async () => {
    clearStoredChatSessionId();
    setSessionId(null);
    setMessages([]);
    setSuggestions([]);
    setError(null);
    try {
      setBootstrapping(true);
      await ensureSession();
    } catch {
      setError("Không thể tạo phiên mới.");
    } finally {
      setBootstrapping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(input);
    }
  };

  return (
    <>
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-[60] flex h-14 w-14 items-center justify-center rounded-full bg-stone-900 text-white shadow-[0_12px_40px_rgba(0,0,0,0.28)] transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
          aria-label="Mở trợ lý AI"
        >
          <FiMessageCircle className="h-6 w-6" />
        </button>
      ) : null}

      {open ? (
        <ChatPanel
          bootstrapping={bootstrapping}
          loading={loading}
          error={error}
          messages={messages}
          suggestions={suggestions}
          input={input}
          isAuthenticated={isAuthenticated}
          listRef={listRef}
          inputRef={inputRef}
          onClose={() => setOpen(false)}
          onNewSession={() => void startNewSession()}
          onInputChange={setInput}
          onKeyDown={handleKeyDown}
          onSend={() => void sendMessage(input)}
          onSuggestion={(s) => void sendMessage(s)}
        />
      ) : null}
    </>
  );
};

function ChatPanel({
  bootstrapping,
  loading,
  error,
  messages,
  suggestions,
  input,
  isAuthenticated,
  listRef,
  inputRef,
  onClose,
  onNewSession,
  onInputChange,
  onKeyDown,
  onSend,
  onSuggestion,
}: {
  bootstrapping: boolean;
  loading: boolean;
  error: string | null;
  messages: UiMessage[];
  suggestions: string[];
  input: string;
  isAuthenticated: boolean;
  listRef: React.RefObject<HTMLDivElement | null>;
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
  onClose: () => void;
  onNewSession: () => void;
  onInputChange: (v: string) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  onSend: () => void;
  onSuggestion: (text: string) => void;
}) {
  return (
    <div
      className="fixed bottom-6 right-6 z-[60] flex h-[min(85vh,560px)] w-[min(100vw-1.5rem,400px)] flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-[0_24px_80px_rgba(0,0,0,0.18)]"
      role="dialog"
      aria-label="Trợ lý mua sắm AI"
    >
      <div className="flex items-center justify-between gap-2 border-b border-stone-200 bg-stone-900 px-4 py-3 text-white">
        <div>
          <p className="text-sm font-semibold">Trợ lý Fashion AI</p>
          <p className="text-[11px] text-stone-300">
            Hỏi sản phẩm, đơn hàng, chính sách shop
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onNewSession}
            className="rounded-lg p-2 text-stone-300 hover:bg-white/10 hover:text-white"
            title="Phiên chat mới"
            aria-label="Phiên chat mới"
          >
            <FiTrash2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-stone-300 hover:bg-white/10 hover:text-white"
            aria-label="Đóng chat"
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div
        ref={listRef as React.RefObject<HTMLDivElement>}
        className="flex-1 min-h-[320px] max-h-[min(52vh,420px)] overflow-y-auto px-3 py-4 space-y-3 bg-muted/40"
      >
        {bootstrapping && messages.length === 0 ? (
          <p className="text-center text-sm text-stone-500 py-8">
            Đang kết nối trợ lý...
          </p>
        ) : messages.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card px-4 py-6 text-center">
            <p className="text-sm text-stone-700 font-medium">
              Xin chào! Mình có thể giúp gì?
            </p>
            <p className="text-xs text-stone-500 mt-2 leading-relaxed">
              {isAuthenticated
                ? "Tìm sản phẩm, tra đơn hàng, hoặc hỏi về giao hàng & đổi trả."
                : "Tìm sản phẩm và chính sách shop. Đăng nhập để tra cứu đơn hàng."}
            </p>
          </div>
        ) : (
          messages.map((msg) => <ChatBubble key={msg.id} message={msg} />)
        )}
        {loading ? (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-bl-md bg-card border border-border px-4 py-2.5 text-sm text-muted-foreground">
              Đang trả lời...
            </div>
          </div>
        ) : null}
        {error ? (
          <p className="text-xs text-red-600 text-center">{error}</p>
        ) : null}
      </div>

      {suggestions.length > 0 ? (
        <div className="flex flex-wrap gap-1.5 px-3 py-2 border-t border-border bg-card">
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onSuggestion(s)}
              disabled={loading}
              className="rounded-full border border-stone-200 bg-stone-50 px-2.5 py-1 text-[11px] text-stone-700 hover:border-amber-400 hover:bg-amber-50 disabled:opacity-50"
            >
              {s}
            </button>
          ))}
        </div>
      ) : null}

      <div className="border-t border-border bg-card p-3">
        <div className="flex gap-2 items-end">
          <textarea
            ref={inputRef as React.RefObject<HTMLTextAreaElement>}
            value={input}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={onKeyDown}
            rows={2}
            placeholder="Nhập câu hỏi..."
            disabled={loading || bootstrapping}
            className="flex-1 resize-none rounded-xl border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/40 disabled:bg-muted"
          />
          <button
            type="button"
            onClick={onSend}
            disabled={loading || bootstrapping || !input.trim()}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-stone-900 text-white disabled:opacity-40 hover:bg-stone-800"
            aria-label="Gửi"
          >
            <FiSend className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

function ChatBubble({ message }: { message: UiMessage }) {
  const isUser = message.role === "user";
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
          isUser
            ? "rounded-br-md bg-stone-900 text-white"
            : "rounded-bl-md bg-card border border-border text-foreground"
        }`}
      >
        <p className="whitespace-pre-wrap">{message.content}</p>
        {message.products && message.products.length > 0 ? (
          <ul className="mt-2 space-y-1.5 border-t border-stone-100 pt-2">
            {message.products.map((p) => (
              <li key={p.id}>
                <Link
                  to={`/product/${p.slug || p.id}`}
                  className="inline-flex items-center gap-1 text-xs font-medium text-amber-800 hover:text-amber-950"
                >
                  {p.name}
                  <FiExternalLink className="h-3 w-3" />
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}

export default AiChatWidget;
