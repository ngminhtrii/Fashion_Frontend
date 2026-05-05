import { buildEntity, mockAdminData, mockResponse, updateBasic } from "./mockAdminData";

export const discountApi = {
  getAllAdminCoupons: () => mockResponse({ coupons: mockAdminData.coupons }),
  getAdminCouponById: (couponId: string) =>
    mockResponse({ data: mockAdminData.coupons.find((item) => item._id === couponId) }),
  createAdminCoupon: (data: any) => {
    const entity = buildEntity(
      mockAdminData.coupons,
      {
        ...data,
        status: "active",
        currentUses: 0,
      } as any,
      "coupon"
    );
    return mockResponse({ success: true, data: entity });
  },
  updateAdminCoupon: (couponId: string, data: any) =>
    mockResponse({ success: true, data: updateBasic(mockAdminData.coupons as any, couponId, data) }),
  deleteAdminCoupon: (couponId: string) => {
    const index = mockAdminData.coupons.findIndex((item) => item._id === couponId);
    if (index >= 0) mockAdminData.coupons.splice(index, 1);
    return mockResponse({ success: true });
  },
  updateAdminCouponStatus: (couponId: string, status: string) =>
    mockResponse({
      success: true,
      data: updateBasic(mockAdminData.coupons as any, couponId, { status } as any),
    }),
};
