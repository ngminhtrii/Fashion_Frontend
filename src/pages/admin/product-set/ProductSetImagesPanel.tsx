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
      const productName = item.product?.name || item.productId;
      const categoryName = item.product?.category?.name;
      map.set(
        item.productId,
        categoryName ? `${categoryName} · ${productName}` : productName,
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
      if (img.sourceType !== "variant" || !img.productId) continue;
      const list = map.get(img.productId) ?? [];
      list.push(img);
      map.set(img.productId, list);
    }
    return map;
  }, [images]);

  const handleUpload = async (files: File[]) => {
    if (!files.length) return;
    const ok = await confirm({
      title: "Xác nhận thêm",
      message: `Tải lên ${files.length} ảnh SET đồ?`,
      confirmLabel: "Tải lên",
    });
    if (!ok) return;
    setUploading(true);
    try {
      const list = await productSetApi.uploadImages(setId, files);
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
    <section className="rounded-xl border border-slate-200">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
        <h3 className="text-sm font-semibold text-slate-800">Ảnh</h3>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void syncFromProducts()}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
          >
            Đồng bộ ảnh SP
          </button>
          <button
            type="button"
            disabled={savingVisibility}
            onClick={() => void saveVisibility()}
            className="rounded-md border border-slate-900 bg-slate-900 px-3 py-1.5 text-sm text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {savingVisibility ? "Đang lưu..." : "Lưu hiển thị"}
          </button>
        </div>
      </div>

      <div className="space-y-5 p-4">
      <div>
        <p className="mb-2 text-xs font-medium text-slate-500">Ảnh upload</p>
        <label className="mb-3 block cursor-pointer">
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            disabled={uploading}
            onChange={(e) => {
              const files = Array.from(e.target.files ?? []);
              void handleUpload(files);
              e.target.value = "";
            }}
            className="block w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-sm file:text-slate-700 hover:border-slate-300 disabled:opacity-60"
          />
          {uploading ? (
            <span className="mt-1 block text-xs text-slate-500">
              Đang tải lên...
            </span>
          ) : null}
        </label>

        {uploads.length > 0 ? (
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
            {uploads.map((img) => (
              <div
                key={img.id}
                className="overflow-hidden rounded-lg border border-slate-200 bg-white"
              >
                <img
                  src={img.url}
                  alt=""
                  className="aspect-square w-full object-cover"
                />
                <div className="flex items-center justify-between gap-2 px-2 py-1.5">
                  <label className="flex items-center gap-1.5 text-xs text-slate-600">
                    <input
                      type="checkbox"
                      checked={img.isVisible}
                      onChange={(e) => toggleVisible(img.id, e.target.checked)}
                      className="h-3.5 w-3.5 rounded border-slate-300 text-slate-900"
                    />
                    Hiện
                  </label>
                  <button
                    type="button"
                    onClick={() => void handleDeleteUpload(img.id)}
                    className="text-xs text-slate-500 hover:text-slate-900"
                  >
                    Xóa
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <div>
        <p className="mb-2 text-xs font-medium text-slate-500">
          Ảnh từ variant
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
                      className={`cursor-pointer overflow-hidden rounded-lg border bg-white ${
                        img.isVisible
                          ? "border-slate-400"
                          : "border-slate-200 opacity-70"
                      }`}
                    >
                      <img
                        src={img.url}
                        alt=""
                        className="aspect-square w-full object-cover"
                      />
                      <span className="flex items-center gap-1.5 px-2 py-1.5 text-xs text-slate-600">
                        <input
                          type="checkbox"
                          checked={img.isVisible}
                          onChange={(e) =>
                            toggleVisible(img.id, e.target.checked)
                          }
                          className="h-3.5 w-3.5 rounded border-slate-300 text-slate-900"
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
    </section>
  );
};

export default ProductSetImagesPanel;
