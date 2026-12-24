import React, { useCallback, useEffect, useState } from "react";
import { useConfirm } from "../../../components/Admin/ConfirmDialog";
import { variantApi } from "../../../repositories/variant.repository";
import { productApi } from "../../../repositories/product.repository";
import { colorApi } from "../../../repositories/color.repository";
import { sizeApi } from "../../../repositories/size.repository";
import {
  categoryTypeLabel,
  unitForCategoryType,
  type CategoryType,
} from "../../../repositories/mock-admin-data.repository";
import { parseApiList } from "../../../utils/apiList";
import {
  clearZeroForReplacement,
  restoreClearedZero,
} from "../../../utils/number-input";

export interface VariantFormEditingValue {
  id?: string;
  productId?: string;
  product?: { id?: string } | string;
  color?:
    | string
    | {
        id?: string;
        name?: string;
        code?: string | null;
        type?: "solid" | "half";
        colors?: string[];
      };
  price?: number;
  costPrice?: number;
  percentDiscount?: number;
  sizes?: Array<{
    size?:
      | string
      | {
          id?: string;
          value?: string | number;
          description?: string;
          type?: CategoryType;
        };
    quantity: number;
  }>;
}

interface VariantFormProps {
  editingVariant: VariantFormEditingValue | null;
  onSuccess: () => void;
  onCancel?: () => void;
  fixedProductId?: string;
  fixedCategoryType?: string | null;
}

interface ProductOption {
  id: string;
  productId?: string | null;
  name: string;
  category: { id: string; name: string; slug?: string; type: string };
}

interface ColorOption {
  id: string;
  name: string;
  code?: string;
  type: "solid" | "half";
  colors?: string[];
}

interface SizeOption {
  id: string;
  value: string;
  description: string;
  type: CategoryType;
}

interface VariantFormSizeRow {
  size: string;
  quantity: string | number;
}

interface VariantFormState {
  product: string;
  color: string;
  price: string | number;
  costPrice: string | number;
  percentDiscount: string | number;
  sizes: VariantFormSizeRow[];
}

const emptyFormState = (product: string): VariantFormState => ({
  product,
  color: "",
  price: "",
  costPrice: "",
  percentDiscount: "",
  sizes: [{ size: "", quantity: "" }],
});

const mapFormToCreatePayload = (form: VariantFormState) => ({
  productId: form.product,
  colorId: form.color,
  price: Number(form.price || 0),
  costPrice: Number(form.costPrice || 0),
  percentDiscount: Number(form.percentDiscount || 0),
  sizes: (form.sizes || []).map((s) => ({
    sizeId: typeof s.size === "string" ? s.size : "",
    quantity: Number(s.quantity || 0),
  })),
});

const mapFormToUpdatePayload = (form: VariantFormState) => ({
  ...(form.color !== undefined && form.color !== ""
    ? { colorId: form.color }
    : {}),
  ...(form.price !== undefined && form.price !== ""
    ? { price: Number(form.price) }
    : {}),
  ...(form.costPrice !== undefined && form.costPrice !== ""
    ? { costPrice: Number(form.costPrice) }
    : {}),
  ...(form.percentDiscount !== undefined && form.percentDiscount !== ""
    ? { percentDiscount: Number(form.percentDiscount) }
    : {}),
  ...(Array.isArray(form.sizes) && form.sizes.length > 0
    ? {
        sizes: form.sizes.map((s) => ({
          sizeId: typeof s.size === "string" ? s.size : "",
          quantity: Number(s.quantity || 0),
        })),
      }
    : {}),
});

function readListPayload<T>(payload: unknown): T[] {
  return parseApiList<T>(payload);
}

function findProductOption(
  products: ProductOption[],
  productId: string,
): ProductOption | undefined {
  return products.find(
    (p) => p.id === productId || p.productId === productId,
  );
}

const fieldClass =
  "block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-none transition-colors placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400";

const plainNumberClass =
  `${fieldClass} [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`;

const labelClass = "mb-1.5 block text-sm font-medium text-slate-700";

