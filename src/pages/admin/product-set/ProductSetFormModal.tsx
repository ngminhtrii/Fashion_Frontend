import React, { useEffect, useMemo, useState } from "react";
import { HiOutlineXMark } from "react-icons/hi2";
import { useConfirm } from "../../../components/Admin/ConfirmDialog";
import { productApi } from "../../../repositories/product.repository";
import { productSetApi } from "../../../repositories/product-set.repository";
import { parseApiList } from "../../../utils/apiList";
import type { Product } from "../../../models/product.model";
import type { ProductSetDetail } from "../../../models/product-set.model";
import { PRODUCT_SET_SALE_STATUS_OPTIONS } from "../../../constants/product-set-status";
import {
  emptySetForm,
  type ProductOption,
  type SetFormState,
} from "./product-set-form.types";
import ProductSetImagesPanel from "./ProductSetImagesPanel";

type Props = {
  editing: ProductSetDetail | null;
  onClose: () => void;
  onSuccess: () => void;
};

const fieldClass =
  "block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-none transition-colors focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10";

const labelClass = "mb-1.5 block text-sm font-medium text-slate-700";

const ProductSetFormModal: React.FC<Props> = ({
  editing,
  onClose,
  onSuccess,
}) => {
  const [form, setForm] = useState<SetFormState>(emptySetForm());
  const [currentSet, setCurrentSet] = useState<ProductSetDetail | null>(
    editing,
  );
  const [productOptions, setProductOptions] = useState<ProductOption[]>([]);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const confirm = useConfirm();

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const res = await productApi.getAll({ limit: 200 });
        const list = parseApiList<Product>(res.data);
        setProductOptions(
          list
            .map((p) => {
              const min =
                p.variantSummary?.priceRange?.min ??
                p.priceRange?.min ??
                p.price ??
                null;
              return {
                id: p.id || p.productId || "",
                name: p.name,
                slug: p.slug,
                mainImage: p.mainImage || p.images?.[0]?.url,
                brandName: p.brand?.name,
                categoryName: p.category?.name,
                price: typeof min === "number" ? min : undefined,
              };
            })
            .filter((p) => p.id),
        );
      } catch {
        setProductOptions([]);
      }
    };
    void loadProducts();
  }, []);

  useEffect(() => {
    setCurrentSet(editing);
    if (!editing) {
      setForm(emptySetForm());
      return;
    }
    setForm({
      name: editing.name,
      description: editing.description || "",
      saleStatus:
        editing.saleStatus || (editing.isActive ? "selling" : "paused"),
      displayOrder: editing.displayOrder,
      items: editing.items.map((item, index) => ({
        productId: item.productId,
        defaultVariantId: item.defaultVariantId,
        isRequired: item.isRequired,
        displayOrder: item.displayOrder ?? index,
      })),
    });
  }, [editing]);

  const selectedIds = useMemo(
    () => new Set(form.items.map((i) => i.productId)),
    [form.items],
  );

  const availableProducts = useMemo(
    () => productOptions.filter((p) => !selectedIds.has(p.id)),
    [productOptions, selectedIds],
  );

  const productById = useMemo(() => {
    const map = new Map(productOptions.map((p) => [p.id, p]));
    return map;
  }, [productOptions]);

  const addItem = () => {
    if (!selectedProductId) return;
    setForm((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          productId: selectedProductId,
          isRequired: true,
          displayOrder: prev.items.length,
        },
      ],
    }));
    setSelectedProductId("");
  };

  const removeItem = (productId: string) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items
        .filter((i) => i.productId !== productId)
        .map((i, index) => ({ ...i, displayOrder: index })),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (form.items.length < 2) {
      setError("Set cần ít nhất 2 sản phẩm");
      return;
    }

    const ok = await confirm({
      title: currentSet ? "Xác nhận cập nhật" : "Xác nhận thêm",
      message: currentSet
        ? `Lưu thay đổi SET đồ "${form.name.trim() || currentSet.name}"?`
        : `Thêm SET đồ "${form.name.trim() || "này"}"?`,
      confirmLabel: currentSet ? "Lưu" : "Thêm",
    });
    if (!ok) return;

    setLoading(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim() || null,
        saleStatus: form.saleStatus,
        displayOrder: form.displayOrder,
        items: form.items,
      };

      if (currentSet) {
        const updated = await productSetApi.update(currentSet.id, payload);
        if (updated) setCurrentSet(updated);
        onSuccess();
      } else {
        const created = await productSetApi.create(payload);
        if (created) setCurrentSet(created);
        onSuccess();
      }
    } catch (err: unknown) {
      const message =
        typeof err === "object" &&
        err &&
        "response" in err &&
        typeof (err as { response?: { data?: { message?: string } } }).response
          ?.data?.message === "string"
          ? (err as { response: { data: { message: string } } }).response.data
              .message
          : "Lưu SET đồ thất bại";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-set-form-title"
        className="flex max-h-[min(92vh,820px)] w-full max-w-3xl min-h-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-900 shadow-xl"
      >
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <h2
              id="product-set-form-title"
              className="text-sm font-semibold text-slate-800"
            >
              {currentSet ? "Cập nhật SET đồ" : "Thêm SET đồ"}
            </h2>
            {currentSet ? (
              <p className="mt-0.5 truncate text-sm text-slate-500">
                {currentSet.name}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            aria-label="Đóng"
          >
            <HiOutlineXMark className="h-5 w-5" aria-hidden />
          </button>
        </header>

        <form
          onSubmit={handleSubmit}
          className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5"
        >
          <div className="space-y-5">
            <div>
              <label className={labelClass} htmlFor="product-set-name">
                Tên
              </label>
              <input
                id="product-set-name"
                required
                minLength={2}
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
                className={fieldClass}
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="product-set-description">
                Mô tả
              </label>
              <textarea
                id="product-set-description"
                value={form.description}
                onChange={(e) =>
                  setForm((p) => ({ ...p, description: e.target.value }))
                }
                rows={4}
                className={`${fieldClass} resize-y`}
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="product-set-status">
                Trạng thái
              </label>
              <select
                id="product-set-status"
                value={form.saleStatus}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    saleStatus: e.target.value as SetFormState["saleStatus"],
                  }))
                }
                className={fieldClass}
              >
                {PRODUCT_SET_SALE_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <section className="rounded-xl border border-slate-200">
              <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
                <h3 className="text-sm font-semibold text-slate-800">
                  Sản phẩm
                </h3>
                <span className="text-xs text-slate-500">
                  {form.items.length} món
                </span>
              </div>

              <div className="space-y-3 p-4">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
                  <div>
                    <label
                      className="mb-1 block text-xs font-medium text-slate-500"
                      htmlFor="product-set-item"
                    >
                      Sản phẩm
                    </label>
                    <select
                      id="product-set-item"
                      value={selectedProductId}
                      onChange={(e) => setSelectedProductId(e.target.value)}
                      className={fieldClass}
                    >
                      <option value="">Chọn sản phẩm</option>
                      {availableProducts.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.categoryName ? `${p.categoryName} · ` : ""}
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={addItem}
                    disabled={!selectedProductId}
                    className="h-[38px] rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                  >
                    Thêm
                  </button>
                </div>

                {form.items.length > 0 ? (
                  <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200">
                    {form.items.map((item) => {
                      const product = productById.get(item.productId);
                      return (
                        <li
                          key={item.productId}
                          className="flex items-center justify-between gap-3 px-3 py-2 text-sm"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="h-10 w-10 shrink-0 overflow-hidden rounded-md border border-slate-200 bg-slate-100">
                              {product?.mainImage ? (
                                <img
                                  src={product.mainImage}
                                  alt=""
                                  className="h-full w-full object-cover"
                                />
                              ) : null}
                            </div>
                            <div className="min-w-0">
                              {product?.brandName ? (
                                <p className="truncate text-xs text-slate-500">
                                  {product.brandName}
                                </p>
                              ) : null}
                              <p className="truncate font-medium text-slate-900">
                                {product?.name || item.productId}
                              </p>
                              {product?.price != null && product.price > 0 ? (
                                <p className="text-xs text-slate-600">
                                  {product.price.toLocaleString("vi-VN")}đ
                                </p>
                              ) : null}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(item.productId)}
                            className="shrink-0 rounded-md px-2 py-1 text-sm text-slate-500 hover:text-slate-900"
                          >
                            Xóa
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
              </div>
            </section>

            {currentSet ? (
              <ProductSetImagesPanel
                setId={currentSet.id}
                items={currentSet.items || []}
              />
            ) : null}

            {error ? (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            ) : null}
          </div>

          <div className="mt-5 flex justify-end gap-2 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-md border border-slate-900 bg-slate-900 px-3 py-1.5 text-sm text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {loading
                ? "Đang lưu..."
                : currentSet
                  ? "Lưu thay đổi"
                  : "Thêm SET đồ"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductSetFormModal;
