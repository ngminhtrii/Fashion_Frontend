import React, { useEffect, useState } from "react";
import type { ProductSetDetail } from "../../../models/product-set.model";
import ProductComments from "../product/ProductComments";
import SizeGuideTable from "../product/SizeGuideTable";

type InfoTab = "description" | "reviews" | "sizes";

const ProductSetInfo: React.FC<{ set: ProductSetDetail }> = ({ set }) => {
  const [activeTab, setActiveTab] = useState<InfoTab>("description");
  const [selectedProductId, setSelectedProductId] = useState(
    set.items[0]?.productId || "",
  );
  const selectedProduct =
    set.items.find((item) => item.productId === selectedProductId) ||
    set.items[0];

  useEffect(() => {
    if (!set.items.some((item) => item.productId === selectedProductId)) {
      setSelectedProductId(set.items[0]?.productId || "");
    }
  }, [set.items, selectedProductId]);

  const tabs: Array<{ id: InfoTab; label: string }> = [
    { id: "description", label: "Mô tả" },
    { id: "reviews", label: "Đánh giá" },
    { id: "sizes", label: "Hướng dẫn chọn size" },
  ];

  return (
    <section className="mt-12 border-t border-slate-200 pt-8">
      <div
        role="tablist"
        aria-label="Thông tin SET đồ"
        className="flex gap-5 overflow-x-auto border-b border-slate-200"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            id={`product-set-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls="product-set-info-panel"
            onClick={() => setActiveTab(tab.id)}
            className={`shrink-0 border-b-2 px-1 pb-3 text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? "border-blue-600 text-blue-700"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div
        id="product-set-info-panel"
        role="tabpanel"
        aria-labelledby={`product-set-tab-${activeTab}`}
        className="py-6"
      >
        {activeTab === "description" ? (
          set.description ? (
            <p className="whitespace-pre-line text-sm leading-6 text-slate-700">
              {set.description}
            </p>
          ) : (
            <p className="text-sm text-slate-500">Chưa có mô tả cho set đồ.</p>
          )
        ) : null}

        {activeTab === "reviews" ? (
          <div>
            <label
              htmlFor="product-set-info-product"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Xem đánh giá của sản phẩm
            </label>
            <select
              id="product-set-info-product"
              value={selectedProduct?.productId || ""}
              onChange={(event) => setSelectedProductId(event.target.value)}
              className="mb-4 w-full max-w-md rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
            >
              {set.items.map((item) => (
                <option key={item.id} value={item.productId}>
                  {item.product?.name || item.productId}
                </option>
              ))}
            </select>
            <p className="mb-4 text-xs text-slate-500">
              Đánh giá được gắn với từng sản phẩm trong set.
            </p>
            {selectedProduct?.productId ? (
              <ProductComments productId={selectedProduct.productId} />
            ) : (
              <p className="text-sm text-slate-600">
                Không có thông tin sản phẩm để tải nội dung.
              </p>
            )}
          </div>
        ) : null}

        {activeTab === "sizes" ? (
          <SizeGuideTable />
        ) : null}
      </div>
    </section>
  );
};

export default ProductSetInfo;
