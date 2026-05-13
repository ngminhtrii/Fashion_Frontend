import React, { useEffect, useState } from "react";
import { useParams, useLocation } from "react-router-dom";
import { toast } from "react-hot-toast";
import ProductDetail from "./ProductDetail";
import {
  Product as ServiceProduct,
  ProductListApiResponse,
} from "../../../repositories/product.repository";
import { productPublicService } from "../../../repositories/product.repository";

interface Product {
  id: string;
  name: string;
  description: string;
  category?: {
    id: string;
    name: string;
  };
  brand?: {
    id: string;
    name: string;
  };
  stockStatus: "in_stock" | "low_stock" | "out_of_stock";
  totalQuantity?: number;
  rating?: number;
  numReviews?: number;
  images?: Array<{
    url: string;
    alt?: string;
    isMain?: boolean;
    public_id?: string;
    displayOrder?: number;
  }>;
  slug?: string;
  mainImage?: string;
  price?: number;
  variants?: string[] | unknown[];
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
  priceRange?: {
    min: number | null;
    max: number | null;
    isSinglePrice?: boolean;
  };
  originalPrice?: number;
  averageRating?: number;
  reviewCount?: number;
  isNew?: boolean;
  salePercentage?: number;
  discountPercent?: number;
  hasDiscount?: boolean;
  maxDiscountPercent?: number;
  variantSummary?: {
    priceRange?: {
      min: number | null;
      max: number | null;
      isSinglePrice?: boolean;
    };
  };
}

type ServiceProductImage = NonNullable<ServiceProduct["images"]>[number] & {
  publicId?: string;
  public_id?: string;
};

type ServiceProductWithIdFields = ServiceProduct & {
  id?: string;
  _id?: string;
  category?: (ServiceProduct["category"] & { id?: string; _id?: string }) | undefined;
  brand?: (ServiceProduct["brand"] & { id?: string; _id?: string }) | undefined;
  images?: ServiceProductImage[];
};

const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  const [product, setProduct] = useState<Product | null>(null);
  const [similarProducts, setSimilarProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Add effect to scroll to top when component mounts or slug changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug, location.pathname]);

  // Helper function to convert service product to local product
  const convertServiceProductToLocal = (
    serviceProduct: ServiceProductWithIdFields,
  ): Product => {
    const normalizedId = serviceProduct.id || serviceProduct._id || "";
    const normalizedCategory = serviceProduct.category
      ? {
          id: serviceProduct.category.id || serviceProduct.category._id || "",
          name: serviceProduct.category?.name || "Chưa phân loại",
        }
      : undefined;
    const normalizedBrand = serviceProduct.brand
      ? {
          id: serviceProduct.brand.id || serviceProduct.brand._id || "",
          name: serviceProduct.brand?.name || "Chưa có thương hiệu",
        }
      : undefined;

    return {
      id: normalizedId,
      name: serviceProduct.name,
      description: serviceProduct.description || "",
      category: normalizedCategory,
      brand: normalizedBrand,
      stockStatus: serviceProduct.stockStatus,
      totalQuantity: serviceProduct.totalQuantity,
      rating: serviceProduct.rating,
      numReviews: serviceProduct.numReviews,
      images: (serviceProduct.images || []).map((image) => {
        const imageWithOptionalPublicId = image as ServiceProductImage;
        return {
          ...imageWithOptionalPublicId,
          public_id:
            imageWithOptionalPublicId.public_id ||
            imageWithOptionalPublicId.publicId,
        };
      }),
      slug: serviceProduct.slug,
      mainImage: serviceProduct.mainImage,
      price: serviceProduct.price,
      variants: serviceProduct.variants,
      isActive: serviceProduct.isActive,
      createdAt: serviceProduct.createdAt,
      updatedAt: serviceProduct.updatedAt,
      priceRange: serviceProduct.priceRange,
      originalPrice: serviceProduct.originalPrice,
      averageRating: serviceProduct.averageRating,
      reviewCount: serviceProduct.reviewCount,
      isNew: serviceProduct.isNew,
      salePercentage: serviceProduct.salePercentage,
      discountPercent: serviceProduct.discountPercent,
      hasDiscount: serviceProduct.hasDiscount,
      maxDiscountPercent: serviceProduct.maxDiscountPercent,
      variantSummary: serviceProduct.variantSummary,
    };
  };

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError(null);
      if (!slug) {
        setError("Không tìm thấy slug sản phẩm");
        setLoading(false);
        return;
      }

      try {
        const productRes = await productPublicService.getProductBySlug(slug);
        const productPayload = productRes.data as ProductListApiResponse;
        const fetchedProduct: ServiceProductWithIdFields | undefined =
          (productPayload.data as ServiceProductWithIdFields | undefined) ||
          (productPayload.product as ServiceProductWithIdFields | undefined);

        if (!fetchedProduct) {
          throw new Error("Không tìm thấy dữ liệu sản phẩm");
        }

        const normalizedProduct = convertServiceProductToLocal(fetchedProduct);
        setProduct(normalizedProduct);
        setError(null);

        const categoryId =
          normalizedProduct.category?.id || fetchedProduct.category?.id;
        if (categoryId) {
          try {
            const relatedRes = await productPublicService.getProducts({
              category: categoryId,
              limit: 8,
              sort: "newest",
            });
            const relatedPayload = relatedRes.data as ProductListApiResponse;
            const relatedRaw = Array.isArray(relatedPayload.products)
              ? relatedPayload.products
              : Array.isArray(relatedPayload.data)
                ? relatedPayload.data
                : [];
            const relatedProducts = relatedRaw
              .map((item: ServiceProduct) => convertServiceProductToLocal(item))
              .filter(
                (item: Product) =>
                  item.id !== normalizedProduct.id &&
                  item.slug !== normalizedProduct.slug,
              )
              .slice(0, 8);

            setSimilarProducts(relatedProducts);
          } catch {
            setSimilarProducts([]);
          }
        } else {
          setSimilarProducts([]);
        }
      } catch (err: unknown) {
        console.error("Failed to fetch product detail by slug:", err);
        setError("Không thể tải chi tiết sản phẩm");
        setProduct(null);
        setSimilarProducts([]);
        const status =
          typeof err === "object" && err && "response" in err
            ? (err as { response?: { status?: number } }).response?.status
            : undefined;
        if (status !== 404) {
          toast.error("Lỗi khi tải chi tiết sản phẩm");
        }
      }
      setLoading(false);
    };

    fetchProduct();
  }, [slug, location.pathname]);

  // Render loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-800 mx-auto"></div>
            <p className="mt-4 text-gray-600">Đang tải...</p>
          </div>
        </div>
      </div>
    );
  }

  // Render error state
  if (error) {
    return (
      <div className="min-h-screen bg-white">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <p className="text-red-600">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  // Render not found state
  if (!product) {
    return (
      <div className="min-h-screen bg-white">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <p className="text-gray-600">Không tìm thấy sản phẩm</p>
          </div>
        </div>
      </div>
    );
  }

  // Main render - chỉ khi có product
  return (
    <div>
      <ProductDetail
        product={product}
        attributes={undefined}
        variants={undefined}
        images={undefined}
        similarProducts={similarProducts}
      />
    </div>
  );
};

export default ProductDetailPage;
