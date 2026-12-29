import { useEffect, useId, useRef, useState } from "react";
import {
  HiOutlineComputerDesktop,
  HiOutlineMoon,
  HiOutlineSun,
} from "react-icons/hi2";
import { useTheme, type ThemeMode } from "../../hooks/useTheme";

/** Tạm ẩn đổi giao diện sáng/tối — bật lại khi cần. */
const THEME_TOGGLE_VISIBLE = false;

const OPTIONS: {
  value: ThemeMode;
  label: string;
  Icon: typeof HiOutlineSun;
}[] = [
  { value: "light", label: "Sáng", Icon: HiOutlineSun },
  { value: "dark", label: "Tối", Icon: HiOutlineMoon },
  { value: "system", label: "Hệ thống", Icon: HiOutlineComputerDesktop },
];

type ThemeToggleProps = {
  className?: string;
  variant?: "default" | "onDark";
};

const ThemeToggle = ({ className = "", variant = "default" }: ThemeToggleProps) => {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  const ActiveIcon =
    resolvedTheme === "dark" ? HiOutlineMoon : HiOutlineSun;

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: MouseEvent) => {
      if (
        rootRef.current &&
        !rootRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const triggerClass =
    variant === "onDark"
      ? "text-white/90 hover:bg-white/10 focus-visible:ring-white/40"
      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring";

  const panelClass =
    variant === "onDark"
      ? "border-white/15 bg-[#1E304B] text-white shadow-lg"
      : "border-border bg-popover text-popover-foreground shadow-lg";

  const optionActiveClass =
    variant === "onDark" ? "bg-white/15" : "bg-accent text-accent-foreground";

  const optionIdleClass =
    variant === "onDark" ? "hover:bg-white/10" : "hover:bg-muted";

  if (!THEME_TOGGLE_VISIBLE) {
    return null;
  }

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        type="button"
        aria-label="Chọn giao diện sáng hoặc tối"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex h-10 w-10 items-center justify-center rounded-full transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${triggerClass}`}
      >
        <ActiveIcon
          className={`h-5 w-5 transition-transform duration-300 motion-reduce:transition-none ${
            open ? "rotate-12 scale-110" : "rotate-0 scale-100"
          }`}
          aria-hidden
        />
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label="Tùy chọn giao diện"
          className={`absolute right-0 top-full z-[60] mt-2 min-w-[168px] overflow-hidden rounded-xl border p-1 ${panelClass}`}
        >
          {OPTIONS.map(({ value, label, Icon }) => {
            const selected = theme === value;
            return (
              <button
                key={value}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                onClick={() => {
                  setTheme(value);
                  setOpen(false);
                }}
                className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset ${
                  selected ? optionActiveClass : optionIdleClass
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ThemeToggle;
