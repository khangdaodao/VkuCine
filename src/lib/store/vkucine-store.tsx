"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type {
  Auditorium,
  Booking,
  Cinema,
  Combo,
  Movie,
  PaymentMethod,
  Profile,
  Seat,
  Showtime,
  UserRole,
  VkuCineState,
  Voucher,
} from "@/types/domain";
import {
  createSeedState,
  DEMO_ADMIN_ID,
  DEMO_CUSTOMER_ID,
  generateSeatsForAuditorium,
  STATIC_ANCHOR_DATE,
} from "@/lib/seed-data";
import { formatDateKey, formatTimeVi, slugify } from "@/lib/format";

const STORAGE_KEY = "vkucine_state_v4";

export interface ActionResult<T = unknown> {
  ok: boolean;
  error?: string;
  data?: T;
}

export interface VoucherValidationResult {
  valid: boolean;
  voucher?: Voucher;
  discountAmount: number;
  error?: string;
}

interface VkuCineContextValue {
  state: VkuCineState;
  mounted: boolean;
  nowMs: number;
  currentUser: Profile | null;
  // Auth
  login: (email: string, password: string) => ActionResult<Profile>;
  register: (input: { full_name: string; email: string; phone: string; password: string }) => ActionResult<Profile>;
  logout: () => void;
  quickLogin: (role: UserRole) => ActionResult<Profile>;
  // Booking engine
  purgeExpired: () => void;
  holdSeats: (showtimeId: number, seatIds: number[], holdMinutes?: number) => ActionResult<{ expiresAt: string }>;
  releaseSeatHolds: (showtimeId: number) => void;
  validateVoucher: (code: string, orderSubtotal: number) => VoucherValidationResult;
  createBookingFromHolds: (input: {
    showtimeId: number;
    combos: Array<{ comboId: number; quantity: number }>;
    voucherCode?: string | null;
    paymentMethod?: PaymentMethod;
  }) => ActionResult<Booking>;
  confirmMockPayment: (
    bookingId: number,
    outcome: "success" | "failed",
    paymentMethod: PaymentMethod
  ) => ActionResult<Booking>;
  cancelOwnBooking: (bookingId: number) => ActionResult;
  // Admin CRUD - Movies
  createMovie: (input: Omit<Movie, "id" | "created_at" | "slug"> & { slug?: string }) => ActionResult<Movie>;
  updateMovie: (id: number, input: Partial<Movie>) => ActionResult<Movie>;
  deleteMovie: (id: number) => ActionResult;
  // Admin CRUD - Cinemas & Auditoriums & Seats
  createCinema: (input: Omit<Cinema, "id" | "slug">) => ActionResult<Cinema>;
  updateCinema: (id: number, input: Partial<Cinema>) => ActionResult;
  deleteCinema: (id: number) => ActionResult;
  createAuditorium: (input: Omit<Auditorium, "id">) => ActionResult<Auditorium>;
  regenerateAuditoriumSeats: (auditoriumId: number, totalRows: number, seatsPerRow: number) => ActionResult;
  updateAuditoriumSeats: (seatsToUpdate: Array<{ id: number; seat_type: Seat["seat_type"]; price_modifier: number; is_active: boolean }>) => ActionResult;
  // Admin CRUD - Showtimes
  createShowtime: (input: {
    movie_id: number;
    auditorium_id: number;
    start_time: string;
    format: string;
    base_price: number;
  }) => ActionResult<Showtime>;
  cancelShowtime: (id: number) => ActionResult;
  // Admin CRUD - Combos & Vouchers
  upsertCombo: (input: Omit<Combo, "id"> & { id?: number }) => ActionResult<Combo>;
  deleteCombo: (id: number) => ActionResult;
  upsertVoucher: (input: Omit<Voucher, "id" | "used_count"> & { id?: number }) => ActionResult<Voucher>;
  deleteVoucher: (id: number) => ActionResult;
  // Admin - Bookings & Users
  adminCancelBooking: (bookingId: number) => ActionResult;
  updateUserRole: (userId: string, role: UserRole) => ActionResult;
  toggleUserActive: (userId: string) => ActionResult;
  resetDemoData: () => void;
}

const VkuCineContext = createContext<VkuCineContextValue | null>(null);

