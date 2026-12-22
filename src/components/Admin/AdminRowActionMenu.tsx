import { useCallback, useEffect, useRef, useState } from "react";

type MenuTone = "neutral" | "danger" | "success" | "primary";

export interface AdminRowActionItem {
  label: string;
  onClick: () => void;
  tone?: MenuTone;
  disabled?: boolean;
}

interface AdminRowActionMenuProps {
  items: AdminRowActionItem[];
  triggerLabel?: string;
}

const MENU_WIDTH = 168;
const ITEM_HEIGHT = 34;
const EDGE_PADDING = 8;

const AdminRowActionMenu = ({
  items,
  triggerLabel = "Mở menu thao tác",
}: AdminRowActionMenuProps) => {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const menuHeight = Math.max(items.length, 1) * ITEM_HEIGHT + 8;

    let left = rect.left - MENU_WIDTH - 8;
    if (left < EDGE_PADDING) {
      left = rect.right + 8;
    }
    if (left + MENU_WIDTH > window.innerWidth - EDGE_PADDING) {
      left = window.innerWidth - MENU_WIDTH - EDGE_PADDING;
    }

    let top = rect.top + rect.height / 2 - menuHeight / 2;
    if (top < EDGE_PADDING) {
      top = EDGE_PADDING;
    }
    if (top + menuHeight > window.innerHeight - EDGE_PADDING) {
      top = window.innerHeight - menuHeight - EDGE_PADDING;
    }

    setPosition({ top, left });
  }, [items.length]);

  useEffect(() => {
    if (!open) return;

    updatePosition();

    const handleOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      const inTrigger = triggerRef.current?.contains(target);
      const inMenu = menuRef.current?.contains(target);
      if (!inTrigger && !inMenu) {
        setOpen(false);
      }
    };

    const handleViewportChange = () => {
      updatePosition();
    };

    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("resize", handleViewportChange);
    window.addEventListener("scroll", handleViewportChange, true);

    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("resize", handleViewportChange);
      window.removeEventListener("scroll", handleViewportChange, true);
    };
  }, [open, updatePosition]);

  const toneClass = (tone: MenuTone) =>
    ({
      primary: "text-blue-700 hover:bg-blue-50",
      neutral: "text-slate-700 hover:bg-slate-50",
      danger: "text-red-700 hover:bg-red-50",
      success: "text-emerald-700 hover:bg-emerald-50",
    }[tone]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        title={triggerLabel}
        aria-label={triggerLabel}
        className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 transition-colors duration-200 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300 focus-visible:ring-offset-2"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
          <circle cx="12" cy="5" r="1.8" />
          <circle cx="12" cy="12" r="1.8" />
          <circle cx="12" cy="19" r="1.8" />
        </svg>
      </button>

      {open && (
        <div
          ref={menuRef}
          className="fixed z-[1000] min-w-[168px] rounded-lg border border-gray-200 bg-white shadow-xl p-1"
          style={{ top: position.top, left: position.left }}
        >
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              disabled={item.disabled}
              onClick={() => {
                if (item.disabled) return;
                setOpen(false);
                item.onClick();
              }}
              className={`w-full cursor-pointer text-left px-3 py-2 text-xs rounded-md transition ${toneClass(
                item.tone || "neutral"
              )} disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </>
  );
};

export default AdminRowActionMenu;