function colorBackground(color: ColorOption) {
  if (color.type === "solid") return color.code || "#e5e7eb";
  const stops = color.colors?.filter(Boolean);
  if (!stops?.length) return "#e5e7eb";
  return `linear-gradient(90deg, ${stops.join(", ")})`;
}

const VariantForm: React.FC<VariantFormProps> = ({
  editingVariant,
  onSuccess,
  onCancel,
  fixedProductId,
  fixedCategoryType,
}) => {
  const [form, setForm] = useState<VariantFormState>(() =>
    emptyFormState(fixedProductId || ""),
  );

  const [products, setProducts] = useState<ProductOption[]>([]);
  const [colors, setColors] = useState<ColorOption[]>([]);
  const [filteredSizes, setFilteredSizes] = useState<SizeOption[]>([]);
  const [selectedCategoryType, setSelectedCategoryType] = useState<string | null>(
    null,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const confirm = useConfirm();
  const [sizeLoadError, setSizeLoadError] = useState<string | null>(null);

  const price = Number(form.price) || 0;
  const costPrice = Number(form.costPrice) || 0;
  const pctDiscount = Number(form.percentDiscount) || 0;
  const priceFinal = Math.round(price * (1 - pctDiscount / 100));
  const profit = priceFinal - costPrice;

  useEffect(() => {
    productApi
      .getAll({ limit: 100 })
      .then((res) => setProducts(readListPayload<ProductOption>(res.data)));
    colorApi
      .getAll()
      .then((res) => setColors(readListPayload<ColorOption>(res.data)));
  }, []);

  const fetchSizesForCategory = useCallback(async (
    categoryType: string,
  ): Promise<SizeOption[]> => {
    try {
      const byTypeRes = await sizeApi.getByType(categoryType);
      const list = parseApiList<SizeOption>(byTypeRes.data);
      if (list.length > 0) return list;
    } catch {
      // fall through
    }
    try {
      const allRes = await sizeApi.getAll({
        type: categoryType as CategoryType,
        limit: 100,
      });
      return parseApiList<SizeOption>(allRes.data);
    } catch {
      return [];
    }
  }, []);

  const applyCategoryTypeForSizes = useCallback((rawType: string | null | undefined) => {
    const trimmed = rawType?.trim();
    if (!trimmed) {
      setSelectedCategoryType(null);
      setFilteredSizes([]);
      setSizeLoadError(null);
      return null;
    }

    setSelectedCategoryType(trimmed);
    setFilteredSizes([]);
    setSizeLoadError(null);

    void fetchSizesForCategory(trimmed).then((list) => {
      if (list.length > 0) {
        setFilteredSizes(list);
        setSizeLoadError(null);
        return;
      }
      setSizeLoadError(
        `Chưa có size nào có type "${trimmed}". Thêm size cùng type tại trang Kích thước, hoặc sửa category.type trong DB cho khớp.`,
      );
    });

    return trimmed;
  }, [fetchSizesForCategory]);

  useEffect(() => {
    if (!fixedProductId || editingVariant) return;

    const matched = findProductOption(products, fixedProductId);

    setForm((prev) => ({ ...prev, product: fixedProductId }));

    const rawType = fixedCategoryType ?? matched?.category?.type ?? null;
    if (rawType) {
      applyCategoryTypeForSizes(rawType);
      return;
    }

    let cancelled = false;
    productApi.getDetailById(fixedProductId).then((res) => {
      if (cancelled) return;
      const p = (res.data as { product?: ProductOption }).product;
      if (p?.category?.type) {
        applyCategoryTypeForSizes(p.category.type);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [fixedProductId, products, editingVariant, fixedCategoryType, applyCategoryTypeForSizes]);

  useEffect(() => {
    if (editingVariant) {
      const productId =
        typeof editingVariant.product === "string"
          ? editingVariant.product
          : editingVariant.product?.id ||
            editingVariant.productId;
      const colorId =
        typeof editingVariant.color === "string"
          ? editingVariant.color
          : editingVariant.color?.id || "";
      const matchedProduct = productId
        ? findProductOption(products, String(productId))
        : undefined;
      if (matchedProduct?.category?.type) {
        applyCategoryTypeForSizes(matchedProduct.category.type);
      } else {
        const firstSize = editingVariant.sizes?.[0]?.size;
        const rawFromSize =
          typeof firstSize === "object" && firstSize?.type
            ? String(firstSize.type)
            : undefined;
        applyCategoryTypeForSizes(fixedCategoryType ?? rawFromSize ?? null);
      }
      setForm({
        product: String(productId ?? ""),
        color: colorId,
        price: editingVariant.price ?? "",
        costPrice: editingVariant.costPrice ?? "",
        percentDiscount: editingVariant.percentDiscount ?? "",
        sizes: editingVariant.sizes?.map((s) => ({
          size:
            typeof s.size === "string"
              ? s.size
              : (s.size?.id ?? ""),
          quantity: s.quantity,
        })) || [{ size: "", quantity: "" }],
      });
    } else {
      setForm(emptyFormState(fixedProductId || ""));
      if (!fixedProductId) {
        setSelectedCategoryType(null);
        setFilteredSizes([]);
      } else if (fixedCategoryType) {
        applyCategoryTypeForSizes(fixedCategoryType);
      }
    }
    setError(null);
  }, [editingVariant, products, fixedProductId, fixedCategoryType, applyCategoryTypeForSizes]);

  const handleProductChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const productId = e.target.value;
    setForm((prev) => ({
      ...prev,
      product: productId,
      sizes: [{ size: "", quantity: "" }],
    }));
    const matched = findProductOption(products, productId);
    if (matched?.category?.type) {
      applyCategoryTypeForSizes(matched.category.type);
    } else {
      setSelectedCategoryType(null);
      setFilteredSizes([]);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
    idx?: number,
  ) => {
    const { name, value } = e.target;
    if (name.startsWith("sizes.") && typeof idx === "number") {
      const field = name.split(".")[1];
      if (field !== "size" && field !== "quantity") return;
      setForm((prev) => {
        const sizes = prev.sizes.map((row, i) =>
          i === idx ? { ...row, [field]: value } : row,
        );
        return { ...prev, sizes };
      });
    } else if (
      name === "product" ||
      name === "color" ||
      name === "price" ||
      name === "costPrice" ||
      name === "percentDiscount"
    ) {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const isVariantNumberField = (
    name: string,
  ): name is "price" | "costPrice" | "percentDiscount" =>
    name === "price" || name === "costPrice" || name === "percentDiscount";

  const setNumericFieldValue = (
    name: string,
    value: string,
    idx?: number,
  ) => {
    if (name === "sizes.quantity" && typeof idx === "number") {
      setForm((prev) => ({
        ...prev,
        sizes: prev.sizes.map((row, i) =>
          i === idx ? { ...row, quantity: value } : row,
        ),
      }));
      return;
    }
    if (!isVariantNumberField(name)) return;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleNumberFocus = (
    e: React.FocusEvent<HTMLInputElement>,
    idx?: number,
  ) => {
    const { name } = e.currentTarget;
    clearZeroForReplacement(e, () => setNumericFieldValue(name, "", idx));
  };

  const handleNumberBlur = (
    e: React.FocusEvent<HTMLInputElement>,
    idx?: number,
  ) => {
    const { name } = e.currentTarget;
    restoreClearedZero(e, () => setNumericFieldValue(name, "0", idx));
  };

  const handleAddSize = () => {
    setForm((prev) => ({
      ...prev,
      sizes: [...prev.sizes, { size: "", quantity: "" }],
    }));
  };

  const handleRemoveSize = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      sizes: prev.sizes.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.product) {
      setError("Vui lòng chọn sản phẩm trước khi thêm biến thể.");
      return;
    }
    if (!form.color) {
      setError("Vui lòng chọn màu sắc.");
      return;
    }
    const hasInvalidSize = (form.sizes || []).some((s) => !s.size);
    if (hasInvalidSize) {
      setError("Vui lòng chọn đầy đủ kích thước cho từng dòng.");
      return;
    }
    if (editingVariant && !editingVariant.id) {
      setError("Không xác định được biến thể để cập nhật.");
      return;
    }

    const ok = await confirm({
      title: editingVariant ? "Xác nhận cập nhật" : "Xác nhận thêm",
      message: editingVariant
        ? "Lưu thay đổi biến thể này?"
        : "Thêm biến thể này?",
      confirmLabel: editingVariant ? "Lưu" : "Thêm",
    });
    if (!ok) return;

    setLoading(true);
    try {
      if (editingVariant) {
        await variantApi.updateVariant(
          editingVariant.id ?? "",
          mapFormToUpdatePayload(form),
        );
      } else {
        await variantApi.createVariant(mapFormToCreatePayload(form));
      }
      onSuccess();
      setForm(emptyFormState(fixedProductId || ""));
      if (!fixedProductId) {
        setSelectedCategoryType(null);
        setFilteredSizes([]);
      }
    } catch {
      setError("Có lỗi xảy ra, vui lòng thử lại!");
    } finally {
      setLoading(false);
    }
  };

  const unitLabel = unitForCategoryType(selectedCategoryType);
  const selectedColor = colors.find((color) => color.id === form.color);
  const money = (value: number) => `${value.toLocaleString("vi-VN")}đ`;
  const margin =
    priceFinal > 0 ? ((profit / priceFinal) * 100).toFixed(1) : null;

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {!fixedProductId && (
        <div>
          <label className={labelClass} htmlFor="variant-product">
            Sản phẩm
          </label>
          <select
            id="variant-product"
            name="product"
            value={form.product}
            onChange={handleProductChange}
            required
            className={fieldClass}
          >
            <option value="">Chọn sản phẩm</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({categoryTypeLabel(p.category.type)})
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label className={labelClass} htmlFor="variant-color">
          Màu sắc
        </label>
        <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-1.5">
          <span
            className="h-7 w-7 shrink-0 rounded-full border border-slate-200"
            style={{
              background: selectedColor
                ? colorBackground(selectedColor)
                : "#f8fafc",
            }}
            aria-hidden
          />
          <select
            id="variant-color"
            name="color"
            value={form.color}
            onChange={handleChange}
            required
            className="min-w-0 flex-1 border-0 bg-transparent py-1 text-sm text-slate-800 outline-none focus:ring-0"
          >
            <option value="">Chọn màu</option>
            {colors.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <section className="rounded-xl border border-slate-200">
        <div className="border-b border-slate-200 px-4 py-3">
          <h4 className="text-sm font-semibold text-slate-800">Giá</h4>
        </div>
        <div className="grid gap-3 p-4 sm:grid-cols-3">
          <div>
            <label className={labelClass} htmlFor="variant-price">
              Giá niêm yết
            </label>
            <div className="flex items-center gap-2">
              <input
                id="variant-price"
                name="price"
                value={form.price}
                onChange={handleChange}
                onFocus={handleNumberFocus}
                onBlur={handleNumberBlur}
                type="number"
                min="0"
                required
                className={plainNumberClass}
              />
              <span className="shrink-0 text-xs text-slate-400">đ</span>
            </div>
          </div>
          <div>
            <label className={labelClass} htmlFor="variant-cost">
              Giá vốn
            </label>
            <div className="flex items-center gap-2">
              <input
                id="variant-cost"
                name="costPrice"
                value={form.costPrice}
                onChange={handleChange}
                onFocus={handleNumberFocus}
                onBlur={handleNumberBlur}
                type="number"
                min="0"
                className={plainNumberClass}
              />
              <span className="shrink-0 text-xs text-slate-400">đ</span>
            </div>
          </div>
          <div>
            <label className={labelClass} htmlFor="variant-discount">
              Giảm giá
            </label>
            <div className="flex items-center gap-2">
              <input
                id="variant-discount"
                name="percentDiscount"
                value={form.percentDiscount}
                onChange={handleChange}
                onFocus={handleNumberFocus}
                onBlur={handleNumberBlur}
                type="number"
                min="0"
                max="100"
                className={plainNumberClass}
              />
              <span className="shrink-0 text-xs text-slate-400">%</span>
            </div>
          </div>
        </div>
        {price > 0 && (
          <div className="grid grid-cols-1 gap-px border-t border-slate-200 bg-slate-200 text-sm sm:grid-cols-3">
            <div className="bg-slate-50 px-4 py-3">
              <p className="text-xs text-slate-500">Giá bán</p>
              <p className="mt-0.5 font-medium text-slate-900">
                {money(priceFinal)}
              </p>
            </div>
            <div className="bg-slate-50 px-4 py-3">
              <p className="text-xs text-slate-500">Lợi nhuận</p>
              <p
                className={`mt-0.5 font-medium ${
                  profit >= 0 ? "text-slate-900" : "text-red-600"
                }`}
              >
                {money(profit)}
              </p>
            </div>
            <div className="bg-slate-50 px-4 py-3">
              <p className="text-xs text-slate-500">Biên</p>
              <p className="mt-0.5 font-medium text-slate-900">
                {costPrice > 0 && margin != null ? `${margin}%` : "—"}
              </p>
            </div>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-slate-200">
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
          <div>
            <h4 className="text-sm font-semibold text-slate-800">
              Size và số lượng
            </h4>
          </div>
          <button
            type="button"
            onClick={handleAddSize}
            className="shrink-0 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
          >
            Thêm size
          </button>
        </div>

        <div className="space-y-3 p-4">
          {form.product && sizeLoadError && (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
              {sizeLoadError}
            </p>
          )}
          {form.product && !sizeLoadError && filteredSizes.length === 0 && (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
              Chưa có size cho loại sản phẩm này. Thêm size cùng loại tại trang
              Kích thước.
            </p>
          )}

          {form.sizes.map((s, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end"
            >
              <div>
                <label
                  className="mb-1 block text-xs font-medium text-slate-500"
                  htmlFor={`variant-size-${idx}`}
                >
                  Size
                </label>
                <select
                  id={`variant-size-${idx}`}
                  name="sizes.size"
                  value={s.size}
                  onChange={(e) => handleChange(e, idx)}
                  className={fieldClass}
                  required
                  disabled={!form.product}
                >
                  <option value="">Chọn size</option>
                  {filteredSizes.map((sz) => (
                    <option key={sz.id} value={sz.id}>
                      {sz.value}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  className="mb-1 block text-xs font-medium text-slate-500"
                  htmlFor={`variant-qty-${idx}`}
                >
                  Số lượng ({unitLabel})
                </label>
                <input
                  id={`variant-qty-${idx}`}
                  name="sizes.quantity"
                  value={s.quantity}
                  onChange={(e) => handleChange(e, idx)}
                  onFocus={(e) => handleNumberFocus(e, idx)}
                  onBlur={(e) => handleNumberBlur(e, idx)}
                  type="number"
                  min="0"
                  className={fieldClass}
                  required
                />
              </div>
              {form.sizes.length > 1 ? (
                <button
                  type="button"
                  onClick={() => handleRemoveSize(idx)}
                  className="h-[38px] rounded-md px-2 text-sm text-slate-500 hover:text-slate-900"
                >
                  Xóa
                </button>
              ) : (
                <span className="hidden h-[38px] sm:block" aria-hidden />
              )}
            </div>
          ))}
        </div>
      </section>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            Hủy
          </button>
        )}
        <button
          type="submit"
          disabled={loading}
          className="rounded-md border border-slate-900 bg-slate-900 px-3 py-1.5 text-sm text-white hover:bg-slate-800 disabled:opacity-60"
        >
          {loading ? "Đang lưu..." : editingVariant ? "Lưu thay đổi" : "Thêm biến thể"}
        </button>
      </div>
    </form>
  );
};

export default VariantForm;
