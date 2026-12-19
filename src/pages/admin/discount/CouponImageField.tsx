import { useEffect, useState } from "react";

type CouponImageFieldProps = {
  id: string;
  currentUrl?: string | null;
  file: File | null;
  onChange: (file: File | null) => void;
};

const labelClass = "mb-1.5 block text-sm font-medium text-slate-700";

export default function CouponImageField({
  id,
  currentUrl,
  file,
  onChange,
}: CouponImageFieldProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    currentUrl?.trim() || null,
  );

  useEffect(() => {
    if (!file) {
      setPreviewUrl(currentUrl?.trim() || null);
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file, currentUrl]);

  return (
    <div>
      <label className={labelClass} htmlFor={id}>
        Ảnh mã giảm giá
      </label>
      <p className="mb-2 text-xs text-slate-500">
        Ảnh nằm bên trái thẻ voucher. Nên dùng ảnh chiến dịch, tỷ lệ gần vuông.
      </p>
      {previewUrl ? (
        <div className="mb-3 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
          <img
            src={previewUrl}
            alt="Xem trước ảnh mã giảm giá"
            className="h-36 w-full object-cover"
          />
        </div>
      ) : (
        <div className="mb-3 flex h-36 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-500">
          Chưa có ảnh, cửa hàng sẽ hiện mặt vé mặc định
        </div>
      )}
      <input
        id={id}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => onChange(e.target.files?.[0] ?? null)}
        className="block w-full text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-slate-900 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white hover:file:bg-slate-800"
      />
    </div>
  );
}
