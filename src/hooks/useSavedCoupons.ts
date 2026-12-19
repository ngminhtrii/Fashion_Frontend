import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { useAuth } from "./useAuth";
import {
  mapUserCouponRow,
  userCouponService,
} from "../repositories/coupon.repository";
import type { SavedCoupon } from "../models/coupon.model";

export function useSavedCoupons() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [savedCoupons, setSavedCoupons] = useState<SavedCoupon[]>([]);
  const [savingCode, setSavingCode] = useState<string | null>(null);
  const [loadingSaved, setLoadingSaved] = useState(false);

  const savedCodes = useMemo(
    () => new Set(savedCoupons.map((item) => item.coupon.code.toUpperCase())),
    [savedCoupons],
  );

  const refreshSavedCoupons = useCallback(async () => {
    if (!isAuthenticated) {
      setSavedCoupons([]);
      return;
    }

    setLoadingSaved(true);
    try {
      const response = await userCouponService.getUserCoupons({
        page: 1,
        limit: 100,
      });
      const rows = Array.isArray(response.data.data) ? response.data.data : [];
      setSavedCoupons(rows.map(mapUserCouponRow));
    } catch {
      setSavedCoupons([]);
    } finally {
      setLoadingSaved(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    void refreshSavedCoupons();
  }, [refreshSavedCoupons]);

  const saveCoupon = useCallback(
    async (code: string) => {
      const normalized = code.trim().toUpperCase();
      if (!normalized) return;

      if (!isAuthenticated) {
        toast.error("Vui lòng đăng nhập để lưu mã giảm giá");
        navigate(
          `/login?returnUrl=${encodeURIComponent(location.pathname + location.search)}`,
        );
        return;
      }

      if (savedCodes.has(normalized) || savingCode === normalized) return;

      setSavingCode(normalized);
      try {
        const response = await userCouponService.collectCoupon(normalized);
        if (response.data.success) {
          toast.success("Lưu mã giảm giá thành công");
          await refreshSavedCoupons();
        }
      } catch (error: unknown) {
        const status = (error as { response?: { status?: number } }).response
          ?.status;
        if (status === 409) {
          await refreshSavedCoupons();
        }
      } finally {
        setSavingCode(null);
      }
    },
    [
      isAuthenticated,
      location.pathname,
      location.search,
      navigate,
      refreshSavedCoupons,
      savedCodes,
      savingCode,
    ],
  );

  return {
    savedCoupons,
    savedCodes,
    savingCode,
    loadingSaved,
    saveCoupon,
    refreshSavedCoupons,
    isSaved: (code: string) => savedCodes.has(code.trim().toUpperCase()),
  };
}
