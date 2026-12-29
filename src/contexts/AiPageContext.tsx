import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

export type AiChatPageContext = {
  productId: string;
  productName?: string;
  selectedSizeId?: string;
  selectedSizeLabel?: string;
};

type AiPageContextValue = {
  pageContext: AiChatPageContext | null;
  setChatPageContext: (ctx: AiChatPageContext | null) => void;
};

const AiPageContext = createContext<AiPageContextValue | null>(null);

export const AiPageContextProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [pageContext, setPageContext] = useState<AiChatPageContext | null>(
    null,
  );

  const setChatPageContext = useCallback((ctx: AiChatPageContext | null) => {
    setPageContext(ctx);
  }, []);

  const value = useMemo(
    () => ({ pageContext, setChatPageContext }),
    [pageContext, setChatPageContext],
  );

  return (
    <AiPageContext.Provider value={value}>{children}</AiPageContext.Provider>
  );
};

export const useAiPageContext = (): AiPageContextValue => {
  const ctx = useContext(AiPageContext);
  if (!ctx) {
    throw new Error("useAiPageContext must be used within AiPageContextProvider");
  }
  return ctx;
};