import React from "react";
import { Link } from "react-router-dom";
import { FREE_SHIPPING_MIN_ORDER } from "../../../utils/shipping-fee";

interface Brand {
  id: string;
  name: string;
  logo?:
    | {
        url: string;
      }
    | string;
}

interface Category {
  id: string;
  name: string;
}

interface Color {
  id: string;
  name: string;
  code: string;
  type: "solid" | "gradient";
  colors?: string[];
}

interface Size {
  id: string;
  value: string | number;
  description?: string;
}

interface Gender {
  id: string;
  name: string;
}

interface PriceRange {
  min: number;
  max: number;
}

interface ProductAttributes {
  genders?: Gender[];
  colors?: Color[];
  sizes?: Size[];
  priceRange?: PriceRange;
  inventoryMatrix?: {
    summary?: {
      total: number;
    };
  };
}

interface Product {
  id: string;
  name: string;
  description?: string;
  category?: Category;
  brand?: Brand;
  stockStatus?: "in_stock" | "low_stock" | "out_of_stock";
  totalQuantity?: number;
  rating?: number;
  numReviews?: number;
}

interface ProductInfoProps {
  product: Product;
  attributes?: ProductAttributes;
}

const ProductInfo: React.FC<ProductInfoProps> = ({ product, attributes }) => {
  // Tính số lượng tồn kho
  const getTotalInventory = () => {
    if (attributes?.inventoryMatrix?.summary?.total) {
      return attributes.inventoryMatrix.summary.total;
    }
    return product.totalQuantity || 0;
  };
  // Tạo mảng các kích thước đã sắp xếp
  const getSortedSizes = (): Size[] => {
    if (!attributes?.sizes) return [];
    return [...attributes.sizes].sort((a: Size, b: Size) => {
      if (typeof a.value === "number" && typeof b.value === "number") {
        return a.value - b.value;
      }
      return String(a.value).localeCompare(String(b.value));
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold border-b pb-2 mb-2">
          Mô tả sản phẩm
        </h3>
        <p className="text-gray-700 whitespace-pre-line">
          {product.description}
        </p>
      </div>

      <div>
        <h3 className="text-lg font-semibold border-b pb-2 mb-2">
          Thông tin chi tiết
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex">
              <span className="w-36 text-gray-600">Danh mục:</span>
              <span className="font-medium">{product.category?.name}</span>
            </div>
            <div className="flex">
              <span className="w-36 text-gray-600">Thương hiệu:</span>
              <div className="flex items-center">
                {product.brand?.logo ? (
                  <img
                    src={
                      typeof product.brand.logo === "string"
                        ? product.brand.logo
                        : product.brand.logo.url
                    }
                    alt={product.brand.name}
                    className="h-6 mr-2 object-contain"
                  />
                ) : null}
                <span className="font-medium">{product.brand?.name}</span>
              </div>
            </div>

            <div className="flex">
              <span className="w-36 text-gray-600">Trạng thái:</span>
              <span
                className={`font-medium ${
                  product.stockStatus === "in_stock"
                    ? "text-green-600"
                    : product.stockStatus === "low_stock"
                      ? "text-orange-600"
                      : "text-red-600"
                }`}
              >
                {product.stockStatus === "in_stock"
                  ? "Còn hàng"
                  : product.stockStatus === "low_stock"
                    ? "Sắp hết hàng"
                    : "Hết hàng"}
              </span>
            </div>

            <div className="flex">
              <span className="w-36 text-gray-600">Tổng số lượng:</span>
              <span className="font-medium">{getTotalInventory()}</span>
            </div>
          </div>

          {attributes && (
            <div className="space-y-2">
              {" "}
              <div className="flex flex-col">
                <span className="text-gray-600 mb-1">Giới tính:</span>
                <div className="flex flex-wrap gap-1">
                  {attributes.genders?.map((g: Gender) => (
                    <span
                      key={g.id}
                      className="inline-block px-2 py-1 bg-gray-100 rounded-md text-sm"
                    >
                      {g.name}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-gray-600 mb-1">Khoảng giá:</span>
                <span className="font-medium">
                  {attributes.priceRange?.min?.toLocaleString()} đ
                  {attributes.priceRange?.max !== attributes.priceRange?.min &&
                    ` - ${attributes.priceRange?.max?.toLocaleString()} đ`}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-gray-600 mb-1">Màu sắc có sẵn:</span>
                <div className="flex flex-wrap gap-2">
                  {attributes.colors?.map((color: Color) => (
                    <div key={color.id} className="flex items-center gap-1">
                      {color.type === "solid" ? (
                        <div
                          className="w-4 h-4 rounded-full border"
                          style={{ backgroundColor: color.code }}
                        />
                      ) : (
                        <div className="w-4 h-4 rounded-full border relative overflow-hidden">
                          <div
                            style={{
                              backgroundColor: color.colors?.[0] || "#fff",
                              width: "100%",
                              height: "100%",
                              position: "absolute",
                              left: 0,
                              top: 0,
                              clipPath: "inset(0 50% 0 0)",
                            }}
                          />
                          <div
                            style={{
                              backgroundColor: color.colors?.[1] || "#fff",
                              width: "100%",
                              height: "100%",
                              position: "absolute",
                              right: 0,
                              top: 0,
                              clipPath: "inset(0 0 0 50%)",
                            }}
                          />
                        </div>
                      )}
                      <span className="text-sm">{color.name}</span>
                    </div>
                  ))}
                </div>
              </div>{" "}
              <div className="flex flex-col">
                <span className="text-gray-600 mb-1">Kích thước có sẵn:</span>
                <div className="flex flex-wrap gap-1">
                  {getSortedSizes().map((size: Size) => (
                    <div key={size.id} className="relative group inline-block">
                      <span className="inline-block px-2 py-1 bg-gray-100 rounded-md text-sm cursor-help">
                        {size.value}
                      </span>
                      {size.description && (
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 w-max z-10 pointer-events-none">
                          {size.description}
                          <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-800"></div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Thông tin thêm */}
      <div>
        <h3 className="text-lg font-semibold border-b pb-2 mb-2">
          Chính sách bảo hành
        </h3>
        <ul className="list-disc pl-5 space-y-1 text-gray-700">
          <li>
            Đổi hàng trong vòng 07 ngày nếu sản phẩm còn nguyên tem mác.{" "}
            <Link to="/returns" className="underline">
              Xem chính sách đổi hàng
            </Link>
          </li>
          <li>Hỗ trợ đổi size một lần cho quần áo theo chính sách cửa hàng</li>
          <li>
            Miễn phí vận chuyển với đơn hàng từ{" "}
            {FREE_SHIPPING_MIN_ORDER.toLocaleString("vi-VN")}đ
          </li>
        </ul>
      </div>

      {/* Bảng kích thước */}
      <div>
        <h3 className="text-lg font-semibold border-b pb-2 mb-2">
          Bảng kích thước
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-gray-300 text-sm">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-gray-300 px-2 py-2">Size</th>
                <th className="border border-gray-300 px-2 py-2">
                  Vòng ngực (cm)
                </th>
                <th className="border border-gray-300 px-2 py-2">
                  Vòng eo (cm)
                </th>
                <th className="border border-gray-300 px-2 py-2">
                  Vòng mông (cm)
                </th>
                <th className="border border-gray-300 px-2 py-2">
                  Chiều cao gợi ý
                </th>
                <th className="border border-gray-300 px-2 py-2">
                  Cân nặng gợi ý
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-gray-300 px-2 py-2 text-center">
                  S
                </td>
                <td className="border border-gray-300 px-2 py-2 text-center">
                  82 - 86
                </td>
                <td className="border border-gray-300 px-2 py-2 text-center">
                  62 - 66
                </td>
                <td className="border border-gray-300 px-2 py-2 text-center">
                  86 - 90
                </td>
                <td className="border border-gray-300 px-2 py-2 text-center">
                  155 - 162 cm
                </td>
                <td className="border border-gray-300 px-2 py-2 text-center">
                  42 - 48 kg
                </td>
              </tr>
              <tr>
                <td className="border border-gray-300 px-2 py-2 text-center">
                  M
                </td>
                <td className="border border-gray-300 px-2 py-2 text-center">
                  86 - 90
                </td>
                <td className="border border-gray-300 px-2 py-2 text-center">
                  66 - 70
                </td>
                <td className="border border-gray-300 px-2 py-2 text-center">
                  90 - 94
                </td>
                <td className="border border-gray-300 px-2 py-2 text-center">
                  160 - 167 cm
                </td>
                <td className="border border-gray-300 px-2 py-2 text-center">
                  48 - 54 kg
                </td>
              </tr>
              <tr>
                <td className="border border-gray-300 px-2 py-2 text-center">
                  L
                </td>
                <td className="border border-gray-300 px-2 py-2 text-center">
                  90 - 95
                </td>
                <td className="border border-gray-300 px-2 py-2 text-center">
                  70 - 76
                </td>
                <td className="border border-gray-300 px-2 py-2 text-center">
                  94 - 100
                </td>
                <td className="border border-gray-300 px-2 py-2 text-center">
                  165 - 172 cm
                </td>
                <td className="border border-gray-300 px-2 py-2 text-center">
                  54 - 62 kg
                </td>
              </tr>
              <tr>
                <td className="border border-gray-300 px-2 py-2 text-center">
                  XL
                </td>
                <td className="border border-gray-300 px-2 py-2 text-center">
                  95 - 100
                </td>
                <td className="border border-gray-300 px-2 py-2 text-center">
                  76 - 82
                </td>
                <td className="border border-gray-300 px-2 py-2 text-center">
                  100 - 106
                </td>
                <td className="border border-gray-300 px-2 py-2 text-center">
                  170 - 178 cm
                </td>
                <td className="border border-gray-300 px-2 py-2 text-center">
                  62 - 70 kg
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ProductInfo;
