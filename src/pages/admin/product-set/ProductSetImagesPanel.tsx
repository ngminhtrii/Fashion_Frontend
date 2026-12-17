import React, { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useConfirm } from "../../../components/Admin/ConfirmDialog";
import { productSetApi } from "../../../repositories/product-set.repository";
import type {
  ProductSetImage,
  ProductSetItemDetail,
} from "../../../models/product-set.model";

type Props = {
  setId: string;
  items: ProductSetItemDetail[];
};

const ProductSetImagesPanel: React.FC<Props> = ({ setId, items }) => {
  const confirm = useConfirm();
  const [images, setImages] = useState<ProductSetImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [savingVisibility, setSavingVisibility] = useState(false);

  const productNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of items) {
      map.set(
        item.productId,
        item.product?.name || item.roleLabel || item.productId,
      );
    }
    return map;
  }, [items]);

  const loadImages = useCallback(async () => {
    setLoading(true);
    try {
      const list = await productSetApi.listImages(setId);
      setImages(list);
    } catch {
      setImages([]);
      toast.error("Không tải được ảnh");
    } finally {
      setLoading(false);
    }
  }, [setId]);

  const itemsKey = useMemo(
    () => items.map((item) => item.productId).join(","),
    [items],
  );

  useEffect(() => {
    void loadImages();
  }, [loadImages, itemsKey]);

  const uploads = useMemo(
    () => images.filter((img) => img.sourceType === "upload"),
    [images],
  );

  const linkedByProduct = useMemo(() => {
    const map = new Map<string, ProductSetImage[]>();
    for (const img of images) {
      if (img.sourceType === "upload" || !img.productId) continue;
      const list = map.get(img.productId) ?? [];
      list.push(img);
      map.set(img.productId, list);
    }
    return map;
  }, [images]);

  const handleUpload = async (files: FileList | null) => {
    if (!files?.length) return;
    const ok = await confirm({
      title: "Xác nhận thêm",
      message: `Tải lên ${files.length} ảnh SET đồ?`,
      confirmLabel: "Tải lên",
    });
    if (!ok) return;
    setUploading(true);
    try {
      const list = await productSetApi.uploadImages(setId, Array.from(files));
      setImages(list);
      toast.success("Đã tải ảnh lên");
    } catch {
      toast.error("Upload ảnh thất bại");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteUpload = async (imageId: string) => {
    const ok = await confirm({
      title: "Xác nhận xóa",
      message: "Bạn có chắc chắn muốn xóa ảnh này?",
      confirmLabel: "Xóa",
      tone: "danger",
    });
    if (!ok) return;
    try {
      const list = await productSetApi.deleteUploadImage(setId, imageId);
      setImages(list);
      toast.success("Đã xóa ảnh");
    } catch {
      toast.error("Xóa ảnh thất bại");
    }
  };

  const toggleVisible = (imageId: string, isVisible: boolean) => {
    setImages((prev) =>
      prev.map((img) => (img.id === imageId ? { ...img, isVisible } : img)),
    );
  };

  const saveVisibility = async () => {
    const ok = await confirm({
      title: "Xác nhận cập nhật",
      message: "Lưu trạng thái hiển thị ảnh?",
      confirmLabel: "Lưu",
    });
    if (!ok) return;
    setSavingVisibility(true);
    try {
      const list = await productSetApi.updateImageVisibility(
        setId,
        images.map((img) => ({ id: img.id, isVisible: img.isVisible })),
      );
      setImages(list);
      toast.success("Đã lưu");
    } catch {
      toast.error("Lưu thất bại");
    } finally {
      setSavingVisibility(false);
    }
  };

  const syncFromProducts = async () => {
    try {
      const list = await productSetApi.syncImagesFromProducts(setId);
      setImages(list);
      toast.success("Đã đồng bộ ảnh");
    } catch {
      toast.error("Đồng bộ ảnh thất bại");
    }
  };

  if (loading) {
    return <p className="text-sm text-slate-500">Đang tải ảnh...</p>;
  }

  return (
    <div className="space-y-5 rounded-xl border border-slate-200 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-900">Ảnh</h3>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void syncFromProducts()}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
          >
            Đồng bộ ảnh SP
          </button>
          <button
            type="button"
            disabled={savingVisibility}
            onClick={() => void saveVisibility()}
            className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50"
          >
            {savingVisibility ? "Đang lưu..." : "Lưu"}
          </button>
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-semibold text-slate-700">Ảnh upload</p>
        <label className="mb-3 flex cursor-pointer items-center justify-center rounded-xl border border-dashed border-slate-300 px-4 py-6 text-sm text-slate-700 hover:bg-slate-50">
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="hidden"
            disabled={uploading}
            onChange={(e) => {
              void handleUpload(e.target.files);
              e.target.value = "";
            }}
          />
          {uploading ? "Đang tải lên..." : "Chọn ảnh"}
        </label>

        {uploads.length > 0 ? (
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
            {uploads.map((img) => (
              <div
                key={img.id}
                className="relative overflow-hidden rounded-xl border border-slate-200"
              >
                <img
                  src={img.url}
                  alt=""
                  className="aspect-square w-full object-cover"
                />
                <label className="absolute left-2 top-2 flex items-center gap-1 rounded bg-white/90 px-1.5 py-0.5 text-[10px]">
                  <input
                    type="checkbox"
                    checked={img.isVisible}
                    onChange={(e) => toggleVisible(img.id, e.target.checked)}
                  />
                  Hiện
                </label>
                <button
                  type="button"
                  onClick={() => void handleDeleteUpload(img.id)}
                  className="absolute right-2 top-2 rounded bg-red-600 px-1.5 py-0.5 text-[10px] text-white"
                >
                  Xóa
                </button>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <div>
        <p className="mb-2 text-xs font-semibold text-slate-700">
          Ảnh từ sản phẩm
        </p>
        {linkedByProduct.size > 0 ? (
          <div className="space-y-4">
            {[...linkedByProduct.entries()].map(([productId, list]) => (
              <div key={productId}>
                <p className="mb-2 text-sm font-medium text-slate-800">
                  {productNameById.get(productId) || productId}
                </p>
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                  {list.map((img) => (
                    <label
                      key={img.id}
                      className={`relative cursor-pointer overflow-hidden rounded-xl border ${
                        img.isVisible
                          ? "border-slate-900 ring-2 ring-slate-900/20"
                          : "border-slate-200 opacity-70"
                      }`}
                    >
                      <img
                        src={img.url}
                        alt=""
                        className="aspect-square w-full object-cover"
                      />
                      <span className="absolute left-2 top-2 flex items-center gap-1 rounded bg-white/90 px-1.5 py-0.5 text-[10px]">
                        <input
                          type="checkbox"
                          checked={img.isVisible}
                          onChange={(e) =>
                            toggleVisible(img.id, e.target.checked)
                          }
                        />
                        Hiện
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default ProductSetImagesPanel;
