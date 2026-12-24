import React, {
  useEffect,
  useState,
  useRef,
  useCallback,
  useMemo,
} from "react";
import { useNavigate } from "react-router-dom";
import { cartApi } from "../../../repositories/cart.repository";
import { toast } from "react-hot-toast";
import { useAuth } from "../../../hooks/useAuth";
import {
  FiMinus,
  FiPlus,
  FiTrash2,
  FiShoppingBag,
  FiTag,
  FiTruck,
  FiLoader,
  FiShoppingCart,
  FiArrowLeft,
} from "react-icons/fi";
import { debounce } from "lodash";
import type { AxiosError } from "axios";
import type { Cart, CartItem } from "../../../models/cart.model";
import type { CartOrderPreviewResponse } from "../../../models/response/cart-order-preview-response.model";
import { getCartItemCount, notifyCartUpdated } from "../../../utils/cartEvents";
import {
  extractCartFromApiResponse,
  extractOrderPreview,
} from "../../../utils/normalize-cart-api";
import { calcShippingFee } from "../../../utils/shipping-fee";
import { useSavedCoupons } from "../../../hooks/useSavedCoupons";
import { getAvailableSavedCoupons } from "../../../utils/savedCoupons";

const Cart: React.FC = () => {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<NonNullable<
    CartOrderPreviewResponse["couponDetail"]
  > | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [previewData, setPreviewData] =
    useState<CartOrderPreviewResponse | null>(null);

  const [optimisticQuantities, setOptimisticQuantities] = useState<
    Map<string, number>
  >(new Map());
  const updateTimeouts = useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map(),
  );
  const lastUpdateTime = useRef<Map<string, number>>(new Map());

  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { savedCoupons } = useSavedCoupons();
  const unusedSavedCoupons = getAvailableSavedCoupons(savedCoupons);

  const selectedItems = useMemo(() => {
    if (!cart?.cartItems) return [];

    return cart.cartItems
      .filter((item: CartItem) => {
        return item.isSelected && item.isAvailable;
      })
      .map((item: CartItem) => {
        const optimisticQty = optimisticQuantities.get(item.id);
        return {
          ...item,
          quantity: optimisticQty ?? item.quantity,
        };
      });
  }, [cart?.cartItems, optimisticQuantities]);

  const availableItems = useMemo(
    () => cart?.cartItems?.filter((item: CartItem) => item.isAvailable) || [],
    [cart?.cartItems],
  );

  const calculateOptimisticTotal = useCallback(() => {
    if (!selectedItems.length) return { subTotal: 0, totalQuantity: 0 };

    let subTotal = 0;
    let totalQuantity = 0;

    selectedItems.forEach((item: CartItem) => {
      const qty = optimisticQuantities.get(item.id) ?? item.quantity;
      subTotal += item.price * qty;
      totalQuantity += qty;
    });

    return { subTotal, totalQuantity };
  }, [selectedItems, optimisticQuantities]);

  const optimisticTotals = useMemo(
    () => calculateOptimisticTotal(),
    [calculateOptimisticTotal],
  );

  const shippingFee =
    selectedItems.length > 0
      ? calcShippingFee(optimisticTotals.subTotal)
      : 0;

  const fetchCart = useCallback(async () => {
    try {
      setLoading(true);
      const response = await cartApi.getCart();

      if (response.data.success) {
        const cartData = extractCartFromApiResponse(response.data);
        setCart(cartData);

        setOptimisticQuantities(new Map());
      } else {
        toast.error(response.data.message || "Không thể tải giỏ hàng");
      }
    } catch (error: unknown) {
      const err = error as AxiosError<{ message?: string }>;
      if (err.response?.status === 401) {
        return;
      }
      toast.error(err.response?.data?.message ?? "Không thể tải giỏ hàng");
    } finally {
      setLoading(false);
    }
  }, []);

  const previewOrder = useCallback(
    async (couponCode?: string) => {
      try {
        const response = await cartApi.previewBeforeOrder(
          couponCode ? { couponCode } : {},
        );

        if (response.data.success) {
          let preview = extractOrderPreview(response.data);
          if (!preview) return;

          if (optimisticQuantities.size > 0) {
            const optimisticTotals = calculateOptimisticTotal();
            const shippingFee = calcShippingFee(optimisticTotals.subTotal);
            preview = {
              ...preview,
              subTotal: optimisticTotals.subTotal,
              totalQuantity: optimisticTotals.totalQuantity,
              shippingFee,
              totalPrice:
                optimisticTotals.subTotal + shippingFee - (preview.discount || 0),
            };
          }

          setPreviewData(preview);
          if (couponCode && preview?.couponApplied) {
            setAppliedCoupon(preview.couponDetail ?? null);
          }
        }
      } catch (error: unknown) {
        if (couponCode) {
          const err = error as AxiosError<{ message?: string }>;
          toast.error(
            err.response?.data?.message ?? "Mã giảm giá không hợp lệ",
          );
          setAppliedCoupon(null);
        }
      }
    },
    [optimisticQuantities, calculateOptimisticTotal],
  );

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    fetchCart();
  }, [isAuthenticated, navigate, fetchCart]);

  useEffect(() => {
    if (cart) {
      previewOrder(appliedCoupon?.code);
    }
  }, [cart, appliedCoupon?.code, previewOrder]);

  useEffect(() => {
    notifyCartUpdated(getCartItemCount(cart));
  }, [cart]);

  const debouncedUpdateQuantity = useMemo(
    () =>
      debounce(async (itemId: string, newQuantity: number) => {
        if (newQuantity < 1 || newQuantity > 99) return;

        const now = Date.now();
        lastUpdateTime.current.set(itemId, now);

        try {
          const response = await cartApi.updateCartItem(itemId, {
            quantity: newQuantity,
          });
          if (lastUpdateTime.current.get(itemId) === now) {
            if (response.data.success) {
              const updatedCart = extractCartFromApiResponse(response.data);
              if (updatedCart) {
                setCart(updatedCart);

                setOptimisticQuantities((prev) => {
                  const newMap = new Map(prev);
                  newMap.delete(itemId);
                  return newMap;
                });
              }

              if (response.data.productInfo?.exceededInventory) {
                toast.error(
                  response.data.message || "Số lượng vượt quá tồn kho",
                );
              }
            }
          }
        } catch (error: unknown) {
          const err = error as AxiosError<{ message?: string }>;
          if (
            lastUpdateTime.current.get(itemId) === now &&
            err.response?.status !== 401
          ) {
            toast.error(
              err.response?.data?.message ?? "Không thể cập nhật số lượng",
            );

            setOptimisticQuantities((prev) => {
              const newMap = new Map(prev);
              newMap.delete(itemId);
              return newMap;
            });
          }
        }
      }, 400),
    [],
  );

  const updateQuantity = useCallback(
    (itemId: string, newQuantity: number, isImmediate = false) => {
      if (newQuantity < 1 || newQuantity > 99) return;

      const currentItem = cart?.cartItems.find((item) => item.id === itemId);
      if (!currentItem) return;

      const existingTimeout = updateTimeouts.current.get(itemId);
      if (existingTimeout) {
        clearTimeout(existingTimeout);
      }
      setOptimisticQuantities((prev) => {
        const newMap = new Map(prev);
        newMap.set(itemId, newQuantity);
        return newMap;
      });

      if (isImmediate) {
        debouncedUpdateQuantity.cancel();
        debouncedUpdateQuantity(itemId, newQuantity);
      } else {
        debouncedUpdateQuantity(itemId, newQuantity);
      }
    },
    [cart?.cartItems, debouncedUpdateQuantity],
  );

  const [inputValues, setInputValues] = useState<Map<string, string>>(
    new Map(),
  );

  const handleQuantityInputChange = useCallback(
    (itemId: string, value: string) => {
      setInputValues((prev) => {
        const newMap = new Map(prev);
        const sanitizedValue = value.replace(/[^0-9]/g, "");
        newMap.set(itemId, sanitizedValue);
        return newMap;
      });

      const numValue = parseInt(value);
      if (!isNaN(numValue) && numValue >= 1 && numValue <= 99) {
        updateQuantity(itemId, numValue, false);
      }
    },
    [updateQuantity],
  );

  const getDisplayQuantity = useCallback(
    (item: CartItem) => {
      const inputValue = inputValues.get(item.id);
      if (inputValue !== undefined) {
        return inputValue;
      }

      const optimisticQty = optimisticQuantities.get(item.id);
      if (optimisticQty !== undefined) {
        return optimisticQty.toString();
      }

      return item.quantity.toString();
    },
    [optimisticQuantities, inputValues],
  );

  const handleQuantityButtonClick = useCallback(
    (itemId: string, change: number) => {
      const currentItem = cart?.cartItems.find((item) => item.id === itemId);
      if (!currentItem) return;

      const currentQty =
        optimisticQuantities.get(itemId) ?? currentItem.quantity;
      const newQuantity = currentQty + change;

      if (newQuantity >= 1 && newQuantity <= 99) {
        updateQuantity(itemId, newQuantity, true);
      }
    },
    [cart?.cartItems, optimisticQuantities, updateQuantity],
  );

  const getItemTotalPrice = useCallback(
    (item: CartItem) => {
      const quantity = optimisticQuantities.get(item.id) ?? item.quantity;
      return item.price * quantity;
    },
    [optimisticQuantities],
  );

  const handleInputFocus = useCallback(
    (itemId: string) => {
      const currentItem = cart?.cartItems.find((item) => item.id === itemId);
      if (currentItem) {
        const qty = optimisticQuantities.get(itemId) ?? currentItem.quantity;
        setInputValues((prev) => {
          const newMap = new Map(prev);
          newMap.set(itemId, qty.toString());
          return newMap;
        });
      }
    },
    [cart?.cartItems, optimisticQuantities],
  );

  const handleInputBlur = useCallback(
    (itemId: string) => {
      const inputValue = inputValues.get(itemId);
      if (inputValue !== undefined) {
        const numValue = parseInt(inputValue);

        if (isNaN(numValue) || numValue < 1) {
          updateQuantity(itemId, 1, true);
          setInputValues((prev) => {
            const newMap = new Map(prev);
            newMap.delete(itemId);
            return newMap;
          });
        } else if (numValue > 99) {
          updateQuantity(itemId, 99, true);
          setInputValues((prev) => {
            const newMap = new Map(prev);
            newMap.delete(itemId);
            return newMap;
          });
        }
      }
    },
    [inputValues, updateQuantity],
  );

  const toggleItemSelection = useCallback(
    async (itemId: string) => {
      const currentItem = cart?.cartItems.find((item) => item.id === itemId);
      if (!currentItem) return;

      setCart((prevCart) => {
        if (!prevCart) return prevCart;
        return {
          ...prevCart,
          cartItems: prevCart.cartItems.map((item) =>
            item.id === itemId
              ? { ...item, isSelected: !item.isSelected }
              : item,
          ),
        };
      });

      try {
        const response = await cartApi.toggleSelectCartItem(
          itemId,
          !currentItem.isSelected,
        );
        if (response.data.success) {
          const updatedCart = extractCartFromApiResponse(response.data);
          if (updatedCart) {
            setCart(updatedCart);
          }
        }
      } catch (error: unknown) {
        const err = error as AxiosError<{ message?: string }>;
        if (err.response?.status !== 401) {
          toast.error("Không thể thay đổi trạng thái sản phẩm");
        }
        await fetchCart();
      }
    },
    [cart?.cartItems, fetchCart],
  );

  const removeSelectedItems = useCallback(async () => {
    if (!selectedItems?.length) {
      toast.error("Vui lòng chọn sản phẩm để xóa");
      return;
    }

    try {
      await Promise.all(
        selectedItems.map((item: CartItem) => cartApi.removeCartItem(item.id)),
      );
      await fetchCart();
      toast.success(`Đã xóa ${selectedItems.length} sản phẩm`);
    } catch (error: unknown) {
      const err = error as AxiosError<{ message?: string }>;
      if (err.response?.status === 401) {
        toast.error("Phiên đăng nhập đã hết hạn");
        navigate("/login");
        return;
      }
      toast.error("Không thể xóa sản phẩm");
    }
  }, [selectedItems, navigate, fetchCart]);

  const applyCoupon = useCallback(async (codeOverride?: string) => {
    const code = (codeOverride ?? couponCode).trim();
    if (!code) {
      toast.error("Vui lòng nhập mã giảm giá");
      return;
    }

    setCouponCode(code);
    setCouponLoading(true);
    try {
      const response = await cartApi.previewBeforeOrder({ couponCode: code });

      if (response.data.success) {
        const preview = extractOrderPreview(response.data);
        if (preview?.couponApplied) {
          setPreviewData(preview);
          setAppliedCoupon(preview.couponDetail ?? null);
          toast.success("Đã áp dụng mã giảm giá thành công");
        } else {
          toast.error("Mã giảm giá không hợp lệ hoặc không áp dụng được");
          setAppliedCoupon(null);
        }
      } else {
        toast.error(response.data.message || "Mã giảm giá không hợp lệ");
        setAppliedCoupon(null);
      }
    } catch (error: unknown) {
      setAppliedCoupon(null);
      const err = error as AxiosError<{ message?: string }>;
      toast.error(err.response?.data?.message ?? "Mã giảm giá không hợp lệ");
    } finally {
      setCouponLoading(false);
    }
  }, [couponCode]);

  const removeCoupon = useCallback(async () => {
    setCouponCode("");
    setAppliedCoupon(null);
    toast.success("Đã hủy mã giảm giá");
  }, []);

  const selectAllItems = useCallback(async () => {
    if (!availableItems.length) return;

    const allSelected = availableItems.every(
      (item: CartItem) => item.isSelected,
    );

    setCart((prevCart) => {
      if (!prevCart) return prevCart;
      return {
        ...prevCart,
        cartItems: prevCart.cartItems.map((item) =>
          item.isAvailable ? { ...item, isSelected: !allSelected } : item,
        ),
      };
    });

    try {
      for (const item of availableItems) {
        if (item.isSelected === allSelected) {
          await cartApi.toggleSelectCartItem(item.id, !allSelected);
        }
      }
      await fetchCart();
    } catch {
      toast.error("Không thể thay đổi trạng thái sản phẩm");
      fetchCart();
    }
  }, [availableItems, fetchCart]);

  const proceedToCheckout = useCallback(() => {
    if (!selectedItems?.length) {
      toast.error("Vui lòng chọn sản phẩm để thanh toán");
      return;
    }
    navigate("/order-confirmation");
  }, [selectedItems, navigate]);

  useEffect(() => {
    const timeoutMap = updateTimeouts.current;
    return () => {
      debouncedUpdateQuantity.cancel();
      timeoutMap.forEach((timeout) => clearTimeout(timeout));
    };
  }, [debouncedUpdateQuantity]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <FiLoader className="animate-spin text-2xl text-blue-600" />
          <span className="text-lg">Đang tải giỏ hàng...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate("/")}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <FiArrowLeft />
              <span>Tiếp tục mua sắm</span>
            </button>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center space-x-2">
            <FiShoppingCart />
            <span>Giỏ hàng ({cart?.cartItems?.length || 0})</span>
          </h1>
        </div>

        {!cart?.cartItems?.length ? (
          // Empty cart
          <div className="text-center py-16">
            <FiShoppingBag className="mx-auto text-6xl text-gray-300 mb-4" />
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">
              Giỏ hàng của bạn đang trống
            </h2>
            <p className="text-gray-600 mb-6">
              Hãy thêm một số sản phẩm vào giỏ hàng của bạn
            </p>
            <button
              onClick={() => navigate("/")}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Bắt đầu mua sắm
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl shadow-sm">
                {/* Cart Header */}
                <div className="p-6 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <label className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={
                          availableItems.length > 0 &&
                          availableItems.every(
                            (item: CartItem) => item.isSelected,
                          )
                        }
                        onChange={selectAllItems}
                        className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                      />
                      <span className="font-medium text-gray-900">
                        Chọn tất cả ({availableItems.length} sản phẩm)
                      </span>
                    </label>
                    {selectedItems.length > 0 && (
                      <button
                        onClick={removeSelectedItems}
                        className="flex items-center space-x-2 text-red-600 hover:text-red-700 transition-colors"
                      >
                        <FiTrash2 />
                        <span>Xóa đã chọn</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Cart Items List */}
                <div className="divide-y divide-gray-200">
                  {cart.cartItems.map((item: CartItem) => (
                    <div key={item.id} className="p-6">
                      <div className="flex items-start space-x-4">
                        {/* Checkbox */}
                        <input
                          type="checkbox"
                          checked={item.isSelected || false}
                          onChange={() => toggleItemSelection(item.id)}
                          disabled={!item.isAvailable}
                          className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500 mt-2"
                        />

                        {/* Product Image */}
                        <div
                          className="flex-shrink-0 cursor-pointer"
                          onClick={() =>
                            navigate(
                              `/product/${
                                item.variant.product?.slug ||
                                item.variant.product?.id ||
                                item.variant.id
                              }`,
                            )
                          }
                        >
                          <img
                            src={item.image || "/placeholder.jpg"}
                            alt={item.productName || "Product"}
                            className="w-20 h-20 rounded-lg bg-gray-100 object-contain"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.src = "/placeholder.jpg";
                            }}
                          />
                        </div>

                        {/* Product Details */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between">
                            <div>
                              <h3
                                className="text-lg font-medium text-gray-900 truncate cursor-pointer hover:text-blue-600"
                                onClick={() =>
                                  navigate(
                                    `/product/${
                                      item.variant.product?.slug ||
                                      item.variant.product?.id ||
                                      item.variant.id
                                    }`,
                                  )
                                }
                              >
                                {item.productName || "Tên sản phẩm"}
                              </h3>
                              <div className="mt-1 flex items-center space-x-4 text-sm text-gray-500">
                                <span>
                                  Màu: {item.variant?.color?.name || "N/A"}
                                </span>
                                <span>Size: {item.size?.value || "N/A"}</span>
                              </div>
                              {!item.isAvailable && (
                                <p className="mt-1 text-sm text-red-600">
                                  {item.unavailableReason ||
                                    "Sản phẩm không có sẵn"}
                                </p>
                              )}
                            </div>

                            <div className="flex flex-col items-end space-y-2">
                              <div className="text-lg font-semibold text-gray-900">
                                {(item.price || 0).toLocaleString()}đ
                              </div>
                              {item.variant?.price !==
                                item.variant?.priceFinal && (
                                <div className="text-sm text-gray-500 line-through">
                                  {(item.variant?.price || 0).toLocaleString()}đ
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Quantity Controls */}
                          <div className="mt-4 flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <button
                                onClick={() =>
                                  handleQuantityButtonClick(item.id, -1)
                                }
                                disabled={
                                  parseInt(getDisplayQuantity(item)) <= 1 ||
                                  !item.isAvailable
                                }
                                className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                              >
                                <FiMinus className="w-4 h-4" />
                              </button>

                              <div className="relative">
                                <input
                                  type="text"
                                  value={getDisplayQuantity(item)}
                                  onChange={(e) =>
                                    handleQuantityInputChange(
                                      item.id,
                                      e.target.value,
                                    )
                                  }
                                  onFocus={(e) => {
                                    e.currentTarget.select();
                                    handleInputFocus(item.id);
                                  }}
                                  onBlur={() => handleInputBlur(item.id)}
                                  disabled={!item.isAvailable}
                                  className="px-2 py-1 border border-gray-300 rounded-lg w-[60px] text-center disabled:bg-gray-100 disabled:text-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                  min="1"
                                  max="99"
                                />
                                {/* Xóa hiệu ứng loading */}
                              </div>

                              <button
                                onClick={() =>
                                  handleQuantityButtonClick(item.id, 1)
                                }
                                disabled={
                                  parseInt(getDisplayQuantity(item)) >= 99 ||
                                  !item.isAvailable
                                }
                                className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                              >
                                <FiPlus className="w-4 h-4" />
                              </button>
                            </div>

                            <div className="text-lg font-semibold text-blue-600">
                              {getItemTotalPrice(item).toLocaleString()}đ
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-sm sticky top-8">
                <div className="p-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">
                    Tóm tắt đơn hàng
                  </h2>

                  {/* Coupon Section */}
                  <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-2 mb-3">
                      <FiTag className="text-green-600" />
                      <span className="font-medium text-gray-900">
                        Mã giảm giá
                      </span>
                    </div>

                    {appliedCoupon ? (
                      <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                        <div>
                          <div className="font-medium text-green-800">
                            {appliedCoupon.code}
                          </div>
                          <div className="text-sm text-green-600">
                            Giảm{" "}
                            {appliedCoupon.type === "percent" ||
                            appliedCoupon.type === "percentage"
                              ? `${appliedCoupon.value}%`
                              : `${appliedCoupon.value.toLocaleString()}đ`}
                          </div>
                        </div>
                        <button
                          onClick={removeCoupon}
                          className="text-red-600 hover:text-red-700"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {unusedSavedCoupons.length > 0 ? (
                          <div className="space-y-2">
                            <p className="text-xs font-medium text-gray-600">
                              Mã đã lưu
                            </p>
                            <div className="flex flex-col gap-2">
                              {unusedSavedCoupons.map((item) => (
                                <button
                                  key={item.id}
                                  type="button"
                                  onClick={() => applyCoupon(item.coupon.code)}
                                  disabled={couponLoading}
                                  className="flex items-center justify-between rounded-lg border border-gray-200 bg-white px-3 py-2 text-left text-sm hover:border-blue-300 disabled:opacity-50"
                                >
                                  <span className="font-mono font-semibold text-gray-900">
                                    {item.coupon.code}
                                  </span>
                                  <span className="text-xs text-gray-500">
                                    {item.coupon.type === "percent"
                                      ? `Giảm ${item.coupon.value}%`
                                      : `Giảm ${item.coupon.value.toLocaleString("vi-VN")}đ`}
                                  </span>
                                </button>
                              ))}
                            </div>
                          </div>
                        ) : null}
                        <div className="flex space-x-2">
                          <input
                            type="text"
                            value={couponCode}
                            onChange={(e) => setCouponCode(e.target.value)}
                            placeholder="Nhập mã giảm giá"
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                          <button
                            onClick={() => applyCoupon()}
                            disabled={couponLoading}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                          >
                            {couponLoading ? (
                              <FiLoader className="animate-spin" />
                            ) : (
                              "Áp dụng"
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Order Details với optimistic totals */}
                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between text-gray-600">
                      <span>
                        Tạm tính ({optimisticTotals.totalQuantity} sản phẩm)
                      </span>
                      <span>{optimisticTotals.subTotal.toLocaleString()}đ</span>
                    </div>

                    {selectedItems.length > 0 &&
                      (previewData?.discount ?? 0) > 0 && (
                        <div className="flex justify-between text-green-600">
                          <span>Giảm giá</span>
                          <span>
                            -{(previewData?.discount ?? 0).toLocaleString()}đ
                          </span>
                        </div>
                      )}

                    <div className="flex justify-between text-gray-600">
                      <span className="flex items-center space-x-1">
                        <FiTruck />
                        <span>Phí vận chuyển</span>
                      </span>
                      <span>
                        {selectedItems.length === 0
                          ? "0đ"
                          : shippingFee > 0
                            ? `${shippingFee.toLocaleString()}đ`
                            : "Miễn phí"}
                      </span>
                    </div>
                  </div>

                  {/* Total với optimistic calculation */}
                  <div className="border-t pt-3">
                    <div className="flex justify-between text-lg font-semibold text-gray-900">
                      <span>Tổng cộng</span>
                      <span className="text-blue-600">
                        {selectedItems.length > 0
                          ? (
                              optimisticTotals.subTotal +
                              shippingFee -
                              (previewData?.discount || 0)
                            ).toLocaleString()
                          : "0"}
                        đ
                      </span>
                    </div>
                  </div>

                  {/* Checkout Button */}
                  <button
                    onClick={proceedToCheckout}
                    disabled={selectedItems.length === 0}
                    className="w-full mt-6 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Thanh toán ({selectedItems.length} sản phẩm)
                  </button>

                  <div className="mt-4 text-center text-sm text-gray-500">
                    <div className="flex items-center justify-center space-x-1">
                      <span>🛡️</span>
                      <span>Thanh toán an toàn và bảo mật</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
