import React, { useCallback, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useConfirm } from "../../../components/Admin/ConfirmDialog";
import { productApi } from "../../../repositories/product.repository";
import { variantApi } from "../../../repositories/variant.repository";
import {
  categoryTypeLabel,
  unitForCategoryType,
} from "../../../repositories/mock-admin-data.repository";
import type { VariantAdmin } from "../../../models/variant.model";
import VariantForm, { type VariantFormEditingValue } from "./VariantForm";
import VariantImagesManager from "./VariantImagesManager";
import { normalizeVariantPricing } from "../../../utils/variant-pricing";

interface ProductInfo {
  id: string;
  name: string;
  category: { id: string; name: string; slug?: string; type: string };
  brand: { id: string; name: string };
  images?: { url: string; isMain?: boolean }[];
  stockStatus: string;
  isActive: boolean;
}

const ColorSwatch: React.FC<{ color: VariantAdmin["color"] }> = ({ color }) => {
  if (typeof color === "string") return <span className="text-xs text-gray-500">{color}</span>;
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

const ProductVariantManager: React.FC = () => {
  const confirm = useConfirm();
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();

  const [product, setProduct] = useState<ProductInfo | null>(null);
  const [variants, setVariants] = useState<VariantAdmin[]>([]);
  const [deletedVariants, setDeletedVariants] = useState<VariantAdmin[]>([]);
  const [loadingProduct, setLoadingProduct] = useState(true);
  const [loadingVariants, setLoadingVariants] = useState(true);
  const [showDeleted, setShowDeleted] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingVariant, setEditingVariant] = useState<VariantAdmin | null>(null);
  const [showImageManager, setShowImageManager] = useState<string | null>(null);
  const [variantImages, setVariantImages] = useState<
    NonNullable<VariantAdmin["images"]>
  >([]);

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

  // Load product info
  useEffect(() => {
    if (!productId) {
      setProduct(null);
      setLoadingProduct(false);
      return;
    }

    setLoadingProduct(true);
    productApi
      .getDetailById(productId)
      .then((res) => {
        const raw = (res.data as { product?: ProductInfo & { _id?: string } })
          .product;
        if (!raw) {
          setProduct(null);
          return;
        }
        setProduct({
          ...raw,
          id: raw.id ?? raw._id ?? productId,
          category: {
            id: raw.category?.id ?? (raw.category as { _id?: string })?._id ?? "",
            name: raw.category?.name ?? "",
            slug: raw.category?.slug,
            type: raw.category?.type ?? "",
          },
          brand: {
            id: raw.brand?.id ?? (raw.brand as { _id?: string })?._id ?? "",
            name: raw.brand?.name ?? "",
          },
        });
      })
      .finally(() => setLoadingProduct(false));
  }, [productId]);

  // Load variants (active or deleted)
  const fetchVariants = useCallback(async () => {
    if (!productId) return;
    setLoadingVariants(true);
    try {
      const res = await variantApi.getByProductId(productId);
      const body = res.data as {
        variants?: VariantAdmin[];
        data?: VariantAdmin[];
      };
      setVariants(
        (body.variants ?? body.data ?? []).map(normalizeVariantPricing),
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
      const body = res.data as {
        variants?: VariantAdmin[];
        data?: VariantAdmin[];
      };
      const raw = body.variants ?? body.data ?? [];
      const forProduct = raw
        .map(normalizeVariantPricing)
        .filter((v) => v.productId === productId);
      setDeletedVariants(forProduct.filter((v) => !!v.deletedAt));
    } finally {
      setLoadingVariants(false);
    }
  }, [productId]);

  useEffect(() => {
    if (showDeleted) fetchDeletedVariants();
    else fetchVariants();
  }, [productId, showDeleted, fetchDeletedVariants, fetchVariants]);

  if (!productId) return null;

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingVariant(null);
    fetchVariants();
  };

  const handleEdit = (v: VariantAdmin) => {
    setEditingVariant(v);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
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

  const handleRestore = async (id: string) => {
    await variantApi.restoreVariant(id);
    fetchDeletedVariants();
    fetchVariants();
  };

  const handleToggleStatus = async (v: VariantAdmin) => {
    const ok = await confirm({
      title: "Xác nhận cập nhật",
      message: v.isActive ? "Ẩn biến thể này?" : "Bật biến thể này?",
      confirmLabel: "Cập nhật",
    });
    if (!ok) return;
    await variantApi.updateStatus(v.id, !v.isActive);
    fetchVariants();
  };

  const handleOpenImages = async (v: VariantAdmin) => {
    setShowImageManager(v.id);
    setVariantImages((v.images || []) as NonNullable<VariantAdmin["images"]>);
  };

  const displayed = showDeleted ? deletedVariants : variants;
  const unit = unitForCategoryType(product?.category.type);
  const catLabel = categoryTypeLabel(product?.category.type);
  const productImage = product?.images?.find((i) => i.isMain)?.url || product?.images?.[0]?.url;

  return (
    <div className="p-6 w-full font-sans">
      {/* Back + Breadcrumb */}
      <div className="flex items-center gap-2 mb-5 text-sm text-gray-500">
        <button
          onClick={() => navigate("/admin/products/variants")}
          className="flex items-center gap-1 hover:text-gray-800 transition"
        >
          ← Quản lý biến thể
        </button>
        <span>/</span>
        <span className="text-gray-800 font-medium truncate max-w-xs">
          {loadingProduct ? "..." : product?.name}
        </span>
      </div>

      {/* Product info header */}
      {!loadingProduct && product && (
        <div className="flex items-center gap-4 bg-white border border-gray-200 rounded-xl p-4 mb-6 shadow-sm">
          {productImage && (
            <img
              src={productImage}
              alt={product.name}
              className="w-16 h-16 object-cover rounded-lg border border-gray-200 flex-shrink-0"
            />
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-bold text-gray-800 truncate">{product.name}</h2>
              {!product.isActive && (
                <span className="text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full">Ẩn</span>
              )}
            </div>
            <div className="flex items-center gap-3 mt-1 flex-wrap text-sm text-gray-500">
              <span>{product.brand.name}</span>
              <span>·</span>
              <span className="font-medium text-blue-600">{catLabel}</span>
              <span>·</span>
              <span>
                {variants.length > 0
                  ? `${variants.length} biến thể • ${variants.reduce((acc, v) => acc + v.sizes.reduce((a, s) => a + s.quantity, 0), 0)} ${unit} tổng`
                  : "Chưa có biến thể"}
              </span>
            </div>
          </div>
          <button
            onClick={() => { setEditingVariant(null); setShowForm(true); }}
            className="flex-shrink-0 px-4 py-2 bg-gray-800 hover:bg-gray-900 text-white text-sm rounded-lg font-medium transition"
          >
            + Thêm biến thể
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b mb-5">
        <button
          onClick={() => setShowDeleted(false)}
          className={`px-4 py-2 font-medium transition border-b-2 -mb-px ${!showDeleted ? "text-blue-600 border-blue-600" : "text-gray-500 border-transparent hover:text-blue-600"}`}
        >
          Đang hoạt động ({variants.length})
        </button>
        <button
          onClick={() => setShowDeleted(true)}
          className={`px-4 py-2 font-medium transition border-b-2 -mb-px ${showDeleted ? "text-blue-600 border-blue-600" : "text-gray-500 border-transparent hover:text-blue-600"}`}
        >
          Đã xóa ({deletedVariants.length})
        </button>
      </div>

      {/* Variant list */}
      {loadingVariants ? (
        <div className="text-center text-gray-400 py-12">Đang tải biến thể...</div>
      ) : displayed.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-400 text-sm mb-4">
            {showDeleted ? "Không có biến thể đã xóa" : "Chưa có biến thể nào cho sản phẩm này"}
          </p>
          {!showDeleted && (
            <button
              onClick={() => { setEditingVariant(null); setShowForm(true); }}
              className="px-4 py-2 bg-gray-800 text-white text-sm rounded-lg hover:bg-gray-900 transition"
            >
              + Thêm biến thể đầu tiên
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {displayed.map((v) => {
            const totalQty = v.sizes.reduce((acc, s) => acc + s.quantity, 0);
            const mainImg = v.images?.find((i) => i.isMain) || v.images?.[0];

            return (
              <div
                key={v.id}
                className={`bg-white border rounded-xl p-4 shadow-sm flex flex-col gap-3 ${v.deletedAt ? "opacity-60 border-red-200" : "border-gray-200"}`}
              >
                {/* Top row: image + color + status */}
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
                        <span className="text-xs text-gray-600">Đang bán</span>
                      ) : v.deletedAt ? (
                        <span className="text-xs text-gray-600">Đã xóa</span>
                      ) : (
                        <span className="text-xs text-gray-600">Ẩn</span>
                      )}
                      <span className="text-xs text-gray-400">{totalQty} {unit}</span>
                    </div>
                  </div>
                </div>

                {/* Price row */}
                <div className="flex flex-wrap gap-4 text-xs text-gray-600 bg-gray-50 rounded-lg px-3 py-2">
                  <div>
                    Niêm yết: <span className="font-semibold text-gray-800">{v.price?.toLocaleString()}đ</span>
                  </div>
                  <div>
                    Giảm:{" "}
                    <span className={(v.percentDiscount ?? 0) > 0 ? "text-red-500 font-semibold" : "font-semibold text-gray-800"}>
                      {(v.percentDiscount ?? 0) > 0 ? `-${v.percentDiscount}%` : "0%"}
                    </span>
                  </div>
                  {v.priceFinal !== undefined && (
                    <div>
                      Bán: <span className="text-blue-600 font-semibold">{v.priceFinal.toLocaleString()}đ</span>
                    </div>
                  )}
                  {v.profit !== undefined && (
                    <div>
                      Lợi nhuận: <span className={`font-semibold ${v.profit >= 0 ? "text-green-600" : "text-red-500"}`}>{v.profit.toLocaleString()}đ</span>
                    </div>
                  )}
                </div>

                {/* Sizes */}
                <div>
                  <p className="text-xs text-gray-500 mb-1">Size & số lượng</p>
                  <div className="flex flex-wrap gap-1.5">
                    {v.sizes.map((s, i) => {
                      const sObj = typeof s.size === "object" ? s.size : null;
                      const label = sObj?.description || (sObj?.value ?? s.size);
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

                {/* Actions */}
                <div className="flex gap-2 flex-wrap pt-1 border-t border-gray-100">
                  {!v.deletedAt ? (
                    <>
                      <button
                        onClick={() => handleEdit(v)}
                        className="px-3 py-1 text-xs bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-md font-medium transition"
                      >
                        Cập nhật
                      </button>
                      <button
                        onClick={() => handleToggleStatus(v)}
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
                        onClick={() => handleDelete(v.id)}
                        className="px-3 py-1 text-xs bg-red-50 hover:bg-red-100 text-red-700 rounded-md font-medium transition ml-auto"
                      >
                        Xóa
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => handleRestore(v.id)}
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

      {/* Add / Edit Variant Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl relative shadow-xl max-h-[90vh] overflow-y-auto">
            <button
              className="absolute top-3 right-3 text-gray-400 hover:text-red-500 text-xl"
              onClick={() => { setShowForm(false); setEditingVariant(null); }}
            >
              ×
            </button>
            <h3 className="text-lg font-bold text-gray-800 mb-4">
              {editingVariant ? "Cập nhật biến thể" : "Thêm biến thể mới"}
            </h3>
            {/* Product info mini banner */}
            {product && (
              <div className="flex items-center gap-2 bg-blue-50 rounded-lg px-3 py-2 mb-4 text-sm text-blue-700">
                <span className="font-medium">{product.name}</span>
                <span className="text-blue-400">·</span>
                <span>{catLabel}</span>
              </div>
            )}
            <VariantForm
              editingVariant={toFormEditingValue(editingVariant)}
              onSuccess={handleFormSuccess}
              fixedProductId={productId}
              fixedCategoryType={product?.category?.type ?? null}
            />
          </div>
        </div>
      )}

      {/* Images Manager Modal */}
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
              images={variantImages}
              reloadImages={async () => {
                const res = await variantApi.getVariantById(showImageManager);
                const body = res.data as {
                  variant?: VariantAdmin;
                  data?: VariantAdmin;
                };
                const v = body.variant ?? body.data;
                const updatedImages = v?.images ?? [];
                setVariantImages(
                  updatedImages as NonNullable<VariantAdmin["images"]>,
                );
                fetchVariants();
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductVariantManager;
