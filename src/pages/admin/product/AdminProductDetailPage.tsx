import React, { useCallback, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { productApi } from "../../../repositories/product.repository";
import { variantApi } from "../../../repositories/variant.repository";
import { brandApi } from "../../../repositories/brand.repository";
import { categoryApi } from "../../../repositories/category.repository";
import {
  CATEGORY_TYPE_LABELS,
  UNIT_BY_CATEGORY_TYPE,
} from "../../../repositories/mock-admin-data.repository";
import { resolveSizeCategoryType } from "../../../utils/categoryType";
import VariantForm, {
  type VariantFormEditingValue,
} from "../variant/VariantForm";
import VariantImagesManager from "../variant/VariantImagesManager";
import ProductImagesManager from "./ProductImagesManager";
import type { VariantAdmin } from "../../../models/variant.model";

interface ProductDetail {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: { id: string; name: string; type: string };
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

const StockBadge: React.FC<{ status: string }> = ({ status }) =>
  ({
    in_stock: (
      <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded-full text-xs font-semibold">
        Còn hàng
      </span>
    ),
    low_stock: (
      <span className="bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full text-xs font-semibold">
        Sắp hết
      </span>
    ),
    out_of_stock: (
      <span className="bg-red-100 text-red-700 px-2 py-0.5 rounded-full text-xs font-semibold">
        Hết hàng
      </span>
    ),
  })[status] ?? null;

const AdminProductDetailPage: React.FC = () => {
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
                type:
                  sizeRow.size?.type === "clothing" ||
                  sizeRow.size?.type === "footwear" ||
                  sizeRow.size?.type === "headwear" ||
                  sizeRow.size?.type === "bag" ||
                  sizeRow.size?.type === "belt"
                    ? sizeRow.size.type
                    : undefined,
              },
      })),
    };
  };

  const [showEditForm, setShowEditForm] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    description: "",
    category: "",
    brand: "",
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
      setVariants(payload.variants ?? payload.data ?? []);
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
      const forProduct = raw.filter((v) => v.productId === productId);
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
      category: product.category?.id || "",
      brand: product.brand?.id || "",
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
    await variantApi.deleteVariant(id);
    fetchVariants();
  };

  const handleRestoreVariant = async (id: string) => {
    await variantApi.restoreVariant(id);
    fetchDeletedVariants();
    fetchVariants();
  };

  const handleToggleVariantStatus = async (v: VariantAdmin) => {
    await variantApi.updateStatus(v.id, !v.isActive);
    fetchVariants();
  };

  const handleOpenImages = (v: VariantAdmin) => {
    setShowImageManager(v.id);
    setVariantImages(v.images || []);
  };

  const catType = resolveSizeCategoryType(product?.category?.type);
  const unit = catType ? UNIT_BY_CATEGORY_TYPE[catType] : "cái";
  const catTypeLabel = catType ? CATEGORY_TYPE_LABELS[catType] : "";
  const categoryName = product?.category?.name || catTypeLabel;
  const productImage =
    product?.images?.find((i) => i.isMain)?.url || product?.images?.[0]?.url;
  const displayedVariants = showDeletedVariants ? deletedVariants : variants;
  const totalStock = variants.reduce(
    (acc, v) => acc + v.sizes.reduce((a, s) => a + s.quantity, 0),
    0,
  );

  if (!productId) return null;

  return (
    <div className="p-6 w-full font-sans max-w-6xl mx-auto">
      {/* Back button */}
      <button
        onClick={() => navigate("/admin/products")}
        className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800 transition mb-5"
      >
        ← Danh sách sản phẩm
      </button>

      {/* Product header card */}
      {loadingProduct ? (
        <div className="text-center py-16 text-gray-400">Đang tải...</div>
      ) : product ? (
        <>
          <div className="flex items-center gap-4 bg-white border border-gray-200 rounded-xl p-5 mb-6 shadow-sm">
            {productImage ? (
              <img
                src={productImage}
                alt={product.name}
                className="w-20 h-20 object-cover rounded-xl border border-gray-200 flex-shrink-0"
              />
            ) : (
              <div className="w-20 h-20 rounded-xl bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-300 text-xs flex-shrink-0">
                Ảnh
              </div>
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-bold text-gray-900 truncate">
                  {product.name}
                </h1>
                {!product.isActive && (
                  <span className="text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full">
                    Ẩn
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3 mt-1.5 flex-wrap text-sm text-gray-500">
                <span className="font-medium text-gray-700">
                  {product.brand?.name}
                </span>
                <span>·</span>
                {/* <span className="text-blue-600 font-medium">
                  {categoryName}
                </span> */}
                {catType && catTypeLabel && catTypeLabel !== categoryName && (
                  <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full border border-blue-100">
                    {catTypeLabel}
                  </span>
                )}
                <span>·</span>
                <StockBadge status={product.stockStatus} />
                <span>·</span>
                <span>
                  {product.variantSummary?.active ?? variants.length} biến thể
                </span>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex border-b mb-6">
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
                className={`px-5 py-2.5 font-medium text-sm transition border-b-2 -mb-px ${
                  tab === key
                    ? "text-blue-600 border-blue-600"
                    : "text-gray-500 border-transparent hover:text-blue-600"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* ── Tab: Thông tin ────────────────────────────────────────────── */}
          {tab === "info" && (
            <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                <h2 className="font-semibold text-gray-800">
                  Thông tin sản phẩm
                </h2>
                <button
                  onClick={openEditForm}
                  className="px-4 py-1.5 text-sm bg-gray-800 hover:bg-gray-900 text-white rounded-lg transition font-medium"
                >
                  Chỉnh sửa
                </button>
              </div>
              <dl className="divide-y divide-gray-50 text-sm">
                {[
                  { label: "Tên sản phẩm", value: product.name },
                  {
                    label: "Slug",
                    value: (
                      <span className="text-gray-400 font-mono text-xs">
                        {product.slug}
                      </span>
                    ),
                  },
                  {
                    label: "Danh mục",
                    value: (
                      <span className="flex items-center gap-2">
                        {product.category?.name}
                        {catType &&
                          catTypeLabel &&
                          catTypeLabel !== categoryName && (
                            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                              {catTypeLabel}
                            </span>
                          )}
                      </span>
                    ),
                  },
                  {
                    label: "Thương hiệu",
                    value: (
                      <span className="flex items-center gap-2">
                        {product.brand?.logo?.url && (
                          <img
                            src={product.brand.logo.url}
                            alt=""
                            className="h-5 w-auto"
                          />
                        )}
                        {product.brand?.name}
                      </span>
                    ),
                  },
                  {
                    label: "Tồn kho",
                    value: `${product.totalQuantity ?? totalStock} ${unit}`,
                  },
                  {
                    label: "Trạng thái",
                    value: product.isActive ? (
                      <span className="text-green-600 font-semibold">
                        Đang bán
                      </span>
                    ) : (
                      <span className="text-gray-500">Đang ẩn</span>
                    ),
                  },
                  {
                    label: "Kho hàng",
                    value: <StockBadge status={product.stockStatus} />,
                  },
                  {
                    label: "Khoảng giá",
                    value:
                      product.variantSummary?.priceRange?.min != null
                        ? product.variantSummary.priceRange.min ===
                          product.variantSummary.priceRange.max
                          ? `${product.variantSummary.priceRange.min.toLocaleString()}đ`
                          : `${product.variantSummary.priceRange.min.toLocaleString()}đ – ${product.variantSummary.priceRange.max!.toLocaleString()}đ`
                        : "—",
                  },
                  {
                    label: "Đánh giá",
                    value:
                      product.numReviews > 0
                        ? `${product.rating}/5 (${product.numReviews} đánh giá)`
                        : "Chưa có đánh giá",
                  },
                  {
                    label: "Ngày tạo",
                    value: new Date(product.createdAt).toLocaleDateString(
                      "vi-VN",
                      {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      },
                    ),
                  },
                  {
                    label: "Cập nhật lần cuối",
                    value: new Date(product.updatedAt).toLocaleDateString(
                      "vi-VN",
                      {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      },
                    ),
                  },
                ].map(({ label, value }) => (
                  <div key={label} className="px-6 py-3 flex gap-4">
                    <dt className="w-44 text-gray-500 flex-shrink-0">
                      {label}
                    </dt>
                    <dd className="text-gray-800 flex-1">{value}</dd>
                  </div>
                ))}
                {product.description && (
                  <div className="px-6 py-3 flex gap-4">
                    <dt className="w-44 text-gray-500 flex-shrink-0">Mô tả</dt>
                    <dd className="text-gray-700 flex-1 whitespace-pre-line leading-relaxed">
                      {product.description}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          )}

          {/* ── Tab: Biến thể ─────────────────────────────────────────────── */}
          {tab === "variants" && (
            <div>
              {/* Variants header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex border-b border-gray-200 flex-1">
                  <button
                    onClick={() => setShowDeletedVariants(false)}
                    className={`px-4 py-2 text-sm font-medium transition border-b-2 -mb-px ${
                      !showDeletedVariants
                        ? "text-blue-600 border-blue-600"
                        : "text-gray-500 border-transparent hover:text-blue-600"
                    }`}
                  >
                    Đang hoạt động ({variants.length})
                  </button>
                  <button
                    onClick={() => setShowDeletedVariants(true)}
                    className={`px-4 py-2 text-sm font-medium transition border-b-2 -mb-px ${
                      showDeletedVariants
                        ? "text-blue-600 border-blue-600"
                        : "text-gray-500 border-transparent hover:text-blue-600"
                    }`}
                  >
                    Đã xóa ({deletedVariants.length})
                  </button>
                </div>
                {!showDeletedVariants && (
                  <button
                    onClick={() => {
                      setEditingVariant(null);
                      setShowVariantForm(true);
                    }}
                    className="ml-4 px-4 py-2 bg-gray-800 hover:bg-gray-900 text-white text-sm rounded-lg font-medium transition flex-shrink-0"
                  >
                    + Thêm biến thể
                  </button>
                )}
              </div>

              {loadingVariants ? (
                <div className="text-center text-gray-400 py-12">
                  Đang tải biến thể...
                </div>
              ) : displayedVariants.length === 0 ? (
                <div className="text-center py-16">
                  <p className="text-gray-400 text-sm mb-4">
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
                      className="px-4 py-2 bg-gray-800 text-white text-sm rounded-lg hover:bg-gray-900 transition"
                    >
                      + Thêm biến thể đầu tiên
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {displayedVariants.map((v) => {
                    const totalQty = v.sizes.reduce(
                      (acc, s) => acc + s.quantity,
                      0,
                    );
                    const mainImg =
                      v.images?.find((i) => i.isMain) || v.images?.[0];
                    return (
                      <div
                        key={v.id}
                        className={`bg-white border rounded-xl p-4 shadow-sm flex flex-col gap-3 ${
                          v.deletedAt
                            ? "opacity-60 border-red-200"
                            : "border-gray-200"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          {mainImg ? (
                            <img
                              src={mainImg.url}
                              alt="variant"
                              className="w-14 h-14 object-cover rounded-lg border border-gray-200 flex-shrink-0"
                            />
                          ) : (
                            <div className="w-14 h-14 rounded-lg bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-300 text-xs flex-shrink-0">
                              Ảnh
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <ColorSwatch color={v.color} />
                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                              {v.isActive && !v.deletedAt ? (
                                <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-semibold">
                                  Đang bán
                                </span>
                              ) : v.deletedAt ? (
                                <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-semibold">
                                  Đã xóa
                                </span>
                              ) : (
                                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-semibold">
                                  Ẩn
                                </span>
                              )}
                              <span className="text-xs text-gray-400">
                                {totalQty} {unit}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-4 text-xs text-gray-600 bg-gray-50 rounded-lg px-3 py-2">
                          <div>
                            Niêm yết:{" "}
                            <span className="font-semibold text-gray-800">
                              {v.price?.toLocaleString()}đ
                            </span>
                          </div>
                          {(v.percentDiscount ?? 0) > 0 && (
                            <div>
                              Giảm:{" "}
                              <span className="text-red-500 font-semibold">
                                -{v.percentDiscount}%
                              </span>
                            </div>
                          )}
                          {v.priceFinal !== undefined && (
                            <div>
                              Bán:{" "}
                              <span className="text-blue-600 font-semibold">
                                {v.priceFinal.toLocaleString()}đ
                              </span>
                            </div>
                          )}
                          {v.profit !== undefined && (
                            <div>
                              Lợi nhuận:{" "}
                              <span
                                className={`font-semibold ${v.profit >= 0 ? "text-green-600" : "text-red-500"}`}
                              >
                                {v.profit.toLocaleString()}đ
                              </span>
                            </div>
                          )}
                        </div>

                        <div>
                          <p className="text-xs text-gray-500 mb-1">
                            Size & số lượng
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {v.sizes.map((s, i) => {
                              const sObj =
                                typeof s.size === "object" ? s.size : null;
                              const label =
                                sObj?.value ?? sObj?.description ?? s.size;
                              return (
                                <span
                                  key={s.id || i}
                                  className="text-xs bg-gray-100 border border-gray-200 px-2 py-1 rounded-md font-medium"
                                >
                                  {String(label)}: {s.quantity} {unit}
                                </span>
                              );
                            })}
                          </div>
                        </div>

                        <div className="flex gap-2 flex-wrap pt-1 border-t border-gray-100">
                          {!v.deletedAt ? (
                            <>
                              <button
                                onClick={() => {
                                  setEditingVariant(v);
                                  setShowVariantForm(true);
                                }}
                                className="px-3 py-1 text-xs bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-md font-medium transition"
                              >
                                Sửa
                              </button>
                              <button
                                onClick={() => handleToggleVariantStatus(v)}
                                className={`px-3 py-1 text-xs rounded-md font-medium transition ${
                                  v.isActive
                                    ? "bg-yellow-50 hover:bg-yellow-100 text-yellow-700"
                                    : "bg-green-50 hover:bg-green-100 text-green-700"
                                }`}
                              >
                                {v.isActive ? "Tắt" : "Kích hoạt"}
                              </button>
                              <button
                                onClick={() => handleOpenImages(v)}
                                className="px-3 py-1 text-xs bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-md font-medium transition"
                              >
                                Ảnh ({v.images?.length || 0})
                              </button>
                              <button
                                onClick={() => handleDeleteVariant(v.id)}
                                className="px-3 py-1 text-xs bg-red-50 hover:bg-red-100 text-red-700 rounded-md font-medium transition ml-auto"
                              >
                                Xóa
                              </button>
                            </>
                          ) : (
                            <button
                              onClick={() => handleRestoreVariant(v.id)}
                              className="px-3 py-1 text-xs bg-green-50 hover:bg-green-100 text-green-700 rounded-md font-medium transition"
                            >
                              Khôi phục
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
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
        <div className="text-center py-16 text-gray-400">
          Không tìm thấy sản phẩm.
        </div>
      )}

      {/* ── Edit product modal ────────────────────────────────────────────── */}
      {showEditForm && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 w-full max-w-lg relative shadow-xl">
            <button
              className="absolute top-3 right-4 text-gray-400 hover:text-red-500 text-2xl leading-none"
              onClick={() => setShowEditForm(false)}
            >
              ×
            </button>
            <h3 className="text-xl font-bold text-gray-800 mb-6">
              Chỉnh sửa sản phẩm
            </h3>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tên sản phẩm
                </label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, name: e.target.value }))
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mô tả
                </label>
                <textarea
                  value={editForm.description}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, description: e.target.value }))
                  }
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Danh mục
                </label>
                <select
                  value={editForm.category}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, category: e.target.value }))
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  required
                >
                  <option value="">Chọn danh mục</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Thương hiệu
                </label>
                <select
                  value={editForm.brand}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, brand: e.target.value }))
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  required
                >
                  <option value="">Chọn thương hiệu</option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              {editError && <p className="text-red-500 text-sm">{editError}</p>}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEditForm(false)}
                  className="px-5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium transition"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={editLoading}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition"
                >
                  {editLoading ? "Đang lưu..." : "Lưu thay đổi"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Add/Edit variant modal ────────────────────────────────────────── */}
      {showVariantForm && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl relative shadow-xl max-h-[90vh] overflow-y-auto">
            <button
              className="absolute top-3 right-3 text-gray-400 hover:text-red-500 text-xl"
              onClick={() => {
                setShowVariantForm(false);
                setEditingVariant(null);
              }}
            >
              ×
            </button>
            <h3 className="text-lg font-bold text-gray-800 mb-4">
              {editingVariant ? "Cập nhật biến thể" : "Thêm biến thể mới"}
            </h3>
            {product && (
              <div className="flex items-center gap-2 bg-blue-50 rounded-lg px-3 py-2 mb-4 text-sm text-blue-700">
                <span className="font-medium">{product.name}</span>
                <span className="text-blue-400">·</span>
                <span>{categoryName}</span>
              </div>
            )}
            <VariantForm
              editingVariant={toFormEditingValue(editingVariant)}
              onSuccess={handleVariantFormSuccess}
              fixedProductId={productId}
              fixedCategoryType={product?.category?.type ?? null}
              fixedCategoryName={product?.category?.name ?? null}
            />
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
  );
};

export default AdminProductDetailPage;
