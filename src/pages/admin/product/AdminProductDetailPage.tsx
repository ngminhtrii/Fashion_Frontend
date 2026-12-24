import React, { useCallback, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { HiOutlineXMark } from "react-icons/hi2";
import { useConfirm } from "../../../components/Admin/ConfirmDialog";
import { productApi } from "../../../repositories/product.repository";
import { variantApi } from "../../../repositories/variant.repository";
import { brandApi } from "../../../repositories/brand.repository";
import { categoryApi } from "../../../repositories/category.repository";
import {
  unitForCategoryType,
} from "../../../repositories/mock-admin-data.repository";
import VariantForm, {
  type VariantFormEditingValue,
} from "../variant/VariantForm";
import VariantImagesManager from "../variant/VariantImagesManager";
import ProductImagesManager from "./ProductImagesManager";
import type { VariantAdmin } from "../../../models/variant.model";
import { normalizeVariantPricing } from "../../../utils/variant-pricing";

interface ProductDetail {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: { id: string; name: string; slug?: string; type: string };
  brand: { id: string; name: string; logo?: { url: string } };
  images: {
    id?: string;
    url: string;
    publicId: string;
    isMain: boolean;
    displayOrder: number;
  }[];
  stockStatus: "in_stock" | "low_stock" | "out_of_stock";
  isActive: boolean;
  totalQuantity: number;
  productCode?: number | null;
  rating: number;
  numReviews: number;
  variantSummary?: {
    total: number;
    active: number;
    priceRange: { min: number | null; max: number | null };
  };
  createdAt: string;
  updatedAt: string;
}

type ProductDetailResponse = {
  product?: ProductDetail | null;
};

const ColorSwatch: React.FC<{ color: VariantAdmin["color"] }> = ({ color }) => {
  if (typeof color === "string")
    return <span className="text-xs text-gray-500">{color}</span>;
  const bg =
    color.type === "solid"
      ? color.code || "#e5e7eb"
      : `linear-gradient(90deg, ${(color.colors || []).join(", ")})`;
  return (
    <div className="flex items-center gap-2">
      <span
        className="w-5 h-5 rounded-full border border-gray-300 flex-shrink-0"
        style={{ background: bg }}
        title={color.name}
      />
      <span className="font-medium text-gray-800 text-sm">{color.name}</span>
    </div>
  );
};

const editableFieldClass =
  "w-full border-0 bg-transparent p-0 text-sm text-slate-800 shadow-none outline-none focus:outline-none focus:ring-0";

const stockStatusLabel = (status: string) =>
  ({
    in_stock: "Còn hàng",
    low_stock: "Sắp hết",
    out_of_stock: "Hết hàng",
  })[status] ?? status;

const AdminProductDetailPage: React.FC = () => {
  const confirm = useConfirm();
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loadingProduct, setLoadingProduct] = useState(true);

  const [variants, setVariants] = useState<VariantAdmin[]>([]);
  const [deletedVariants, setDeletedVariants] = useState<VariantAdmin[]>([]);
  const [loadingVariants, setLoadingVariants] = useState(false);
  const [showDeletedVariants, setShowDeletedVariants] = useState(false);
  const [showVariantForm, setShowVariantForm] = useState(false);
  const [editingVariant, setEditingVariant] = useState<VariantAdmin | null>(
    null,
  );
  const [showImageManager, setShowImageManager] = useState<string | null>(null);
  const [variantImages, setVariantImages] = useState<VariantAdmin["images"]>(
    [],
  );
  const toFormEditingValue = (
    variant: VariantAdmin | null,
  ): VariantFormEditingValue | null => {
    if (!variant) return null;
    return {
      ...variant,
      sizes: (variant.sizes || []).map((sizeRow) => ({
        ...sizeRow,
        size:
          typeof sizeRow.size === "string"
            ? sizeRow.size
            : {
                ...sizeRow.size,
                type: sizeRow.size?.type?.trim() || undefined,
              },
      })),
    };
  };

  const [showEditForm, setShowEditForm] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    description: "",
    categoryId: "",
    brandId: "",
  });
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [brands, setBrands] = useState<{ id: string; name: string }[]>([]);
  const [categories, setCategories] = useState<{ id: string; name: string }[]>(
    [],
  );

  const [tab, setTab] = useState<"info" | "variants" | "images">("info");

  const fetchProduct = useCallback(async () => {
    if (!productId) return;
    setLoadingProduct(true);
    try {
      const res = await productApi.getDetailById(productId);
      const payload = res.data as unknown as ProductDetailResponse;
      setProduct(payload.product || null);
    } finally {
      setLoadingProduct(false);
    }
  }, [productId]);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  const fetchVariants = useCallback(async () => {
    if (!productId) return;
    setLoadingVariants(true);
    try {
      const res = await variantApi.getByProductId(productId);
      const payload = res.data as {
        variants?: VariantAdmin[];
        data?: VariantAdmin[];
      };
      setVariants(
        (payload.variants ?? payload.data ?? []).map(normalizeVariantPricing),
      );
    } finally {
      setLoadingVariants(false);
    }
  }, [productId]);

  const fetchDeletedVariants = useCallback(async () => {
    if (!productId) return;
    setLoadingVariants(true);
    try {
      const res = await variantApi.getDeletedVariants();
      const payload = res.data as {
        variants?: VariantAdmin[];
        data?: VariantAdmin[];
      };
      const raw = payload.variants ?? payload.data ?? [];
      const forProduct = raw
        .map(normalizeVariantPricing)
        .filter((v) => v.productId === productId);
      setDeletedVariants(forProduct.filter((v) => !!v.deletedAt));
    } finally {
      setLoadingVariants(false);
    }
  }, [productId]);

  useEffect(() => {
    if (tab !== "variants") return;
    if (showDeletedVariants) fetchDeletedVariants();
    else fetchVariants();
  }, [tab, showDeletedVariants, fetchDeletedVariants, fetchVariants]);

  const openEditForm = () => {
    if (!product) return;
    setEditForm({
      name: product.name,
      description: product.description,
      categoryId: product.category?.id || "",
      brandId: product.brand?.id || "",
    });
    setEditError(null);
    brandApi
      .getBrands()
      .then((r) =>
        setBrands((r.data.data as { id: string; name: string }[]) || []),
      );
    categoryApi
      .getAll()
      .then((r) =>
        setCategories((r.data.data as { id: string; name: string }[]) || []),
      );
    setShowEditForm(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    const ok = await confirm({
      title: "Xác nhận cập nhật",
      message: `Lưu thay đổi sản phẩm "${editForm.name.trim() || product.name}"?`,
      confirmLabel: "Lưu",
    });
    if (!ok) return;
    setEditLoading(true);
    setEditError(null);
    try {
      await productApi.update(product.id, editForm);
      setShowEditForm(false);
      fetchProduct();
    } catch {
      setEditError("Cập nhật thất bại!");
    } finally {
      setEditLoading(false);
    }
  };

  const handleVariantFormSuccess = () => {
    setShowVariantForm(false);
    setEditingVariant(null);
    fetchVariants();
  };

  const handleDeleteVariant = async (id: string) => {
    const ok = await confirm({
      title: "Xác nhận xóa",
      message: "Bạn có chắc chắn muốn xóa biến thể này?",
      confirmLabel: "Xóa",
      tone: "danger",
    });
    if (!ok) return;
    await variantApi.deleteVariant(id);
    fetchVariants();
  };

  const handleRestoreVariant = async (id: string) => {
    await variantApi.restoreVariant(id);
    fetchDeletedVariants();
    fetchVariants();
  };

  const handleToggleVariantStatus = async (v: VariantAdmin) => {
    const ok = await confirm({
      title: "Xác nhận cập nhật",
      message: v.isActive ? "Ẩn biến thể này?" : "Bật biến thể này?",
      confirmLabel: "Cập nhật",
    });
    if (!ok) return;
    await variantApi.updateStatus(v.id, !v.isActive);
    fetchVariants();
  };

  const handleOpenImages = (v: VariantAdmin) => {
    setShowImageManager(v.id);
    setVariantImages(v.images || []);
  };

  const unit = unitForCategoryType(product?.category?.type);
  const categoryName = product?.category?.name || "";
  const productImage =
    product?.images?.find((i) => i.isMain)?.url || product?.images?.[0]?.url;
  const displayedVariants = showDeletedVariants ? deletedVariants : variants;
  const totalStock = variants.reduce(
    (acc, v) => acc + v.sizes.reduce((a, s) => a + s.quantity, 0),
    0,
  );
  const priceRange = product?.variantSummary?.priceRange;
  const priceLabel =
    priceRange?.min != null
      ? priceRange.min === priceRange.max
        ? `${priceRange.min.toLocaleString("vi-VN")}đ`
        : `${priceRange.min.toLocaleString("vi-VN")}đ – ${priceRange.max!.toLocaleString("vi-VN")}đ`
      : "—";
  const lockedHead = `w-36 whitespace-nowrap px-3 py-2.5 text-left text-sm font-medium ${
    showEditForm ? "bg-slate-100 text-slate-400" : "bg-slate-50 text-slate-500"
  }`;
  const lockedCell = `px-3 py-2.5 ${
    showEditForm ? "bg-slate-100 text-slate-400" : "text-slate-800"
  }`;
  const editHead =
    "w-36 whitespace-nowrap bg-slate-50 px-3 py-2.5 text-left text-sm font-medium text-slate-500";

  if (!productId) return null;

  return (
    <div className="min-h-0 w-full min-w-0 max-w-full font-sans">
      <div className="w-full min-w-0 py-2 sm:py-4">
      <button
        onClick={() => navigate("/admin/products")}
        className="mb-4 text-sm font-medium text-slate-500 hover:text-slate-900"
      >
        ← Danh sách sản phẩm
      </button>

      {/* Product header card */}
      {loadingProduct ? (
        <div className="py-16 text-sm text-slate-400">Đang tải...</div>
      ) : product ? (
        <>
          <div className="mb-5 flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex min-w-0 items-start gap-3">
              {productImage ? (
                <img
                  src={productImage}
                  alt={product.name}
                  className="h-16 w-16 shrink-0 rounded-lg border border-slate-200 object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-xs text-slate-400">
                  Ảnh
                </div>
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    {product.name}
                  </h1>
                  {!product.isActive && (
                    <span className="text-xs text-slate-500">Ẩn</span>
                  )}
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  {[
                    product.brand?.name,
                    stockStatusLabel(product.stockStatus),
                    `${product.variantSummary?.active ?? variants.length} biến thể`,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
            </div>
          </div>

          <div className="mb-5 flex gap-6 border-b border-slate-200">
            {(
              [
                { key: "info", label: "Thông tin" },
                {
                  key: "variants",
                  label: `Biến thể (${product.variantSummary?.active ?? variants.length})`,
                },
                {
                  key: "images",
                  label: `Hình ảnh (${product.images?.length ?? 0})`,
                },
              ] as const
            ).map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`-mb-px border-b-2 py-2.5 text-sm font-medium ${
                  tab === key
                    ? "border-slate-900 text-slate-900"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* ── Tab: Thông tin ────────────────────────────────────────────── */}
          {tab === "info" && (
            <form
              onSubmit={handleEditSubmit}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
                <h2 className="text-sm font-semibold text-slate-800">
                  Thông tin sản phẩm
                </h2>
                {showEditForm ? (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowEditForm(false)}
                      className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      Hủy
                    </button>
                    <button
                      type="submit"
                      disabled={editLoading}
                      className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-800 hover:bg-slate-50 disabled:opacity-60"
                    >
                      {editLoading ? "Đang lưu..." : "Lưu"}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={openEditForm}
                    className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    Cập nhật
                  </button>
                )}
              </div>
              <table className="panel-data-table table-fixed text-sm">
                <colgroup>
                  <col className="w-36" />
                  <col />
                  <col className="w-36" />
                  <col />
                </colgroup>
                <tbody>
                  <tr>
                    <th className={lockedHead}>Mã sản phẩm</th>
                    <td className={lockedCell}>{product.productCode ?? "—"}</td>
                    <th className={lockedHead}>Slug</th>
                    <td className={`${lockedCell} font-mono text-xs`}>
                      {product.slug}
                    </td>
                  </tr>
                  <tr>
                    <th className={editHead}>Tên sản phẩm</th>
                    <td className="px-3 py-2.5 text-slate-800" colSpan={3}>
                      {showEditForm ? (
                        <input
                          type="text"
                          value={editForm.name}
                          onChange={(e) =>
                            setEditForm((f) => ({ ...f, name: e.target.value }))
                          }
                          className={editableFieldClass}
                          required
                        />
                      ) : (
                        product.name
                      )}
                    </td>
                  </tr>
                  <tr>
                    <th className={editHead}>Danh mục</th>
                    <td className="px-3 py-2.5 text-slate-800">
                      {showEditForm ? (
                        <select
                          value={editForm.categoryId}
                          onChange={(e) =>
                            setEditForm((f) => ({
                              ...f,
                              categoryId: e.target.value,
                            }))
                          }
                          className={editableFieldClass}
                          required
                        >
                          <option value="">Chọn danh mục</option>
                          {categories.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      ) : (
                        product.category?.name || "—"
                      )}
                    </td>
                    <th className={editHead}>Thương hiệu</th>
                    <td className="px-3 py-2.5 text-slate-800">
                      {showEditForm ? (
                        <select
                          value={editForm.brandId}
                          onChange={(e) =>
                            setEditForm((f) => ({
                              ...f,
                              brandId: e.target.value,
                            }))
                          }
                          className={editableFieldClass}
                          required
                        >
                          <option value="">Chọn thương hiệu</option>
                          {brands.map((b) => (
                            <option key={b.id} value={b.id}>
                              {b.name}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="inline-flex items-center gap-2">
                          {product.brand?.logo?.url ? (
                            <img
                              src={product.brand.logo.url}
                              alt=""
                              className="h-5 w-auto"
                            />
                          ) : null}
                          {product.brand?.name}
                        </span>
                      )}
                    </td>
                  </tr>
                  <tr>
                    <th className={lockedHead}>Tồn kho</th>
                    <td className={lockedCell}>
                      {product.totalQuantity ?? totalStock} {unit}
                    </td>
                    <th className={lockedHead}>Trạng thái</th>
                    <td className={lockedCell}>
                      {product.isActive ? "Đang bán" : "Đang ẩn"}
                    </td>
                  </tr>
                  <tr>
                    <th className={lockedHead}>Kho hàng</th>
                    <td className={lockedCell}>
                      {stockStatusLabel(product.stockStatus)}
                    </td>
                    <th className={lockedHead}>Khoảng giá</th>
                    <td className={lockedCell}>{priceLabel}</td>
                  </tr>
                  <tr>
                    <th className={lockedHead}>Đánh giá</th>
                    <td className={lockedCell}>
                      {product.numReviews > 0
                        ? `${product.rating}/5 (${product.numReviews} đánh giá)`
                        : "Chưa có đánh giá"}
                    </td>
                    <th className={lockedHead}>Ngày tạo</th>
                    <td className={lockedCell}>
                      {new Date(product.createdAt).toLocaleString("vi-VN", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                  </tr>
                  <tr>
                    <th className={lockedHead}>Cập nhật</th>
                    <td className={lockedCell} colSpan={3}>
                      {new Date(product.updatedAt).toLocaleString("vi-VN", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                  </tr>
                  <tr>
                    <th className={`${editHead} align-top`}>Mô tả</th>
                    <td className="px-3 py-2.5 text-slate-800" colSpan={3}>
                      {showEditForm ? (
                        <textarea
                          value={editForm.description}
                          onChange={(e) =>
                            setEditForm((f) => ({
                              ...f,
                              description: e.target.value,
                            }))
                          }
                          rows={Math.max(
                            1,
                            editForm.description.split("\n").length,
                          )}
                          className={`${editableFieldClass} resize-none`}
                          required
                        />
                      ) : (
                        <span className="whitespace-pre-line">
                          {product.description || "—"}
                        </span>
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
              {showEditForm && editError ? (
                <p className="px-4 py-2 text-sm text-red-600">{editError}</p>
              ) : null}
            </form>
          )}
          {/* ── Tab: Biến thể ─────────────────────────────────────────────── */}
          {tab === "variants" && (
            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowDeletedVariants(false)}
                    className={`rounded-md border px-3 py-1.5 text-sm ${
                      !showDeletedVariants
                        ? "border-slate-400 bg-slate-100 text-slate-800"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    Đang hoạt động ({variants.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowDeletedVariants(true)}
                    className={`rounded-md border px-3 py-1.5 text-sm ${
                      showDeletedVariants
                        ? "border-slate-400 bg-slate-100 text-slate-800"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    Đã xóa ({deletedVariants.length})
                  </button>
                </div>
                {!showDeletedVariants && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingVariant(null);
                      setShowVariantForm(true);
                    }}
                    className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    Thêm biến thể
                  </button>
                )}
              </div>

              {loadingVariants ? (
                <div className="py-12 text-sm text-slate-400">
                  Đang tải biến thể...
                </div>
              ) : displayedVariants.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white px-4 py-10">
                  <p className="text-sm text-slate-500">
                    {showDeletedVariants
                      ? "Không có biến thể đã xóa"
                      : "Chưa có biến thể nào"}
                  </p>
                  {!showDeletedVariants && (
                    <button
                      onClick={() => {
                        setEditingVariant(null);
                        setShowVariantForm(true);
                      }}
                      className="mt-3 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Thêm biến thể đầu tiên
                    </button>
                  )}
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                  <table className="panel-data-table min-w-[880px] text-sm text-slate-800">
                    <thead>
                      <tr className="text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                        <th className="w-16 px-3 py-2">Ảnh</th>
                        <th className="px-3 py-2">Màu</th>
                        <th className="px-3 py-2">Trạng thái</th>
                        <th className="px-3 py-2">Tồn kho</th>
                        <th className="px-3 py-2">Niêm yết</th>
                        <th className="px-3 py-2">Giảm</th>
                        <th className="px-3 py-2">Giá bán</th>
                        <th className="px-3 py-2">Lợi nhuận</th>
                        <th className="px-3 py-2">Size</th>
                        <th className="w-64 px-3 py-2">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {displayedVariants.map((v) => {
                        const totalQty = v.sizes.reduce(
                          (acc, s) => acc + s.quantity,
                          0,
                        );
                        const mainImg =
                          v.images?.find((i) => i.isMain) || v.images?.[0];
                        const sizeText =
                          v.sizes
                            .map((s) => {
                              const sObj =
                                typeof s.size === "object" ? s.size : null;
                              const label =
                                sObj?.value ?? sObj?.description ?? s.size;
                              return `${String(label)}: ${s.quantity}`;
                            })
                            .join(", ") || "—";
                        const money = (value?: number) =>
                          value == null ? "—" : `${value.toLocaleString("vi-VN")}đ`;
                        const actionClass =
                          "text-sm text-slate-700 underline-offset-2 hover:underline";
                        return (
                          <tr key={v.id}>
                            <td className="px-3 py-2">
                              {mainImg ? (
                                <img
                                  src={mainImg.url}
                                  alt=""
                                  className="h-10 w-10 rounded border border-slate-200 object-cover"
                                />
                              ) : (
                                <span className="text-xs text-slate-400">—</span>
                              )}
                            </td>
                            <td className="px-3 py-2">
                              <ColorSwatch color={v.color} />
                            </td>
                            <td className="whitespace-nowrap px-3 py-2">
                              {v.deletedAt
                                ? "Đã xóa"
                                : v.isActive
                                  ? "Đang bán"
                                  : "Ẩn"}
                            </td>
                            <td className="whitespace-nowrap px-3 py-2">
                              {totalQty} {unit}
                            </td>
                            <td className="whitespace-nowrap px-3 py-2">
                              {money(v.price)}
                            </td>
                            <td className="whitespace-nowrap px-3 py-2">
                              {(v.percentDiscount ?? 0) > 0
                                ? `${v.percentDiscount}%`
                                : "0%"}
                            </td>
                            <td className="whitespace-nowrap px-3 py-2">
                              {money(v.priceFinal)}
                            </td>
                            <td className="whitespace-nowrap px-3 py-2">
                              {money(v.profit)}
                            </td>
                            <td className="px-3 py-2">{sizeText}</td>
                            <td className="w-64 whitespace-nowrap px-3 py-2">
                              {!v.deletedAt ? (
                                <span className="flex w-full items-center justify-between">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingVariant(v);
                                      setShowVariantForm(true);
                                    }}
                                    className={actionClass}
                                  >
                                    Cập nhật
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleToggleVariantStatus(v)}
                                    className={actionClass}
                                  >
                                    {v.isActive ? "Tắt" : "Bật"}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleOpenImages(v)}
                                    className={actionClass}
                                  >
                                    Ảnh ({v.images?.length || 0})
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteVariant(v.id)}
                                    className={actionClass}
                                  >
                                    Xóa
                                  </button>
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleRestoreVariant(v.id)}
                                  className={actionClass}
                                >
                                  Khôi phục
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ── Tab: Hình ảnh ─────────────────────────────────────────────── */}
          {tab === "images" && (
            <div>
              <ProductImagesManager
                productId={productId}
                images={product.images || []}
                reloadImages={fetchProduct}
              />
            </div>
          )}
        </>
      ) : (
        <div className="py-16 text-sm text-slate-400">
          Không tìm thấy sản phẩm.
        </div>
      )}

      {showVariantForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target !== e.currentTarget) return;
            setShowVariantForm(false);
            setEditingVariant(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="variant-form-title"
            className="flex max-h-[min(92vh,820px)] w-full max-w-2xl min-h-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-900 shadow-xl"
          >
            <header className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-5">
              <div className="min-w-0">
                <h3
                  id="variant-form-title"
                  className="text-sm font-semibold text-slate-800"
                >
                  {editingVariant ? "Cập nhật biến thể" : "Thêm biến thể mới"}
                </h3>
                {product && (
                  <p className="mt-0.5 truncate text-sm text-slate-500">
                    {[product.name, categoryName].filter(Boolean).join(" · ")}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowVariantForm(false);
                  setEditingVariant(null);
                }}
                className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                aria-label="Đóng"
              >
                <HiOutlineXMark className="h-5 w-5" aria-hidden />
              </button>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5">
              <VariantForm
                editingVariant={toFormEditingValue(editingVariant)}
                onSuccess={handleVariantFormSuccess}
                onCancel={() => {
                  setShowVariantForm(false);
                  setEditingVariant(null);
                }}
                fixedProductId={productId}
                fixedCategoryType={product?.category?.type ?? null}
              />
            </div>
          </div>
        </div>
      )}

      {/* ── Variant images modal ──────────────────────────────────────────── */}
      {showImageManager && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-4 w-full max-w-xl relative shadow-xl">
            <button
              className="absolute top-3 right-3 text-gray-400 hover:text-red-500 text-xl"
              onClick={() => setShowImageManager(null)}
            >
              ×
            </button>
            <VariantImagesManager
              variantId={showImageManager}
              images={variantImages || []}
              reloadImages={async () => {
                const res = await variantApi.getVariantById(showImageManager);
                const payload = res.data as {
                  variant?: VariantAdmin;
                  data?: VariantAdmin;
                };
                const updated = (payload.variant ?? payload.data)?.images || [];
                setVariantImages(updated);
                fetchVariants();
              }}
            />
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default AdminProductDetailPage;
