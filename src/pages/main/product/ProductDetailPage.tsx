import React, { useEffect, useState } from "react";
import { useParams, useLocation } from "react-router-dom";
import { toast } from "react-hot-toast";
import { AppError } from "../../../exceptions/app-error";
import ProductDetail from "./ProductDetail";
import type { Product } from "../../../models/product.model";
import type { ProductListApiResponse } from "../../../models/response/product-list-api-response.model";
import { productPublicService } from "../../../repositories/product.repository";
import recentlyViewedApi from "../../../repositories/recently-viewed.repository";

const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  const [product, setProduct] = useState<Product | null>(null);
  const [similarProducts, setSimilarProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug, location.pathname]);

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
        const rawData = productPayload.data;
        const fetchedProduct: Product | undefined =
          rawData && !Array.isArray(rawData)
            ? (rawData as Product)
            : productPayload.product;

        if (!fetchedProduct) {
          throw new AppError("Không tìm thấy dữ liệu sản phẩm");
        }

        setProduct(fetchedProduct);
        setError(null);

        const token =
          localStorage.getItem("accessToken") || localStorage.getItem("token");
        if (token && fetchedProduct.id) {
          void recentlyViewedApi.record(fetchedProduct.id).catch(() => undefined);
        }

        const categoryId = fetchedProduct.category?.id;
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
              .filter(
                (item: Product) =>
                  item.id !== fetchedProduct.id &&
                  item.slug !== fetchedProduct.slug,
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
