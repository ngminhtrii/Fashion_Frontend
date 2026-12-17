import React, { useEffect, useMemo, useState } from "react";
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
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 shadow-sm transition-colors focus:border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900/10";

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
  const [roleLabel, setRoleLabel] = useState("");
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
        roleLabel: item.roleLabel,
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
          roleLabel: roleLabel.trim() || null,
          isRequired: true,
          displayOrder: prev.items.length,
        },
      ],
    }));
    setSelectedProductId("");
    setRoleLabel("");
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]">
      <div className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 cursor-pointer rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
          aria-label="Đóng"
        >
          ×
        </button>
        <h2 className="mb-6 text-center text-xl font-bold text-slate-900">
          {currentSet ? "Cập nhật SET" : "Thêm SET"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700">
              Tên
            </label>
            <input
              required
              minLength={2}
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className={fieldClass}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700">
              Mô tả
            </label>
            <textarea
              value={form.description}
              onChange={(e) =>
                setForm((p) => ({ ...p, description: e.target.value }))
              }
              rows={3}
              className={fieldClass}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700">
              Trạng thái
            </label>
            <select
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

          <div className="rounded-xl border border-slate-200 p-4">
            <p className="mb-3 text-sm font-semibold text-slate-800">
              Sản phẩm ({form.items.length})
            </p>

            <div className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-[1fr_140px_auto]">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Sản phẩm
                </label>
                <select
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
                >
                  <option value="">Chọn sản phẩm</option>
                  {availableProducts.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Vai trò
                </label>
                <input
                  value={roleLabel}
                  onChange={(e) => setRoleLabel(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={addItem}
                  disabled={!selectedProductId}
                  className="h-10 cursor-pointer rounded-xl bg-slate-900 px-4 text-sm font-medium text-white disabled:opacity-40"
                >
                  Thêm
                </button>
              </div>
            </div>

            <ul className="space-y-2">
              {form.items.map((item) => {
                const product = productById.get(item.productId);
                return (
                  <li
                    key={item.productId}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2 text-sm"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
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
                          <p className="text-xs font-medium text-slate-500">
                            {product.brandName}
                          </p>
                        ) : null}
                        <div>
                          {item.roleLabel ? (
                            <span className="mr-2 rounded bg-slate-200 px-2 py-0.5 text-xs">
                              {item.roleLabel}
                            </span>
                          ) : null}
                          <span className="font-medium text-slate-900">
                            {product?.name || item.productId}
                          </span>
                        </div>
                        {product?.price != null && product.price > 0 ? (
                          <p className="text-xs font-semibold text-slate-700">
                            {product.price.toLocaleString("vi-VN")}đ
                          </p>
                        ) : null}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      className="shrink-0 cursor-pointer text-red-600 hover:underline"
                    >
                      Xóa
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {currentSet ? (
            <ProductSetImagesPanel
              setId={currentSet.id}
              items={currentSet.items || []}
            />
          ) : null}

          {error ? <p className="text-sm text-red-600">{error}</p> : null}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="cursor-pointer rounded-xl border border-slate-800/80 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-slate-800 disabled:opacity-50"
            >
              {loading ? "Đang lưu..." : currentSet ? "Lưu" : "Tạo"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductSetFormModal;
