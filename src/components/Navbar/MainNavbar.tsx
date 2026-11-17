import React, { useState, useEffect, useRef, useMemo } from "react";
import { BiSearch } from "react-icons/bi";
import { AiOutlineHome, AiOutlineUser } from "react-icons/ai";
import { HiOutlineShoppingBag } from "react-icons/hi2";
import { FiChevronDown } from "react-icons/fi";
import { Link, useNavigate } from "react-router-dom";
import type { FilterSearchSuggestion } from "../../models/response/filter-suggestions-response.model";
import { filterService } from "../../repositories/filter.repository";
import { useAuth } from "../../hooks/useAuth";
import { useCartCount } from "../../hooks/useCartCount";
import { fashionHomeMockData } from "../../mocks/fashionHomeMockData";
import type { Category } from "../../models/category.model";
import { categoryPublicApi } from "../../repositories/category-public.repository";
import {
  CATEGORY_TYPE_LABELS,
  type CategoryType,
} from "../../repositories/mock-admin-data.repository";
import ThemeToggle from "../theme/ThemeToggle";
// @ts-expect-error - Ignore type error
import "@fontsource/lobster";

const getUserAvatarUrl = (name: string, avatarUrl?: string | null) => {
  if (avatarUrl?.trim()) return avatarUrl;
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=0F172A&color=fff&size=64`;
};

const MainNavbar = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const cartCount = useCartCount();
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<FilterSearchSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeMegaMenu, setActiveMegaMenu] = useState<string | null>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const megaMenuRef = useRef<HTMLDivElement>(null);
  const closeMenuTimeoutRef = useRef<number | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);

  const megaColumns = useMemo(() => {
    const byType: Partial<Record<CategoryType, Category[]>> = {};
    for (const c of categories) {
      const t = (c.type || "clothing") as CategoryType;
      if (!byType[t]) byType[t] = [];
      byType[t]!.push(c);
    }
    return (Object.keys(byType) as CategoryType[]).map((type) => ({
      title: CATEGORY_TYPE_LABELS[type] || type,
      items: byType[type]!,
    }));
  }, [categories]);

  const allProductsMegaColumn =
    fashionHomeMockData.navbar.megaMenu.panels.products.columns[0];

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await categoryPublicApi.listActive();
        if (!cancelled) setCategories(list.filter((c) => c.slug));
      } catch {
        if (!cancelled) setCategories([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const clearCloseMenuTimeout = () => {
    if (closeMenuTimeoutRef.current !== null) {
      window.clearTimeout(closeMenuTimeoutRef.current);
      closeMenuTimeoutRef.current = null;
    }
  };

  const scheduleCloseMegaMenu = () => {
    clearCloseMenuTimeout();
    closeMenuTimeoutRef.current = window.setTimeout(() => {
      setActiveMegaMenu(null);
    }, 180);
  };

  useEffect(() => {
    const timeoutId = setTimeout(async () => {
      if (searchQuery.length >= 2) {
        setLoading(true);
        try {
          const response = await filterService.getSuggestions({
            keyword: searchQuery,
            limit: 8,
          });
          if (response.data.success) {
            setSuggestions(response.data.suggestions);
            setShowSuggestions(true);
          }
        } catch (error) {
          setSuggestions([]);
        } finally {
          setLoading(false);
        }
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
      if (
        megaMenuRef.current &&
        !megaMenuRef.current.contains(event.target as Node)
      ) {
        setActiveMegaMenu(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      clearCloseMenuTimeout();
    };
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setShowSuggestions(false);
      setSearchQuery("");
    }
  };

  const handleSuggestionClick = (suggestion: FilterSearchSuggestion) => {
    setShowSuggestions(false);
    setSearchQuery("");

    if (suggestion.type === "product") {
      navigate(`/product/${suggestion.slug || suggestion.id}`);
    } else if (suggestion.type === "category") {
      navigate(
        `/products?categorySlug=${encodeURIComponent(suggestion.slug || suggestion.id)}`,
      );
    } else if (suggestion.type === "brand") {
      navigate(`/products?brand=${suggestion.id}`);
    }
  };

  const getSuggestionImage = (suggestion: FilterSearchSuggestion) => {
    if (suggestion.type === "product" && suggestion.image) {
      return suggestion.image;
    } else if (suggestion.type === "brand" && suggestion.logo?.url) {
      return suggestion.logo.url;
    }
    return "/image/product.jpg";
  };

  return (
    <nav
      className="px-4 md:px-8 py-3 shadow-md sticky top-0 z-50 border-b border-border bg-card text-card-foreground"
      ref={megaMenuRef}
    >
      <div className="flex items-center justify-between gap-4">
        {/* logo */}
        <div className="h-10 flex items-center shrink-0">
          <Link to="/">
            <h1
              style={{
                fontFamily: "'Lobster', cursive",
                fontSize: "2rem",
                color: "currentColor",
              }}
              className="text-xl md:text-2xl"
            >
              {fashionHomeMockData.brandName}
            </h1>
          </Link>
        </div>

        {/* navigation links */}
        <ul
          className="hidden lg:flex gap-6"
          onMouseEnter={clearCloseMenuTimeout}
          onMouseLeave={scheduleCloseMegaMenu}
        >
          <li>
            <button
              className="hover:text-blue-600 transition-colors font-medium inline-flex items-center gap-1"
              onMouseEnter={() => {
                clearCloseMenuTimeout();
                setActiveMegaMenu("products");
              }}
              onClick={() => setActiveMegaMenu("products")}
            >
              SẢN PHẨM
              <FiChevronDown className="text-sm" />
            </button>
          </li>
          <li>
            <Link
              to="/products?sort=newest"
              className="hover:text-blue-600 transition-colors font-medium"
              onMouseEnter={() => {
                clearCloseMenuTimeout();
                setActiveMegaMenu(null);
              }}
            >
              HÀNG MỚI
            </Link>
          </li>
          <li>
            <Link
              to="/products?sort=rating"
              className="hover:text-blue-600 transition-colors font-medium"
              onMouseEnter={() => {
                clearCloseMenuTimeout();
                setActiveMegaMenu(null);
              }}
            >
              HÀNG BÁN CHẠY
            </Link>
          </li>
          <li>
            <Link
              to="/sets"
              className="hover:text-blue-600 transition-colors font-medium"
              onMouseEnter={() => {
                clearCloseMenuTimeout();
                setActiveMegaMenu(null);
              }}
            >
              SET ĐỒ
            </Link>
          </li>
        </ul>

        {/* search bar */}
        <div
          className="flex items-center flex-1 max-w-xl relative"
          ref={searchRef}
        >
          <form onSubmit={handleSearch} className="w-full relative">
            <input
              type="text"
              placeholder={fashionHomeMockData.navbar.searchPlaceholder}
              className="border border-input bg-background text-foreground p-2 px-5 rounded-3xl w-full pr-10 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => {
                if (suggestions.length > 0) {
                  setShowSuggestions(true);
                }
              }}
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1 hover:text-blue-600 transition-colors"
            >
              <BiSearch className="text-gray-500" />
            </button>
          </form>

          {/* Search suggestions dropdown */}
          {showSuggestions && (suggestions.length > 0 || loading) && (
            <div className="absolute top-full left-0 right-0 bg-popover text-popover-foreground border border-border rounded-lg shadow-lg mt-1 max-h-96 overflow-y-auto z-50">
              {loading ? (
                <div className="p-4 text-center text-gray-500">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mx-auto"></div>
                  <span className="mt-2 block">Đang tìm kiếm...</span>
                </div>
              ) : (
                <ul className="py-2">
                  {suggestions.map((suggestion, index) => (
                    <li key={`${suggestion.type}-${suggestion.id}-${index}`}>
                      <button
                        onClick={() => handleSuggestionClick(suggestion)}
                        className="w-full px-4 py-3 hover:bg-gray-50 flex items-center gap-3 text-left transition-colors"
                      >
                        {/* Suggestion image */}
                        <div className="w-10 h-10 bg-gray-100 rounded-md overflow-hidden flex-shrink-0">
                          <img
                            src={getSuggestionImage(suggestion)}
                            alt={suggestion.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.src = "/image/product.png";
                            }}
                          />
                        </div>

                        {/* Suggestion content */}
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-gray-900 truncate">
                            {suggestion.name}
                          </div>
                          <div className="text-sm text-gray-500 capitalize">
                            {suggestion.type === "product" && "Sản phẩm"}
                            {suggestion.type === "category" && "Danh mục"}
                            {suggestion.type === "brand" && "Thương hiệu"}
                          </div>
                        </div>
                      </button>
                    </li>
                  ))}

                  {/* Show all results option */}
                  <li className="border-t border-gray-100">
                    <button
                      onClick={() => {
                        navigate(
                          `/products?search=${encodeURIComponent(searchQuery)}`,
                        );
                        setShowSuggestions(false);
                        setSearchQuery("");
                      }}
                      className="w-full px-4 py-3 hover:bg-gray-50 text-left transition-colors text-blue-600 font-medium"
                    >
                      Xem tất cả kết quả cho "{searchQuery}"
                    </button>
                  </li>
                </ul>
              )}
            </div>
          )}
        </div>

        <ul className="flex items-center gap-1.5">
          <li>
            <ThemeToggle />
          </li>
          {/* Giỏ hàng */}
          <li>
            <Link
              to="/cart"
              title="Giỏ hàng"
              className="group relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-colors duration-200 hover:bg-slate-100"
            >
              <HiOutlineShoppingBag
                className="h-6 w-6 text-slate-600 transition-colors duration-200 group-hover:text-slate-900"
                aria-hidden
              />
              {cartCount > 0 && (
                <span
                  className="absolute -right-0.5 -top-0.5 flex min-h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white"
                  aria-label={`${cartCount} sản phẩm trong giỏ`}
                >
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>
          </li>

          {/* Tài khoản */}
          <li>
            {isAuthenticated && user ? (
              <Link
                to="/user-information"
                title={user.name}
                className="group flex h-10 cursor-pointer items-center gap-2 rounded-full p-0.5 pr-2 transition-colors duration-200 hover:bg-gray-100 md:pr-3"
              >
                <img
                  src={getUserAvatarUrl(user.name, user.avatarUrl)}
                  alt={user.name}
                  className="h-8 w-8 rounded-full border border-gray-200 object-cover ring-2 ring-transparent transition-[box-shadow] duration-200 group-hover:ring-gray-200"
                />
                <span className="hidden max-w-[88px] truncate text-sm font-medium text-gray-700 group-hover:text-gray-900 md:inline">
                  {user.name}
                </span>
              </Link>
            ) : (
              <Link
                to="/login"
                title="Đăng nhập"
                className="group flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-colors duration-200 hover:bg-gray-100"
              >
                <AiOutlineUser className="text-[22px] text-gray-500 transition-colors duration-200 group-hover:text-gray-900" />
              </Link>
            )}
          </li>

          {/* Admin */}
          {user?.role === "admin" && (
            <li>
              <Link
                to="/admin/dashboard"
                title="Quản lý"
                className="flex cursor-pointer items-center text-blue-600 transition-colors duration-200 hover:text-blue-800"
              >
                <AiOutlineHome size={20} />
                <span className="ml-1 font-medium">Quản lý</span>
              </Link>
            </li>
          )}
          {user?.role === "shipper" && (
            <li>
              <Link
                to="/shipper/dashboard"
                title="Giao hàng"
                className="flex cursor-pointer items-center text-teal-700 transition-colors duration-200 hover:text-teal-900"
              >
                <AiOutlineHome size={20} />
                <span className="ml-1 font-medium">Giao hàng</span>
              </Link>
            </li>
          )}
        </ul>
      </div>

      {activeMegaMenu === "products" && (
        <div
          className="hidden lg:block absolute left-1/2 -translate-x-1/2 top-full mt-1 w-[90vw] max-w-5xl bg-gray-50 border border-gray-200 shadow-lg rounded-2xl"
          onMouseEnter={() => {
            clearCloseMenuTimeout();
            setActiveMegaMenu("products");
          }}
          onMouseLeave={scheduleCloseMegaMenu}
        >
          <div className="px-5 py-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              <div>
                <h4 className="font-semibold text-gray-900 mb-2 text-sm uppercase">
                  {allProductsMegaColumn.title}
                </h4>
                <div className="space-y-1.5">
                  {allProductsMegaColumn.links.map((link) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      className="block text-gray-700 hover:text-black text-sm"
                      onClick={() => setActiveMegaMenu(null)}
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              </div>
              {megaColumns.length === 0 ? (
                <div className="col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-3 text-sm text-gray-500 py-4">
                  Chưa có danh mục hiển thị.
                </div>
              ) : (
                megaColumns.map((col) => (
                  <div key={col.title}>
                    <h4 className="font-semibold text-gray-900 mb-2 text-sm">
                      {col.title}
                    </h4>
                    <div className="space-y-1.5">
                      {col.items.map((c) => (
                        <Link
                          key={c.id}
                          to={`/products?categorySlug=${encodeURIComponent(c.slug || "")}`}
                          className="block text-gray-700 hover:text-black text-sm"
                          onClick={() => setActiveMegaMenu(null)}
                        >
                          {c.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default MainNavbar;
