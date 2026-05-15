import React, { useEffect, useState } from "react";
import { variantApi } from "../../../repositories/variant.repository";
import { productApi } from "../../../repositories/product.repository";
import { colorApi } from "../../../repositories/color.repository";
import { sizeApi } from "../../../repositories/size.repository";
import {
  CATEGORY_TYPE_LABELS,
  UNIT_BY_CATEGORY_TYPE,
  type CategoryType,
} from "../../../repositories/mock-admin-data.repository";
import { parseApiList } from "../../../utils/apiList";
import {
  categoryTypeLabel,
  resolveSizeCategoryType,
  type CategoryTypeHints,
} from "../../../utils/categoryType";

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
  fixedProductId?: string;
  fixedCategoryType?: string | null;
  fixedCategoryName?: string | null;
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
  value: number;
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

const VariantForm: React.FC<VariantFormProps> = ({
  editingVariant,
  onSuccess,
  fixedProductId,
  fixedCategoryType,
  fixedCategoryName,
}) => {
  const [form, setForm] = useState<VariantFormState>(() =>
    emptyFormState(fixedProductId || ""),
  );

  const [products, setProducts] = useState<ProductOption[]>([]);
  const [colors, setColors] = useState<ColorOption[]>([]);
  const [filteredSizes, setFilteredSizes] = useState<SizeOption[]>([]);
  const [selectedCategoryType, setSelectedCategoryType] =
    useState<CategoryType | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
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

  const fetchSizesForCategory = async (
    rawType: string,
    hints?: CategoryTypeHints,
  ): Promise<SizeOption[]> => {
    const resolved = resolveSizeCategoryType(rawType, hints);
    const apiType = resolved ?? rawType.trim();

    try {
      const byTypeRes = await sizeApi.getByType(apiType);
      const list = parseApiList<SizeOption>(byTypeRes.data);
      if (list.length > 0) return list;
    } catch {
      // fall through to getAll
    }

    if (resolved) {
      try {
        const allRes = await sizeApi.getAll({ type: resolved, limit: 500 });
        return parseApiList<SizeOption>(allRes.data);
      } catch {
        return [];
      }
    }

    return [];
  };

  const applyCategoryTypeForSizes = (
    rawType: string | null | undefined,
    hints?: CategoryTypeHints,
  ) => {
    const trimmed = rawType?.trim();
    if (!trimmed) {
      setSelectedCategoryType(null);
      setFilteredSizes([]);
      setSizeLoadError(null);
      return null;
    }

    const catType = resolveSizeCategoryType(trimmed, hints);
    setSelectedCategoryType(catType);
    setFilteredSizes([]);
    setSizeLoadError(null);

    void fetchSizesForCategory(trimmed, hints).then((list) => {
      if (list.length > 0) {
        setFilteredSizes(list);
        setSizeLoadError(null);
        return;
      }
      if (!catType) {
        setSizeLoadError(
          `Loại danh mục "${trimmed}" chưa map được sang size. Hãy dùng clothing, footwear, headwear, bag hoặc belt.`,
        );
      } else {
        setSizeLoadError(
          `Chưa có size cho loại ${CATEGORY_TYPE_LABELS[catType]}. Thêm size tại trang Kích thước.`,
        );
      }
    });

    return catType;
  };

  useEffect(() => {
    if (!fixedProductId || editingVariant) return;

    const matched = findProductOption(products, fixedProductId);
    const hints: CategoryTypeHints = {
      name: fixedCategoryName ?? matched?.category?.name,
      slug: matched?.category?.slug,
    };

    setForm((prev) => ({ ...prev, product: fixedProductId }));

    const rawType = fixedCategoryType ?? matched?.category?.type ?? null;
    if (rawType) {
      applyCategoryTypeForSizes(rawType, hints);
      return;
    }

    if (matched) return;

    let cancelled = false;
    productApi.getDetailById(fixedProductId).then((res) => {
      if (cancelled) return;
      const p = (res.data as { product?: ProductOption }).product;
      if (p?.category?.type) {
        applyCategoryTypeForSizes(p.category.type, {
          name: p.category.name,
          slug: (p.category as { slug?: string }).slug,
        });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [
    fixedProductId,
    products,
    editingVariant,
    fixedCategoryType,
    fixedCategoryName,
  ]);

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
      const hints: CategoryTypeHints | undefined = matchedProduct?.category
        ? { name: matchedProduct.category.name }
        : undefined;
      if (matchedProduct?.category?.type) {
        applyCategoryTypeForSizes(matchedProduct.category.type, hints);
      } else {
        const firstSize = editingVariant.sizes?.[0]?.size;
        const rawFromSize =
          typeof firstSize === "object" && firstSize?.type
            ? String(firstSize.type)
            : undefined;
        applyCategoryTypeForSizes(fixedCategoryType ?? rawFromSize ?? null, {
          name: fixedCategoryName ?? hints?.name,
          slug: hints?.slug,
        });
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
        applyCategoryTypeForSizes(fixedCategoryType, {
          name: fixedCategoryName ?? undefined,
        });
      }
    }
    setError(null);
  }, [
    editingVariant,
    products,
    fixedProductId,
    fixedCategoryType,
    fixedCategoryName,
  ]);

  const handleProductChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const productId = e.target.value;
    setForm((prev) => ({
      ...prev,
      product: productId,
      sizes: [{ size: "", quantity: "" }],
    }));
    const matched = findProductOption(products, productId);
    if (matched?.category?.type) {
      applyCategoryTypeForSizes(matched.category.type, {
        name: matched.category.name,
      });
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
    setLoading(true);
    setError(null);
    try {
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

      if (editingVariant) {
        const variantKey = editingVariant.id ?? "";
        if (!variantKey) {
          setError("Không xác định được biến thể để cập nhật.");
          return;
        }
        await variantApi.updateVariant(variantKey, mapFormToUpdatePayload(form));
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

  const unitLabel = selectedCategoryType
    ? UNIT_BY_CATEGORY_TYPE[selectedCategoryType]
    : "cái";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Sản phẩm */}
      {!fixedProductId && (
        <div>
          <label className="block text-sm font-medium text-black">
            Sản phẩm
          </label>
          <select
            name="product"
            value={form.product}
            onChange={handleProductChange}
            required
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm sm:text-sm"
          >
            <option value="">-- Chọn sản phẩm --</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({categoryTypeLabel(p.category.type)})
              </option>
            ))}
          </select>
          {selectedCategoryType && (
            <p className="text-xs text-blue-600 mt-1">
              Danh mục:{" "}
              <strong>{CATEGORY_TYPE_LABELS[selectedCategoryType]}</strong> —
              chỉ hiển thị size phù hợp ({filteredSizes.length} size)
            </p>
          )}
        </div>
      )}
      {fixedProductId && selectedCategoryType && (
        <p className="text-xs text-blue-600 bg-blue-50 px-3 py-2 rounded-md">
          Danh mục:{" "}
          <strong>{CATEGORY_TYPE_LABELS[selectedCategoryType]}</strong> — chỉ
          hiển thị {filteredSizes.length} size phù hợp
        </p>
      )}

      {/* Màu sắc */}
      <div>
        <label className="block text-sm font-medium text-black">Màu sắc</label>
        <div className="flex items-center gap-3 mt-1">
          <select
            name="color"
            value={form.color}
            onChange={handleChange}
            required
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm sm:text-sm"
          >
            <option value="">-- Chọn màu --</option>
            {colors.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {form.color &&
            (() => {
              const c = colors.find((x) => x.id === form.color);
              if (!c) return null;
              const bg =
                c.type === "solid"
                  ? c.code
                  : `linear-gradient(90deg, ${(c.colors || []).join(", ")})`;
              return (
                <span
                  className="w-7 h-7 rounded-full border border-gray-300 flex-shrink-0"
                  style={{ background: bg }}
                  title={c.name}
                />
              );
            })()}
        </div>
      </div>

      {/* Giá */}
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="block text-sm font-medium text-black">
            Giá niêm yết
          </label>
          <input
            name="price"
            value={form.price}
            onChange={handleChange}
            type="number"
            required
            placeholder="VD: 299000"
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm sm:text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-black">
            Giá vốn
          </label>
          <input
            name="costPrice"
            value={form.costPrice}
            onChange={handleChange}
            type="number"
            placeholder="VD: 150000"
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm sm:text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-black">
            % Giảm giá
          </label>
          <input
            name="percentDiscount"
            value={form.percentDiscount}
            onChange={handleChange}
            type="number"
            min="0"
            max="100"
            placeholder="VD: 10"
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm sm:text-sm"
          />
        </div>
      </div>

      {/* Preview giá */}
      {price > 0 && (
        <div className="bg-gray-50 rounded-md px-4 py-2 text-sm flex gap-6 flex-wrap">
          <span>
            Giá bán:{" "}
            <strong className="text-blue-600">
              {priceFinal.toLocaleString()}đ
            </strong>
          </span>
          <span>
            Lợi nhuận:{" "}
            <strong className={profit >= 0 ? "text-green-600" : "text-red-600"}>
              {profit.toLocaleString()}đ
            </strong>
          </span>
          {costPrice > 0 && price > 0 && (
            <span>
              Biên lợi nhuận:{" "}
              <strong>{((profit / priceFinal) * 100).toFixed(1)}%</strong>
            </span>
          )}
        </div>
      )}

      {/* Sizes */}
      <div>
        <label className="block text-sm font-medium text-black mb-1">
          Size & Số lượng ({unitLabel})
          {!form.product && (
            <span className="text-gray-400 ml-1">— chọn sản phẩm trước</span>
          )}
        </label>
        {form.product && sizeLoadError && (
          <p className="text-xs text-orange-500 mb-2">{sizeLoadError}</p>
        )}
        {form.product && !sizeLoadError && filteredSizes.length === 0 && (
          <p className="text-xs text-orange-500 mb-2">
            Chưa có size nào cho loại sản phẩm này. Hãy thêm size tại trang Kích
            Thước trước.
          </p>
        )}
        <div className="space-y-2">
          {form.sizes.map((s, idx) => (
            <div key={idx} className="flex gap-2">
              <select
                name="sizes.size"
                value={s.size}
                onChange={(e) => handleChange(e, idx)}
                className="block w-1/2 px-3 py-2 border border-gray-300 rounded-md shadow-sm sm:text-sm"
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
              <input
                name="sizes.quantity"
                value={s.quantity}
                onChange={(e) => handleChange(e, idx)}
                placeholder={`Số lượng (${unitLabel})`}
                type="number"
                min="0"
                className="block w-1/2 px-3 py-2 border border-gray-300 rounded-md shadow-sm sm:text-sm"
                required
              />
              {form.sizes.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveSize(idx)}
                  className="bg-red-400 hover:bg-red-500 text-white px-2 rounded text-sm"
                  title="Xóa size"
                >
                  ×
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={handleAddSize}
            className="mt-1 bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-sm transition"
          >
            + Thêm size
          </button>
        </div>
      </div>

      {error && <div className="text-red-500 text-sm">{error}</div>}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition duration-300"
        >
          {loading
            ? "Đang lưu..."
            : editingVariant
              ? "Cập nhật"
              : "Thêm Biến Thể"}
        </button>
      </div>
    </form>
  );
};

export default VariantForm;
