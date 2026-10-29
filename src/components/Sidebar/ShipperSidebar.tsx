import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaBars, FaTruck, FaClipboardList, FaHome } from "react-icons/fa";
import { GrDashboard } from "react-icons/gr";

type NavLink = {
  name: string;
  href: string;
  icon: React.ElementType;
};

const ShipperSidebar = () => {
  const { pathname } = useLocation();
  const [isExpanded, setIsExpanded] = useState(window.innerWidth >= 768);

  useEffect(() => {
    const handleResize = () => setIsExpanded(window.innerWidth >= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const links: NavLink[] = [
    { name: "Tổng quan", href: "/shipper/dashboard", icon: GrDashboard },
    { name: "Đơn giao hàng", href: "/shipper/orders", icon: FaClipboardList },
  ];

  const isActive = (href: string) =>
    pathname === href ||
    (href !== "/shipper/dashboard" && pathname.startsWith(href));

  return (
    <aside
      className={`sticky top-0 left-0 min-h-screen border-r border-teal-900/40 bg-[#0f3d3a] py-6 text-center text-white transition-all duration-300 ${
        isExpanded ? "w-52" : "w-16"
      }`}
    >
      <button
        type="button"
        onClick={() => setIsExpanded((v) => !v)}
        className="mx-auto mb-5 flex cursor-pointer flex-row items-center gap-2 text-teal-50 focus:outline-none"
      >
        <FaBars className="text-lg" />
        {isExpanded && <span className="text-sm font-medium">Menu</span>}
      </button>

      <div className="mb-6 flex flex-col items-center gap-1 px-2">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/20 text-teal-200">
          <FaTruck className="text-lg" />
        </span>
        {isExpanded && (
          <p className="mt-2 text-xs font-semibold tracking-wide text-teal-100">
            Cổng Shipper
          </p>
        )}
      </div>

      <nav className="flex flex-col gap-1">
        {links.map((link) => (
          <Link
            key={link.href}
            to={link.href}
            className={`mx-1 flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition-colors duration-200 hover:bg-teal-800/60 ${
              isActive(link.href)
                ? "border-l-[5px] border-teal-300 bg-teal-800/80"
                : "border-l-[5px] border-transparent"
            }`}
          >
            <link.icon className="shrink-0 text-lg" />
            {isExpanded && (
              <span className="font-medium text-teal-50">{link.name}</span>
            )}
          </Link>
        ))}
      </nav>

      {isExpanded && (
        <Link
          to="/"
          className="mx-1 mt-8 flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-teal-200/80 transition-colors hover:bg-teal-800/40 hover:text-white"
        >
          <FaHome className="text-lg" />
          <span>Về cửa hàng</span>
        </Link>
      )}
    </aside>
  );
};

export default ShipperSidebar;
