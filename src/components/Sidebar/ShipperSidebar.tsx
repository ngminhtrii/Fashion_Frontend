import { Link, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { FaBars } from "react-icons/fa";
import { GrDashboard, GrCart } from "react-icons/gr";

interface LinkProps {
  name: string;
  href: string;
  icon: React.ElementType;
}

const ShipperSidebar = () => {
  const activeClass = "bg-[#1E304B] border-l-[6px] border-red-500";
  const [isExpanded, setIsExpanded] = useState(window.innerWidth >= 768);
  const { pathname } = useLocation();

  useEffect(() => {
    const handleResize = () => setIsExpanded(window.innerWidth >= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const links: LinkProps[] = [
    { name: "Tổng quan", href: "/shipper/dashboard", icon: GrDashboard },
    { name: "Đơn giao hàng", href: "/shipper/orders", icon: GrCart },
  ];

  const isActive = (href: string) =>
    pathname === href ||
    (href !== "/shipper/dashboard" && pathname.startsWith(href));

  return (
    <aside
      className={`sticky top-0 left-0 min-h-screen border-r bg-[#16283C] py-6 text-center text-white transition-all duration-300 ${
        isExpanded ? "w-48" : "w-16"
      }`}
    >
      <button
        type="button"
        onClick={() => setIsExpanded((prev) => !prev)}
        className="m-auto mb-4 flex cursor-pointer flex-row items-center gap-1 text-white focus:outline-none"
      >
        <FaBars className="mx-auto text-lg" />
        <p className={isExpanded ? "block" : "hidden"}>Menu chức năng</p>
      </button>
      <div className="flex flex-col gap-2">
        {links.map((link) => (
          <Link
            key={link.href}
            to={link.href}
            className={`flex w-full items-center gap-3 px-4 py-3 text-sm transition-all duration-300 hover:bg-[#1E304B] ${
              isActive(link.href) ? activeClass : ""
            }`}
          >
            <link.icon className="text-lg" />
            {isExpanded && (
              <span className="text-sm font-medium">{link.name}</span>
            )}
          </Link>
        ))}
      </div>
    </aside>
  );
};

export default ShipperSidebar;
