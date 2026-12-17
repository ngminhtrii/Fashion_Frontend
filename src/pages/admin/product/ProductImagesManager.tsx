import { useState, useEffect } from "react";
import { useConfirm } from "../../../components/Admin/ConfirmDialog";
import {
  uploadProductImages,
  removeProductImages,
  setProductMainImage,
  reorderProductImages,
} from "../../../repositories/image.repository";

interface ProductImageItem {
  _id?: string;
  id?: string;
  url: string;
  isMain: boolean;
}

interface ProductImagesManagerProps {
  productId: string;
  images: ProductImageItem[];
  reloadImages: () => void;
}

const ProductImagesManager = ({
  productId,
  images,
  reloadImages,
}: ProductImagesManagerProps) => {
  const confirm = useConfirm();
  const [selectedFiles, setSelectedFiles] = useState<FileList | null>(null);
  const [localImages, setLocalImages] = useState(images);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setLocalImages(images);
  }, [images]);

  const getImageId = (image: ProductImageItem): string =>
    image._id || image.id || "";

  const handleUpload = async () => {
    if (!selectedFiles || selectedFiles.length === 0) {
      alert("Vui lòng chọn ít nhất một ảnh!");
      return;
    }
    const ok = await confirm({
      title: "Xác nhận thêm",
      message: `Tải lên ${selectedFiles.length} ảnh sản phẩm?`,
      confirmLabel: "Tải lên",
    });
    if (!ok) return;
    try {
      setIsSubmitting(true);
      const formData = new FormData();
      Array.from(selectedFiles).forEach((file) => {
        formData.append("images", file);
      });
      await uploadProductImages(productId, formData);
      setSelectedFiles(null);
      reloadImages();
    } catch (error) {
      alert("Tải ảnh thất bại, vui lòng thử lại.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRemove = async (imageId: string) => {
    const ok = await confirm({
      title: "Xác nhận xóa",
      message: "Bạn có chắc chắn muốn xóa ảnh này?",
      confirmLabel: "Xóa",
      tone: "danger",
    });
    if (!ok) return;
    try {
      setIsSubmitting(true);
      await removeProductImages(productId, [imageId]);
      reloadImages();
    } catch (error) {
      alert("Xóa ảnh thất bại, vui lòng thử lại.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSetMain = async (imageId: string) => {
    const ok = await confirm({
      title: "Xác nhận cập nhật",
      message: "Đặt ảnh này làm ảnh chính?",
      confirmLabel: "Đặt ảnh chính",
    });
    if (!ok) return;
    try {
      setIsSubmitting(true);
      await setProductMainImage(productId, imageId);
      reloadImages();
    } catch (error) {
      alert("Đặt ảnh chính thất bại, vui lòng thử lại.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Đổi vị trí ảnh trong localImages
  const moveImage = (from: number, to: number) => {
    if (to < 0 || to >= localImages.length) return;
    const updated = [...localImages];
    const [moved] = updated.splice(from, 1);
    updated.splice(to, 0, moved);
    setLocalImages(updated);
  };

  const handleReorder = async () => {
    const ok = await confirm({
      title: "Xác nhận cập nhật",
      message: "Lưu thứ tự ảnh sản phẩm?",
      confirmLabel: "Lưu",
    });
    if (!ok) return;
    const imageOrders = localImages
      .map((img: ProductImageItem, idx: number) => ({
        _id: getImageId(img),
        displayOrder: idx,
      }))
      .filter((item) => item._id);
    try {
      setIsSubmitting(true);
      await reorderProductImages(productId, imageOrders);
      reloadImages();
    } catch (error) {
      alert("Lưu thứ tự ảnh thất bại, vui lòng thử lại.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const hasPendingFiles = !!selectedFiles && selectedFiles.length > 0;

  return (
    <div className="w-full max-w-5xl rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm">
      <div className="mb-5 flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-xl font-semibold tracking-tight">
            Quản Lý Ảnh Sản Phẩm
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Sắp xếp thứ tự hiển thị, chọn ảnh chính và xóa ảnh không còn sử
            dụng.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
          <span className="font-medium text-slate-700">Tổng ảnh:</span>
          <span className="rounded-md bg-white px-2 py-0.5 font-semibold text-blue-700">
            {localImages.length}
          </span>
        </div>
      </div>

      <div className="mb-6 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <input
            type="file"
            accept="image/*"
            name="images"
            multiple
            onChange={(e) => setSelectedFiles(e.target.files)}
            className="block w-full cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-slate-900 file:px-3 file:py-1.5 file:text-white hover:border-slate-400"
          />
          <button
            onClick={handleUpload}
            disabled={!hasPendingFiles || isSubmitting}
            className="min-w-[160px] cursor-pointer rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {isSubmitting ? "Đang xử lý..." : "Tải ảnh lên"}
          </button>
        </div>
        <p className="mt-2 text-xs text-slate-500">
          Hỗ trợ chọn nhiều ảnh cùng lúc. Ảnh đầu tiên trong danh sách thường
          nên là ảnh nổi bật.
        </p>
      </div>

      {localImages.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-10 text-center">
          <p className="text-sm font-medium text-slate-700">
            Chưa có ảnh nào cho sản phẩm này
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Hãy tải ảnh lên để hiển thị sản phẩm đẹp hơn trên trang bán hàng.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {localImages.map((img: ProductImageItem, idx: number) => (
            <div
              key={getImageId(img) || `${img.url}-${idx}`}
              className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white p-2 shadow-sm transition-shadow duration-200 hover:shadow-md"
            >
              <div className="relative">
                <img
                  src={img.url}
                  alt={`Ảnh sản phẩm ${idx + 1}`}
                  className="h-32 w-full rounded-lg border border-slate-200 object-cover sm:h-36"
                />
                {img.isMain && (
                  <span className="absolute left-2 top-2 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                    Ảnh chính
                  </span>
                )}
              </div>

              <div className="mt-2 flex items-center justify-between">
                <span className="text-xs font-medium text-slate-600">
                  Vị trí #{idx + 1}
                </span>
                <div className="flex gap-1">
                  <button
                    disabled={idx === 0 || isSubmitting}
                    className="rounded-md border border-slate-300 px-2 py-1 text-xs text-slate-700 transition-colors duration-200 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                    onClick={() => moveImage(idx, idx - 1)}
                    title="Đưa lên"
                  >
                    ↑
                  </button>
                  <button
                    disabled={idx === localImages.length - 1 || isSubmitting}
                    className="rounded-md border border-slate-300 px-2 py-1 text-xs text-slate-700 transition-colors duration-200 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                    onClick={() => moveImage(idx, idx + 1)}
                    title="Đưa xuống"
                  >
                    ↓
                  </button>
                </div>
              </div>

              <div className="mt-2 flex gap-2">
                <button
                  className="flex-1 cursor-pointer rounded-md bg-rose-100 px-2 py-1.5 text-xs font-medium text-rose-700 transition-colors duration-200 hover:bg-rose-200 disabled:cursor-not-allowed disabled:opacity-50"
                  onClick={() => {
                    const imageId = getImageId(img);
                    if (!imageId) {
                      alert("Không xác định được ảnh để xóa.");
                      return;
                    }
                    handleRemove(imageId);
                  }}
                  disabled={isSubmitting}
                >
                  Xóa
                </button>
                {!img.isMain && (
                  <button
                    className="flex-1 cursor-pointer rounded-md bg-amber-100 px-2 py-1.5 text-xs font-medium text-amber-700 transition-colors duration-200 hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-50"
                    onClick={() => {
                      const imageId = getImageId(img);
                      if (!imageId) {
                        alert("Không xác định được ảnh để đặt chính.");
                        return;
                      }
                      handleSetMain(imageId);
                    }}
                    disabled={isSubmitting}
                  >
                    Đặt chính
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 flex justify-end">
        <button
          className="cursor-pointer rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          onClick={handleReorder}
          disabled={localImages.length < 2 || isSubmitting}
        >
          {isSubmitting ? "Đang lưu..." : "Lưu thứ tự ảnh"}
        </button>
      </div>
    </div>
  );
};

export default ProductImagesManager;
