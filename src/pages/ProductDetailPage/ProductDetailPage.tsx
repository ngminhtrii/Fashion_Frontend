import React, { useEffect, useState } from "react";
import { useParams, useLocation } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  ProductAttributes,
  ProductVariants,
  ProductImages,
} from "../../types/product";
import ProductDetail from "../../components/ProductDetail/ProductDetail";
import { Product as ServiceProduct } from "../../services/ProductServiceV2";
import { getAllFashionMockProducts } from "../../mocks/fashionHomeMockData";

// Local Product interface for component compatibility
interface Product {
  _id: string;
  id?: string;
  name: string;
  description: string;
  category?: {
    _id: string;
    name: string;
  };
  brand?: {
    _id: string;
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
  variants?: string[] | any[];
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

const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  const [product, setProduct] = useState<Product | null>(null);
  const [attributes, setAttributes] = useState<ProductAttributes | null>(null);
  const [variants, setVariants] = useState<ProductVariants | null>(null);
  const [images, setImages] = useState<ProductImages | null>(null);
  const [similarProducts, setSimilarProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Add effect to scroll to top when component mounts or slug changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug, location.pathname]);

  // Helper function to convert service product to local product
  const convertServiceProductToLocal = (
    serviceProduct: ServiceProduct
  ): Product => {
    return {
      _id: serviceProduct._id,
      name: serviceProduct.name,
      description: serviceProduct.description,
      category: serviceProduct.category,
      brand: serviceProduct.brand,
      stockStatus: serviceProduct.stockStatus,
      totalQuantity: serviceProduct.totalQuantity,
      rating: serviceProduct.rating,
      numReviews: serviceProduct.numReviews,
      images: serviceProduct.images,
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

  const buildMockProductData = (slugValue: string) => {
    const uniqueProducts = getAllFashionMockProducts();
    const matched =
      uniqueProducts.find((item) => item.slug === slugValue) ||
      uniqueProducts.find((item) => item._id === slugValue);

    if (!matched) {
      return null;
    }

    const related = uniqueProducts
      .filter((item) => item._id !== matched._id)
      .slice(0, 8)
      .map((item) => convertServiceProductToLocal(item));

    return {
      product: convertServiceProductToLocal(matched),
      related,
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

      const mockResult = buildMockProductData(slug);
      if (mockResult) {
        setProduct(mockResult.product);
        setSimilarProducts(mockResult.related);
        setAttributes(null);
        setVariants(null);
        setImages(null);
        setError(null);
      } else {
        setError("Không tìm thấy sản phẩm");
        setProduct(null);
        setSimilarProducts([]);
        setAttributes(null);
        setVariants(null);
        setImages(null);
        toast.error("Không tìm thấy sản phẩm mock tương ứng");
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
        attributes={attributes || undefined}
        variants={variants || undefined}
        images={images || undefined}
        similarProducts={similarProducts}
      />
    </div>
  );
};

export default ProductDetailPage;
