import React from "react";

interface OrderCardProps {
  name: string;
  quantity: number;
  price: number;
  image?: string;
  size?: string | number;
  sizeDescription?: string | null;
  color?: string | null;
  showTotal?: boolean;
}

function resolveSizeLabel(
  size?: string | number,
  sizeDescription?: string | null,
): string | null {
  if (size !== undefined && size !== null) {
    if (typeof size === "number") {
      if (!Number.isNaN(size) && size !== 0) return String(size);
    } else {
      const s = String(size).trim();
      if (s && s !== "0") return s;
    }
  }
  const desc = sizeDescription != null ? String(sizeDescription).trim() : "";
  return desc || null;
}

function resolveColorLabel(color?: string | null): string | null {
  if (color == null) return null;
  const c = String(color).trim();
  return c || null;
}

const OrderCard: React.FC<OrderCardProps> = ({
  name,
  quantity,
  price,
  image,
  size,
  sizeDescription,
  color,
  showTotal = true,
}) => {
  const sizeLabel = resolveSizeLabel(size, sizeDescription);
  const colorLabel = resolveColorLabel(color);
  const unitPrice = Number(price);
  const safeUnit = Number.isFinite(unitPrice) ? unitPrice : 0;

  return (
    <div className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow">
      <div className="w-16 h-16 bg-gray-200 flex items-center justify-center rounded-lg overflow-hidden flex-shrink-0">
        {image ? (
          <img src={image} alt={name} className="w-full h-full object-contain" />
        ) : (
          <span className="text-gray-400 text-xs">No image</span>
        )}
      </div>

      <div className="flex-1">
        <h4 className="font-medium text-gray-800 mb-1">{name}</h4>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-600 mb-2">
          <span className="flex items-center gap-1">
            <strong>Size:</strong>{" "}
            <span className={sizeLabel ? "text-gray-800" : "text-gray-400"}>
              {sizeLabel ?? "—"}
            </span>
          </span>
          <span className="flex items-center gap-1">
            <strong>Màu:</strong>{" "}
            <span className={colorLabel ? "text-gray-800" : "text-gray-400"}>
              {colorLabel ?? "—"}
            </span>
          </span>
          <span className="flex items-center gap-1">
            <strong>SL:</strong> {quantity}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">
            Đơn giá: {safeUnit.toLocaleString()}đ
          </span>
          {showTotal && (
            <span className="text-red-500 font-semibold">
              Tổng: {(safeUnit * quantity).toLocaleString()}đ
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderCard;
