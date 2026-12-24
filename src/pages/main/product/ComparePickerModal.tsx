import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import CompareProductSearch from "./CompareProductSearch";
import {
  buildComparePath,
  type CompareCandidate,
} from "../../../models/product-compare.model";

interface CompareAnchor {
  slug: string;
  name: string;
  imageUrl?: string | null;
  categoryType: string;
}

interface ComparePickerModalProps {
  anchor: CompareAnchor;
  onClose: () => void;
}

const ComparePickerModal: React.FC<ComparePickerModalProps> = ({
  anchor,
  onClose,
}) => {
  const navigate = useNavigate();
  const [picked, setPicked] = useState<CompareCandidate[]>([]);

  const excludeSlugs = [anchor.slug, ...picked.map((item) => item.slug)];

  const addProduct = (product: CompareCandidate) => {
    setPicked((current) =>
      current.some((item) => item.slug === product.slug) || current.length >= 2
        ? current
        : [...current, product],
    );
  };

  const compareNow = () => {
    navigate(buildComparePath([anchor.slug, ...picked.map((item) => item.slug)]));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">So sánh sản phẩm</h2>
            <p className="mt-1 text-sm text-slate-500">
              Chỉ thêm sản phẩm loại {anchor.categoryType}. Tối đa 3 sản phẩm.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100"
            aria-label="Đóng"
          >
            ×
          </button>
        </div>

        <div className="mb-4 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
          <img
            src={anchor.imageUrl || "/placeholder.jpg"}
            alt=""
            className="h-14 w-14 rounded-lg bg-slate-50 object-contain p-1"
          />
          <div>
            <p className="text-sm font-semibold text-slate-900">{anchor.name}</p>
            <p className="text-xs text-slate-500">Sản phẩm gốc</p>
          </div>
        </div>

        {picked.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-2">
            {picked.map((product) => (
              <button
                key={product.slug}
                type="button"
                onClick={() =>
                  setPicked((current) =>
                    current.filter((item) => item.slug !== product.slug),
                  )
                }
                className="rounded-full bg-slate-900 px-3 py-1 text-xs text-white"
              >
                {product.name} ×
              </button>
            ))}
          </div>
        )}

        {picked.length < 2 && (
          <CompareProductSearch
            categoryType={anchor.categoryType}
            excludeSlugs={excludeSlugs}
            onPick={addProduct}
          />
        )}

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={compareNow}
            disabled={picked.length === 0}
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
          >
            So sánh ngay
          </button>
        </div>
      </div>
    </div>
  );
};

export default ComparePickerModal;
