import { useEffect, useMemo } from "react";
import { Button } from "antd";
import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import type { ReviewImage } from "../../../../models/review.model";

export const REVIEW_IMAGE_MAX_COUNT = 5;
const REVIEW_IMAGE_MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

type ReviewImageFieldProps = {
  existingImages?: ReviewImage[];
  removedImageIds?: string[];
  files: File[];
  onFilesChange: (files: File[]) => void;
  onRemoveExisting?: (imageId: string) => void;
  onError: (message: string) => void;
};

const ReviewImageField = ({
  existingImages = [],
  removedImageIds = [],
  files,
  onFilesChange,
  onRemoveExisting,
  onError,
}: ReviewImageFieldProps) => {
  const visibleExisting = existingImages.filter(
    (image) => !removedImageIds.includes(image.id),
  );
  const remainingSlots =
    REVIEW_IMAGE_MAX_COUNT - visibleExisting.length - files.length;

  const previews = useMemo(
    () => files.map((file) => ({ file, url: URL.createObjectURL(file) })),
    [files],
  );

  useEffect(() => {
    return () => {
      previews.forEach((preview) => URL.revokeObjectURL(preview.url));
    };
  }, [previews]);

  const handleSelect = (selected: FileList | null) => {
    if (!selected || selected.length === 0) return;
    const nextFiles = [...files];
    for (const file of Array.from(selected)) {
      if (visibleExisting.length + nextFiles.length >= REVIEW_IMAGE_MAX_COUNT) {
        onError(`Mỗi đánh giá chỉ được gửi tối đa ${REVIEW_IMAGE_MAX_COUNT} ảnh`);
        break;
      }
      if (!ALLOWED_TYPES.has(file.type)) {
        onError("Chỉ chấp nhận file ảnh JPG, JPEG, PNG hoặc WEBP");
        continue;
      }
      if (file.size > REVIEW_IMAGE_MAX_BYTES) {
        onError("Mỗi ảnh đánh giá không được vượt quá 5MB");
        continue;
      }
      nextFiles.push(file);
    }
    onFilesChange(nextFiles);
  };

  return (
    <div>
      <label className="mb-2 block text-sm font-medium">
        Ảnh sản phẩm{" "}
        <span className="font-normal text-gray-500">(không bắt buộc)</span>
      </label>
      <p className="mb-3 text-xs text-gray-500">
        Có thể gửi tối đa {REVIEW_IMAGE_MAX_COUNT} ảnh JPG, PNG hoặc WEBP, mỗi
        ảnh tối đa 5MB.
      </p>
      <div className="flex flex-wrap gap-2">
        {visibleExisting.map((image) => (
          <div
            key={image.id}
            className="relative h-20 w-20 overflow-hidden rounded-lg border border-gray-200"
          >
            <img
              src={image.url}
              alt="Ảnh đánh giá đã gửi"
              className="h-full w-full object-cover"
            />
            {onRemoveExisting ? (
              <Button
                type="text"
                size="small"
                danger
                icon={<DeleteOutlined />}
                className="absolute right-0 top-0 bg-white/90"
                onClick={() => onRemoveExisting(image.id)}
              />
            ) : null}
          </div>
        ))}
        {previews.map((preview, index) => (
          <div
            key={`${preview.file.name}-${index}`}
            className="relative h-20 w-20 overflow-hidden rounded-lg border border-gray-200"
          >
            <img
              src={preview.url}
              alt={preview.file.name}
              className="h-full w-full object-cover"
            />
            <Button
              type="text"
              size="small"
              danger
              icon={<DeleteOutlined />}
              className="absolute right-0 top-0 bg-white/90"
              onClick={() =>
                onFilesChange(files.filter((_, fileIndex) => fileIndex !== index))
              }
            />
          </div>
        ))}
        {remainingSlots > 0 ? (
          <label className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 text-gray-500 hover:border-blue-400 hover:text-blue-500">
            <PlusOutlined />
            <span className="mt-1 text-xs">Thêm ảnh</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="hidden"
              onChange={(event) => {
                handleSelect(event.target.files);
                event.target.value = "";
              }}
            />
          </label>
        ) : null}
      </div>
    </div>
  );
};

export default ReviewImageField;