function cleanExpiredInState(prev: VkuCineState, nowMs: number = Date.now()): VkuCineState {
  const activeHolds = prev.seatHolds.filter((h) => new Date(h.expires_at).getTime() > nowMs);
  const expiredBookingIds = new Set(
    prev.bookings
      .filter((b) => b.status === "pending" && b.expires_at && new Date(b.expires_at).getTime() <= nowMs)
      .map((b) => b.id)
  );

  if (activeHolds.length === prev.seatHolds.length && expiredBookingIds.size === 0) {
    return prev;
  }

  return {
    ...prev,
    seatHolds: activeHolds,
    bookings:
      expiredBookingIds.size > 0
        ? prev.bookings.map((b) =>
            expiredBookingIds.has(b.id)
              ? { ...b, status: "expired", payment_status: "failed" }
              : b
          )
        : prev.bookings,
    bookingSeats:
      expiredBookingIds.size > 0
        ? prev.bookingSeats.map((bs) =>
            expiredBookingIds.has(bs.booking_id) ? { ...bs, is_active: false } : bs
          )
        : prev.bookingSeats,
  };
}

function nextNumericId(items: Array<{ id: number }>): number {
  return items.reduce((max, item) => (item.id > max ? item.id : max), 0) + 1;
}

export function VkuCineProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<VkuCineState>(() => createSeedState(STATIC_ANCHOR_DATE));
  const [mounted, setMounted] = useState(false);
  const [nowMs, setNowMs] = useState<number>(() => STATIC_ANCHOR_DATE.getTime());
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const commitState = useCallback((updater: (prev: VkuCineState) => VkuCineState) => {
    setState((prev) => {
      const next = cleanExpiredInState(updater(cleanExpiredInState(prev)));
      stateRef.current = next;
      if (typeof window !== "undefined") {
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore quota errors
        }
      }
      return next;
    });
  }, []);

  // Hydrate from localStorage on client mount (prevents SSR hydration mismatch)
  useEffect(() => {
    const id = window.setTimeout(() => {
      setNowMs(Date.now());
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as VkuCineState;
          const cleaned = cleanExpiredInState(parsed);
          stateRef.current = cleaned;
          setState(cleaned);
        } else {
          const fresh = createSeedState(new Date());
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
          stateRef.current = fresh;
          setState(fresh);
        }
      } catch {
        const fresh = createSeedState(new Date());
        stateRef.current = fresh;
        setState(fresh);
      }
      setMounted(true);
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  // Cross-tab realtime simulation via storage event
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as VkuCineState;
          setState(cleanExpiredInState(parsed));
        } catch {
          // ignore invalid JSON
        }
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // Periodic cleanup every 15s for expired holds & pending bookings
  useEffect(() => {
    if (!mounted) return;
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
      commitState((prev) => prev);
    }, 15_000);
    return () => window.clearInterval(timer);
  }, [mounted, commitState]);

  const currentUser = useMemo(() => {
    if (!state.currentUserId) return null;
    return state.profiles.find((p) => p.id === state.currentUserId) ?? null;
  }, [state.profiles, state.currentUserId]);

  // --- AUTH ---
  const login = useCallback(
    (email: string, password: string): ActionResult<Profile> => {
      const normalized = email.trim().toLowerCase();
      const found = stateRef.current.profiles.find((p) => p.email.toLowerCase() === normalized);
      if (!found) {
        return { ok: false, error: "Email chưa được đăng ký trong hệ thống." };
      }
      if (!found.is_active) {
        return { ok: false, error: "Tài khoản của bạn đã bị tạm khóa. Vui lòng liên hệ quản trị viên." };
      }
      if (found.password && found.password !== password) {
        return { ok: false, error: "Mật khẩu không chính xác." };
      }
      commitState((prev) => ({ ...prev, currentUserId: found.id }));
      return { ok: true, data: found };
    },
    [commitState]
  );

  const register = useCallback(
    (input: { full_name: string; email: string; phone: string; password: string }): ActionResult<Profile> => {
      const normalized = input.email.trim().toLowerCase();
      const exists = stateRef.current.profiles.some((p) => p.email.toLowerCase() === normalized);
      if (exists) {
        return { ok: false, error: "Email này đã được sử dụng. Vui lòng đăng nhập." };
      }
      const newProfile: Profile = {
        id: crypto.randomUUID ? crypto.randomUUID() : `user-${Date.now()}`,
        email: normalized,
        full_name: input.full_name.trim(),
        phone: input.phone.trim(),
        role: "customer",
        is_active: true,
        password: input.password,
        created_at: new Date().toISOString(),
      };
      commitState((prev) => ({
        ...prev,
        profiles: [...prev.profiles, newProfile],
        currentUserId: newProfile.id,
      }));
      return { ok: true, data: newProfile };
    },
    [commitState]
  );

  const logout = useCallback(() => {
    commitState((prev) => ({ ...prev, currentUserId: null }));
  }, [commitState]);

  const quickLogin = useCallback(
    (role: UserRole): ActionResult<Profile> => {
      const targetId = role === "admin" ? DEMO_ADMIN_ID : DEMO_CUSTOMER_ID;
      const found = stateRef.current.profiles.find((p) => p.id === targetId);
      if (!found) {
        return { ok: false, error: "Không tìm thấy tài khoản demo." };
      }
      commitState((prev) => ({ ...prev, currentUserId: found.id }));
      return { ok: true, data: found };
    },
    [commitState]
  );

  // --- BOOKING ENGINE ---
  const purgeExpired = useCallback(() => {
    commitState((prev) => prev);
  }, [commitState]);

  const holdSeats = useCallback(
    (showtimeId: number, seatIds: number[], holdMinutes = 7): ActionResult<{ expiresAt: string }> => {
      const s = cleanExpiredInState(stateRef.current);
      if (!s.currentUserId) {
        return { ok: false, error: "Vui lòng đăng nhập để giữ ghế và đặt vé." };
      }
      if (seatIds.length > 8) {
        return { ok: false, error: "Mỗi lần đặt chỉ được chọn tối đa 8 ghế." };
      }

      const showtime = s.showtimes.find((st) => st.id === showtimeId);
      if (!showtime || showtime.status !== "scheduled") {
        return { ok: false, error: "Suất chiếu không tồn tại hoặc đã bị hủy." };
      }

      if (seatIds.length === 0) {
        commitState((prev) => ({
          ...prev,
          seatHolds: prev.seatHolds.filter(
            (h) => !(h.showtime_id === showtimeId && h.user_id === prev.currentUserId)
          ),
        }));
        return { ok: true, data: { expiresAt: "" } };
      }

      const soldSeatIds = new Set(
        s.bookingSeats.filter((bs) => bs.showtime_id === showtimeId && bs.is_active).map((bs) => bs.seat_id)
      );
      const conflictSold = seatIds.find((id) => soldSeatIds.has(id));
      if (conflictSold) {
        return { ok: false, error: "Một hoặc nhiều ghế bạn chọn đã có người đặt." };
      }

      const otherHeldIds = new Set(
        s.seatHolds
          .filter((h) => h.showtime_id === showtimeId && h.user_id !== s.currentUserId)
          .map((h) => h.seat_id)
      );
      const conflictHeld = seatIds.find((id) => otherHeldIds.has(id));
      if (conflictHeld) {
        return { ok: false, error: "Ghế bạn vừa chọn đang được khách hàng khác giữ." };
      }

      const expiresAt = new Date(Date.now() + holdMinutes * 60_000).toISOString();
      commitState((prev) => {
        const uid = prev.currentUserId!;
        const filtered = prev.seatHolds.filter(
          (h) => !(h.showtime_id === showtimeId && h.user_id === uid)
        );
        let nextId = nextNumericId(filtered);
        const created = seatIds.map((seatId) => ({
          id: nextId++,
          showtime_id: showtimeId,
          seat_id: seatId,
          user_id: uid,
          expires_at: expiresAt,
        }));
        return {
          ...prev,
          seatHolds: [...filtered, ...created],
        };
      });

      return { ok: true, data: { expiresAt } };
    },
    [commitState]
  );

  const releaseSeatHolds = useCallback(
    (showtimeId: number) => {
      commitState((prev) => ({
        ...prev,
        seatHolds: prev.seatHolds.filter(
          (h) => !(h.showtime_id === showtimeId && h.user_id === prev.currentUserId)
        ),
      }));
    },
    [commitState]
  );

  const validateVoucher = useCallback((code: string, orderSubtotal: number): VoucherValidationResult => {
    const clean = code.trim().toUpperCase();
    if (!clean) {
      return { valid: false, discountAmount: 0, error: "Vui lòng nhập mã giảm giá." };
    }
    const voucher = stateRef.current.vouchers.find((v) => v.code.toUpperCase() === clean);
    if (!voucher || !voucher.is_active) {
      return { valid: false, discountAmount: 0, error: "Mã giảm giá không tồn tại hoặc đã ngừng áp dụng." };
    }
    const now = Date.now();
    if (now < new Date(voucher.valid_from).getTime() || now > new Date(voucher.valid_until).getTime()) {
      return { valid: false, discountAmount: 0, error: "Mã giảm giá đã hết hạn sử dụng." };
    }
    if (voucher.used_count >= voucher.usage_limit) {
      return { valid: false, discountAmount: 0, error: "Mã giảm giá đã hết lượt sử dụng." };
    }
    if (orderSubtotal < voucher.min_order_amount) {
      return {
        valid: false,
        discountAmount: 0,
        error: `Đơn hàng cần tối thiểu ${new Intl.NumberFormat("vi-VN").format(voucher.min_order_amount)} đ để dùng mã này.`,
      };
    }

    let discount =
      voucher.discount_type === "percent"
        ? Math.round((orderSubtotal * voucher.discount_value) / 100)
        : voucher.discount_value;

    if (voucher.max_discount_amount !== null) {
      discount = Math.min(discount, voucher.max_discount_amount);
    }
    discount = Math.min(discount, orderSubtotal);

    return { valid: true, voucher, discountAmount: discount };
  }, []);

  const createBookingFromHolds = useCallback(
    (input: {
      showtimeId: number;
      combos: Array<{ comboId: number; quantity: number }>;
      voucherCode?: string | null;
      paymentMethod?: PaymentMethod;
    }): ActionResult<Booking> => {
      const s = cleanExpiredInState(stateRef.current);
      if (!s.currentUserId) {
        return { ok: false, error: "Vui lòng đăng nhập để tiếp tục thanh toán." };
      }

      const showtime = s.showtimes.find((st) => st.id === input.showtimeId);
      if (!showtime || showtime.status !== "scheduled") {
        return { ok: false, error: "Suất chiếu không khả dụng." };
      }

      const myHolds = s.seatHolds.filter(
        (h) => h.showtime_id === input.showtimeId && h.user_id === s.currentUserId
      );
      if (myHolds.length === 0) {
        return { ok: false, error: "Phiên giữ ghế đã hết hạn hoặc chưa chọn ghế. Vui lòng chọn lại ghế." };
      }

      const heldSeatIds = myHolds.map((h) => h.seat_id);
      const alreadyBooked = s.bookingSeats.some(
        (bs) => bs.showtime_id === input.showtimeId && bs.is_active && heldSeatIds.includes(bs.seat_id)
      );
      if (alreadyBooked) {
        return { ok: false, error: "Rất tiếc, một ghế vừa được đặt bởi người khác." };
      }

      const seatMap = new Map(s.seats.map((seat) => [seat.id, seat]));
      const chosenSeats = heldSeatIds.map((id) => seatMap.get(id)!).filter(Boolean);
      const seatsSubtotal = chosenSeats.reduce((sum, seat) => sum + showtime.base_price + seat.price_modifier, 0);

      const comboMap = new Map(s.combos.map((c) => [c.id, c]));
      const validCombos = input.combos
        .filter((item) => item.quantity > 0 && comboMap.has(item.comboId))
        .map((item) => {
          const combo = comboMap.get(item.comboId)!;
          return {
            combo,
            quantity: item.quantity,
            totalPrice: combo.price * item.quantity,
          };
        });
      const combosSubtotal = validCombos.reduce((sum, item) => sum + item.totalPrice, 0);
      const grossTotal = seatsSubtotal + combosSubtotal;

      let voucherId: number | null = null;
      let discountAmount = 0;
      if (input.voucherCode && input.voucherCode.trim()) {
        const vCheck = validateVoucher(input.voucherCode, grossTotal);
        if (!vCheck.valid || !vCheck.voucher) {
          return { ok: false, error: vCheck.error || "Mã giảm giá không hợp lệ." };
        }
        voucherId = vCheck.voucher.id;
        discountAmount = vCheck.discountAmount;
      }

      const totalAmount = Math.max(0, grossTotal - discountAmount);
      const now = new Date();
      const dateStr = formatDateKey(now).replace(/-/g, "");
      const randSuffix = Math.floor(100000 + Math.random() * 900000);
      const bookingCode = `VKU-${dateStr}-${randSuffix}`;
      const expiresAt = new Date(now.getTime() + 7 * 60_000).toISOString();

      let createdBooking!: Booking;
      commitState((prev) => {
        const newBookingId = nextNumericId(prev.bookings);
        createdBooking = {
          id: newBookingId,
          booking_code: bookingCode,
          user_id: prev.currentUserId!,
          showtime_id: input.showtimeId,
          voucher_id: voucherId,
          seats_subtotal: seatsSubtotal,
          combos_subtotal: combosSubtotal,
          discount_amount: discountAmount,
          total_amount: totalAmount,
          status: "pending",
          payment_method: input.paymentMethod ?? "vnpay",
          payment_status: "unpaid",
          expires_at: expiresAt,
          paid_at: null,
          created_at: now.toISOString(),
        };

        let nextBsId = nextNumericId(prev.bookingSeats);
        const newBookingSeats = chosenSeats.map((seat) => ({
          id: nextBsId++,
          booking_id: newBookingId,
          showtime_id: input.showtimeId,
          seat_id: seat.id,
          seat_code: seat.seat_code,
          seat_type: seat.seat_type,
          unit_price: showtime.base_price + seat.price_modifier,
          is_active: true,
        }));

        let nextBcId = nextNumericId(prev.bookingCombos);
        const newBookingCombos = validCombos.map((c) => ({
          id: nextBcId++,
          booking_id: newBookingId,
          combo_id: c.combo.id,
          combo_name: c.combo.name,
          quantity: c.quantity,
          unit_price: c.combo.price,
          total_price: c.totalPrice,
        }));

        return {
          ...prev,
          bookings: [createdBooking, ...prev.bookings],
          bookingSeats: [...prev.bookingSeats, ...newBookingSeats],
          bookingCombos: [...prev.bookingCombos, ...newBookingCombos],
          seatHolds: prev.seatHolds.filter(
            (h) => !(h.showtime_id === input.showtimeId && h.user_id === prev.currentUserId)
          ),
        };
      });

      return { ok: true, data: createdBooking };
    },
    [commitState, validateVoucher]
  );

  const confirmMockPayment = useCallback(
    (bookingId: number, outcome: "success" | "failed", paymentMethod: PaymentMethod): ActionResult<Booking> => {
      const s = cleanExpiredInState(stateRef.current);
      const booking = s.bookings.find((b) => b.id === bookingId);
      if (!booking) {
        return { ok: false, error: "Không tìm thấy đơn đặt vé." };
      }
      if (booking.status === "expired") {
        return { ok: false, error: "Đơn đặt vé đã hết thời gian thanh toán." };
      }
      if (booking.status !== "pending") {
        return { ok: false, error: "Đơn đặt vé không ở trạng thái chờ thanh toán." };
      }

      const nowIso = new Date().toISOString();
      let updatedBooking!: Booking;

      commitState((prev) => {
        const nextPayId = nextNumericId(prev.payments);
        const target = prev.bookings.find((b) => b.id === bookingId)!;

        if (outcome === "success") {
          updatedBooking = {
            ...target,
            status: "confirmed",
            payment_method: paymentMethod,
            payment_status: "paid",
            expires_at: null,
            paid_at: nowIso,
          };
          return {
            ...prev,
            bookings: prev.bookings.map((b) => (b.id === bookingId ? updatedBooking : b)),
            vouchers: target.voucher_id
              ? prev.vouchers.map((v) =>
                  v.id === target.voucher_id ? { ...v, used_count: v.used_count + 1 } : v
                )
              : prev.vouchers,
            payments: [
              {
                id: nextPayId,
                booking_id: bookingId,
                method: paymentMethod,
                amount: target.total_amount,
                transaction_ref: `TXN-${target.booking_code}-${Date.now().toString().slice(-4)}`,
                status: "succeeded",
                created_at: nowIso,
              },
              ...prev.payments,
            ],
          };
        }

        updatedBooking = {
          ...target,
          status: "cancelled",
          payment_method: paymentMethod,
          payment_status: "failed",
          expires_at: null,
        };
        return {
          ...prev,
          bookings: prev.bookings.map((b) => (b.id === bookingId ? updatedBooking : b)),
          bookingSeats: prev.bookingSeats.map((bs) =>
            bs.booking_id === bookingId ? { ...bs, is_active: false } : bs
          ),
          payments: [
            {
              id: nextPayId,
              booking_id: bookingId,
              method: paymentMethod,
              amount: target.total_amount,
              transaction_ref: `FAIL-${target.booking_code}-${Date.now().toString().slice(-4)}`,
              status: "failed",
              created_at: nowIso,
            },
            ...prev.payments,
          ],
        };
      });

      return { ok: true, data: updatedBooking };
    },
    [commitState]
  );

  const cancelOwnBooking = useCallback(
    (bookingId: number): ActionResult => {
      const s = stateRef.current;
      const booking = s.bookings.find((b) => b.id === bookingId);
      if (!booking || booking.user_id !== s.currentUserId) {
        return { ok: false, error: "Không tìm thấy vé hợp lệ." };
      }
      if (booking.status === "cancelled" || booking.status === "expired") {
        return { ok: false, error: "Vé này đã được hủy trước đó." };
      }
      commitState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                status: "cancelled",
                payment_status: b.payment_status === "paid" ? "refunded" : "failed",
              }
            : b
        ),
        bookingSeats: prev.bookingSeats.map((bs) =>
          bs.booking_id === bookingId ? { ...bs, is_active: false } : bs
        ),
      }));
      return { ok: true };
    },
    [commitState]
  );

  // --- ADMIN CRUD: MOVIES ---
  const createMovie = useCallback(
    (input: Omit<Movie, "id" | "created_at" | "slug"> & { slug?: string }): ActionResult<Movie> => {
      const generatedSlug = input.slug?.trim() || `${slugify(input.title)}-${Date.now().toString().slice(-4)}`;
      let created!: Movie;
      commitState((prev) => {
        created = {
          ...input,
          id: nextNumericId(prev.movies),
          slug: generatedSlug,
          created_at: new Date().toISOString(),
        };
        return { ...prev, movies: [created, ...prev.movies] };
      });
      return { ok: true, data: created };
    },
    [commitState]
  );

  const updateMovie = useCallback(
    (id: number, input: Partial<Movie>): ActionResult<Movie> => {
      let updated: Movie | undefined;
      commitState((prev) => ({
        ...prev,
        movies: prev.movies.map((m) => {
          if (m.id === id) {
            updated = { ...m, ...input };
            return updated;
          }
          return m;
        }),
      }));
      return updated ? { ok: true, data: updated } : { ok: false, error: "Không tìm thấy phim." };
    },
    [commitState]
  );

  const deleteMovie = useCallback(
    (id: number): ActionResult => {
      const hasShowtime = stateRef.current.showtimes.some((st) => st.movie_id === id && st.status === "scheduled");
      if (hasShowtime) {
        return { ok: false, error: "Không thể xóa phim đang có suất chiếu mở bán. Hãy hủy suất chiếu trước." };
      }
      commitState((prev) => ({
        ...prev,
        movies: prev.movies.filter((m) => m.id !== id),
      }));
      return { ok: true };
    },
    [commitState]
  );

  // --- ADMIN CRUD: CINEMAS, AUDITORIUMS & SEATS ---
  const createCinema = useCallback(
    (input: Omit<Cinema, "id" | "slug">): ActionResult<Cinema> => {
      let created!: Cinema;
      commitState((prev) => {
        created = {
          ...input,
          id: nextNumericId(prev.cinemas),
          slug: `${slugify(input.name)}-${Date.now().toString().slice(-3)}`,
        };
        return { ...prev, cinemas: [...prev.cinemas, created] };
      });
      return { ok: true, data: created };
    },
    [commitState]
  );

  const updateCinema = useCallback(
    (id: number, input: Partial<Cinema>): ActionResult => {
      commitState((prev) => ({
        ...prev,
        cinemas: prev.cinemas.map((c) => (c.id === id ? { ...c, ...input } : c)),
      }));
      return { ok: true };
    },
    [commitState]
  );

  const deleteCinema = useCallback(
    (id: number): ActionResult => {
      const audIds = stateRef.current.auditoriums.filter((a) => a.cinema_id === id).map((a) => a.id);
      const hasScheduled = stateRef.current.showtimes.some(
        (st) => audIds.includes(st.auditorium_id) && st.status === "scheduled"
      );
      if (hasScheduled) {
        return { ok: false, error: "Không thể xóa cụm rạp đang có suất chiếu hoạt động." };
      }
      commitState((prev) => ({
        ...prev,
        cinemas: prev.cinemas.filter((c) => c.id !== id),
        auditoriums: prev.auditoriums.filter((a) => a.cinema_id !== id),
        seats: prev.seats.filter((seat) => !audIds.includes(seat.auditorium_id)),
      }));
      return { ok: true };
    },
    [commitState]
  );

  const createAuditorium = useCallback(
    (input: Omit<Auditorium, "id">): ActionResult<Auditorium> => {
      let created!: Auditorium;
      commitState((prev) => {
        const newAudId = nextNumericId(prev.auditoriums);
        created = { ...input, id: newAudId };
        const startSeatId = nextNumericId(prev.seats);
        const { seats } = generateSeatsForAuditorium(newAudId, input.total_rows, input.seats_per_row, startSeatId);
        return {
          ...prev,
          auditoriums: [...prev.auditoriums, created],
          seats: [...prev.seats, ...seats],
        };
      });
      return { ok: true, data: created };
    },
    [commitState]
  );

  const regenerateAuditoriumSeats = useCallback(
    (auditoriumId: number, totalRows: number, seatsPerRow: number): ActionResult => {
      if (totalRows < 2 || totalRows > 14 || seatsPerRow < 4 || seatsPerRow > 16) {
        return { ok: false, error: "Kích thước lưới hợp lệ: 2–14 hàng và 4–16 ghế/hàng." };
      }
      commitState((prev) => {
        const remainingSeats = prev.seats.filter((s) => s.auditorium_id !== auditoriumId);
        const startId = nextNumericId(prev.seats);
        const { seats: newSeats } = generateSeatsForAuditorium(auditoriumId, totalRows, seatsPerRow, startId);
        return {
          ...prev,
          auditoriums: prev.auditoriums.map((a) =>
            a.id === auditoriumId ? { ...a, total_rows: totalRows, seats_per_row: seatsPerRow } : a
          ),
          seats: [...remainingSeats, ...newSeats],
        };
      });
      return { ok: true };
    },
    [commitState]
  );

  const updateAuditoriumSeats = useCallback(
    (seatsToUpdate: Array<{ id: number; seat_type: Seat["seat_type"]; price_modifier: number; is_active: boolean }>): ActionResult => {
      const map = new Map(seatsToUpdate.map((s) => [s.id, s]));
      commitState((prev) => ({
        ...prev,
        seats: prev.seats.map((seat) => {
          const patch = map.get(seat.id);
          return patch ? { ...seat, ...patch } : seat;
        }),
      }));
      return { ok: true };
    },
    [commitState]
  );

  // --- ADMIN CRUD: SHOWTIMES ---
  const createShowtime = useCallback(
    (input: {
      movie_id: number;
      auditorium_id: number;
      start_time: string;
      format: string;
      base_price: number;
    }): ActionResult<Showtime> => {
      const s = stateRef.current;
      const movie = s.movies.find((m) => m.id === input.movie_id);
      if (!movie) {
        return { ok: false, error: "Phim không tồn tại." };
      }
      const startMs = new Date(input.start_time).getTime();
      if (Number.isNaN(startMs)) {
        return { ok: false, error: "Thời gian bắt đầu không hợp lệ." };
      }
      const endMs = startMs + (movie.duration_minutes + 15) * 60_000;

      // Mirror PostgreSQL GiST Exclusion Constraint:
      // tstzrange(start_time, end_time) && tstzrange(new_start, new_end) WHERE status = 'scheduled'
      const conflict = s.showtimes.find((existing) => {
        if (existing.auditorium_id !== input.auditorium_id || existing.status !== "scheduled") {
          return false;
        }
        const exStart = new Date(existing.start_time).getTime();
        const exEnd = new Date(existing.end_time).getTime();
        return startMs < exEnd && endMs > exStart;
      });

      if (conflict) {
        const conflictMovie = s.movies.find((m) => m.id === conflict.movie_id);
        return {
          ok: false,
          error: `Trùng lịch phòng chiếu! Khung giờ này bị chồng lấn với suất "${conflictMovie?.title ?? "Khác"}" (${formatTimeVi(conflict.start_time)} – ${formatTimeVi(conflict.end_time)}).`,
        };
      }

      let created!: Showtime;
      commitState((prev) => {
        created = {
          id: nextNumericId(prev.showtimes),
          movie_id: input.movie_id,
          auditorium_id: input.auditorium_id,
          start_time: new Date(startMs).toISOString(),
          end_time: new Date(endMs).toISOString(),
          format: input.format,
          base_price: input.base_price,
          status: "scheduled",
        };
        return { ...prev, showtimes: [...prev.showtimes, created] };
      });
      return { ok: true, data: created };
    },
    [commitState]
  );

  const cancelShowtime = useCallback(
    (id: number): ActionResult => {
      commitState((prev) => ({
        ...prev,
        showtimes: prev.showtimes.map((st) => (st.id === id ? { ...st, status: "cancelled" } : st)),
      }));
      return { ok: true };
    },
    [commitState]
  );

  // --- ADMIN CRUD: COMBOS & VOUCHERS ---
  const upsertCombo = useCallback(
    (input: Omit<Combo, "id"> & { id?: number }): ActionResult<Combo> => {
      let saved!: Combo;
      commitState((prev) => {
        if (input.id) {
          saved = { ...(input as Combo) };
          return {
            ...prev,
            combos: prev.combos.map((c) => (c.id === input.id ? saved : c)),
          };
        }
        saved = {
          ...input,
          id: nextNumericId(prev.combos),
        };
        return { ...prev, combos: [...prev.combos, saved] };
      });
      return { ok: true, data: saved };
    },
    [commitState]
  );

  const deleteCombo = useCallback(
    (id: number): ActionResult => {
      commitState((prev) => ({
        ...prev,
        combos: prev.combos.filter((c) => c.id !== id),
      }));
      return { ok: true };
    },
    [commitState]
  );

  const upsertVoucher = useCallback(
    (input: Omit<Voucher, "id" | "used_count"> & { id?: number }): ActionResult<Voucher> => {
      const code = input.code.trim().toUpperCase();
      const duplicate = stateRef.current.vouchers.some(
        (v) => v.code.toUpperCase() === code && v.id !== input.id
      );
      if (duplicate) {
        return { ok: false, error: `Mã voucher "${code}" đã tồn tại.` };
      }

      let saved!: Voucher;
      commitState((prev) => {
        if (input.id) {
          const existing = prev.vouchers.find((v) => v.id === input.id);
          saved = {
            ...input,
            id: input.id,
            code,
            used_count: existing?.used_count ?? 0,
          };
          return {
            ...prev,
            vouchers: prev.vouchers.map((v) => (v.id === input.id ? saved : v)),
          };
        }
        saved = {
          ...input,
          id: nextNumericId(prev.vouchers),
          code,
          used_count: 0,
        };
        return { ...prev, vouchers: [...prev.vouchers, saved] };
      });
      return { ok: true, data: saved };
    },
    [commitState]
  );

  const deleteVoucher = useCallback(
    (id: number): ActionResult => {
      commitState((prev) => ({
        ...prev,
        vouchers: prev.vouchers.filter((v) => v.id !== id),
      }));
      return { ok: true };
    },
    [commitState]
  );

  // --- ADMIN: BOOKINGS & USERS ---
  const adminCancelBooking = useCallback(
    (bookingId: number): ActionResult => {
      commitState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                status: "cancelled",
                payment_status: b.payment_status === "paid" ? "refunded" : "failed",
              }
            : b
        ),
        bookingSeats: prev.bookingSeats.map((bs) =>
          bs.booking_id === bookingId ? { ...bs, is_active: false } : bs
        ),
      }));
      return { ok: true };
    },
    [commitState]
  );

  const updateUserRole = useCallback(
    (userId: string, role: UserRole): ActionResult => {
      if (userId === stateRef.current.currentUserId && role !== "admin") {
        return { ok: false, error: "Không thể tự hạ quyền quản trị viên của chính bạn." };
      }
      commitState((prev) => ({
        ...prev,
        profiles: prev.profiles.map((p) => (p.id === userId ? { ...p, role } : p)),
      }));
      return { ok: true };
    },
    [commitState]
  );

  const toggleUserActive = useCallback(
    (userId: string): ActionResult => {
      if (userId === stateRef.current.currentUserId) {
        return { ok: false, error: "Không thể tự khóa tài khoản đang đăng nhập." };
      }
      commitState((prev) => ({
        ...prev,
        profiles: prev.profiles.map((p) => (p.id === userId ? { ...p, is_active: !p.is_active } : p)),
      }));
      return { ok: true };
    },
    [commitState]
  );

  const resetDemoData = useCallback(() => {
    const fresh = createSeedState(new Date());
    fresh.currentUserId = stateRef.current.currentUserId;
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    }
    setState(fresh);
  }, []);

  const value = useMemo<VkuCineContextValue>(
    () => ({
      state,
      mounted,
      nowMs,
      currentUser,
      login,
      register,
      logout,
      quickLogin,
      purgeExpired,
      holdSeats,
      releaseSeatHolds,
      validateVoucher,
      createBookingFromHolds,
      confirmMockPayment,
      cancelOwnBooking,
      createMovie,
      updateMovie,
      deleteMovie,
      createCinema,
      updateCinema,
      deleteCinema,
      createAuditorium,
      regenerateAuditoriumSeats,
      updateAuditoriumSeats,
      createShowtime,
      cancelShowtime,
      upsertCombo,
      deleteCombo,
      upsertVoucher,
      deleteVoucher,
      adminCancelBooking,
      updateUserRole,
      toggleUserActive,
      resetDemoData,
    }),
    [
      state,
      mounted,
      nowMs,
      currentUser,
      login,
      register,
      logout,
      quickLogin,
      purgeExpired,
      holdSeats,
      releaseSeatHolds,
      validateVoucher,
      createBookingFromHolds,
      confirmMockPayment,
      cancelOwnBooking,
      createMovie,
      updateMovie,
      deleteMovie,
      createCinema,
      updateCinema,
      deleteCinema,
      createAuditorium,
      regenerateAuditoriumSeats,
      updateAuditoriumSeats,
      createShowtime,
      cancelShowtime,
      upsertCombo,
      deleteCombo,
      upsertVoucher,
      deleteVoucher,
      adminCancelBooking,
      updateUserRole,
      toggleUserActive,
      resetDemoData,
    ]
  );

  return <VkuCineContext.Provider value={value}>{children}</VkuCineContext.Provider>;
}

export function useVkuCine(): VkuCineContextValue {
  const ctx = useContext(VkuCineContext);
  if (!ctx) {
    throw new Error("useVkuCine must be used within VkuCineProvider");
  }
  return ctx;
}
