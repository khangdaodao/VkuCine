"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Lock,
  Minus,
  Plus,
  Popcorn,
  Sparkles,
  Tag,
  Ticket,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useVkuCine } from "@/lib/store/vkucine-store";
import {
  cn,
  formatCountdown,
  formatDateVi,
  formatTimeVi,
  formatVnd,
} from "@/lib/format";
import type { Seat } from "@/types/domain";
import { STATIC_ANCHOR_DATE } from "@/lib/seed-data";
import { MoviePoster } from "@/components/ui/MoviePoster";

export function BookingClient({ showtimeId }: { showtimeId: number }) {
  const router = useRouter();
  const {
    state,
    mounted,
    currentUser,
    holdSeats,
    releaseSeatHolds,
    validateVoucher,
    createBookingFromHolds,
    quickLogin,
  } = useVkuCine();

  const [step, setStep] = useState<1 | 2>(1);
  const [comboQty, setComboQty] = useState<Record<number, number>>({});
  const [voucherInput, setVoucherInput] = useState("");
  const [appliedVoucherCode, setAppliedVoucherCode] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState(() => STATIC_ANCHOR_DATE.getTime());
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const showtime = useMemo(
    () => state.showtimes.find((st) => st.id === showtimeId),
    [state.showtimes, showtimeId]
  );
  const movie = useMemo(
    () => (showtime ? state.movies.find((m) => m.id === showtime.movie_id) : undefined),
    [state.movies, showtime]
  );
  const auditorium = useMemo(
    () => (showtime ? state.auditoriums.find((a) => a.id === showtime.auditorium_id) : undefined),
    [state.auditoriums, showtime]
  );
  const cinema = useMemo(
    () => (auditorium ? state.cinemas.find((c) => c.id === auditorium.cinema_id) : undefined),
    [state.cinemas, auditorium]
  );

  const auditoriumSeats = useMemo(() => {
    if (!auditorium) return [];
    return state.seats
      .filter((s) => s.auditorium_id === auditorium.id)
      .sort((a, b) =>
        a.row_label === b.row_label
          ? a.seat_number - b.seat_number
          : a.row_label.localeCompare(b.row_label)
      );
  }, [state.seats, auditorium]);

  const seatsByRow = useMemo(() => {
    const map = new Map<string, Seat[]>();
    auditoriumSeats.forEach((seat) => {
      if (!map.has(seat.row_label)) map.set(seat.row_label, []);
      map.get(seat.row_label)!.push(seat);
    });
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [auditoriumSeats]);

  // Active sold seats
  const soldSeatIds = useMemo(() => {
    return new Set(
      state.bookingSeats
        .filter((bs) => bs.showtime_id === showtimeId && bs.is_active)
        .map((bs) => bs.seat_id)
    );
  }, [state.bookingSeats, showtimeId]);

  // Active holds (mine vs others)
  const myHeldSeatIds = useMemo(() => {
    if (!currentUser) return [];
    return state.seatHolds
      .filter(
        (h) =>
          h.showtime_id === showtimeId &&
          h.user_id === currentUser.id &&
          new Date(h.expires_at).getTime() > nowMs
      )
      .map((h) => h.seat_id);
  }, [state.seatHolds, showtimeId, currentUser, nowMs]);

  const otherHeldSeatIds = useMemo(() => {
    return new Set(
      state.seatHolds
        .filter(
          (h) =>
            h.showtime_id === showtimeId &&
            h.user_id !== currentUser?.id &&
            new Date(h.expires_at).getTime() > nowMs
        )
        .map((h) => h.seat_id)
    );
  }, [state.seatHolds, showtimeId, currentUser, nowMs]);

  const myHoldExpiresAt = useMemo(() => {
    if (!currentUser) return null;
    const hold = state.seatHolds.find(
      (h) =>
        h.showtime_id === showtimeId &&
        h.user_id === currentUser.id &&
        new Date(h.expires_at).getTime() > nowMs
    );
    return hold?.expires_at ?? null;
  }, [state.seatHolds, showtimeId, currentUser, nowMs]);

  const secondsLeft = myHoldExpiresAt
    ? Math.max(0, Math.floor((new Date(myHoldExpiresAt).getTime() - nowMs) / 1000))
    : 0;

  // Tick every 1s when holds exist
  useEffect(() => {
    const syncId = window.setTimeout(() => setNowMs(Date.now()), 0);
    if (!myHoldExpiresAt) {
      return () => window.clearTimeout(syncId);
    }
    const id = window.setInterval(() => {
      const current = Date.now();
      setNowMs(current);
      if (new Date(myHoldExpiresAt).getTime() <= current) {
        releaseSeatHolds(showtimeId);
        setStep(1);
        toast.warning("Hết thời gian giữ ghế (7 phút). Vui lòng chọn lại ghế!");
      }
    }, 1000);
    return () => {
      window.clearTimeout(syncId);
      window.clearInterval(id);
    };
  }, [myHoldExpiresAt, releaseSeatHolds, showtimeId]);

  const selectedSeats = useMemo(() => {
    const idSet = new Set(myHeldSeatIds);
    return auditoriumSeats.filter((s) => idSet.has(s.id));
  }, [auditoriumSeats, myHeldSeatIds]);

  const seatsSubtotal = useMemo(() => {
    if (!showtime) return 0;
    return selectedSeats.reduce((sum, s) => sum + showtime.base_price + s.price_modifier, 0);
  }, [selectedSeats, showtime]);

  const activeCombos = useMemo(
    () => state.combos.filter((c) => c.is_active),
    [state.combos]
  );

  const combosSubtotal = useMemo(() => {
    return activeCombos.reduce((sum, c) => sum + c.price * (comboQty[c.id] ?? 0), 0);
  }, [activeCombos, comboQty]);

  const grossTotal = seatsSubtotal + combosSubtotal;

  const voucherCheck = useMemo(() => {
    if (!appliedVoucherCode) return null;
    return validateVoucher(appliedVoucherCode, grossTotal);
  }, [appliedVoucherCode, grossTotal, validateVoucher]);

  const discountAmount = voucherCheck?.valid ? voucherCheck.discountAmount : 0;
  const finalTotal = Math.max(0, grossTotal - discountAmount);

  const handleToggleSeat = (seat: Seat) => {
    if (!seat.is_active) return;
    if (soldSeatIds.has(seat.id) || otherHeldSeatIds.has(seat.id)) {
      toast.error(`Ghế ${seat.seat_code} đã có người đặt hoặc đang được giữ.`);
      return;
    }
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }

    const exists = myHeldSeatIds.includes(seat.id);
    const nextIds = exists
      ? myHeldSeatIds.filter((id) => id !== seat.id)
      : [...myHeldSeatIds, seat.id];

    const res = holdSeats(showtimeId, nextIds, 7);
    if (!res.ok) {
      toast.error(res.error || "Không thể giữ ghế.");
    }
  };

  const handleApplyVoucher = (codeToApply?: string) => {
    const code = (codeToApply ?? voucherInput).trim().toUpperCase();
    if (!code) {
      setAppliedVoucherCode(null);
      return;
    }
    const check = validateVoucher(code, grossTotal);
    if (!check.valid) {
      toast.error(check.error || "Mã giảm giá không hợp lệ.");
      return;
    }
    setVoucherInput(code);
    setAppliedVoucherCode(code);
    toast.success(`Áp dụng mã ${code} thành công! Giảm ${formatVnd(check.discountAmount)}`);
  };

  const handleProceedToCheckout = () => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    if (selectedSeats.length === 0) {
      toast.error("Vui lòng chọn ít nhất 1 ghế.");
      return;
    }
    const combosPayload = Object.entries(comboQty)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => ({ comboId: Number(id), quantity: qty }));

    const res = createBookingFromHolds({
      showtimeId,
      combos: combosPayload,
      voucherCode: appliedVoucherCode,
      paymentMethod: "vnpay",
    });

    if (!res.ok || !res.data) {
      toast.error(res.error || "Không thể tạo đơn đặt vé.");
      return;
    }
    router.push(`/checkout/${res.data.id}`);
  };

  if (!mounted) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-2xl border border-white/10 bg-[#121218]" />
      </div>
    );
  }

  if (!showtime || !movie || !auditorium || !cinema) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <Ticket className="mx-auto h-12 w-12 text-zinc-600" />
        <h1 className="mt-4 text-2xl font-bold text-white">Không tìm thấy suất chiếu</h1>
        <Link
          href="/movies"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Xem phim đang chiếu
        </Link>
      </div>
    );
  }

  if (showtime.status !== "scheduled") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-white">Suất chiếu này đã ngừng mở bán</h1>
        <Link
          href={`/movies/${movie.slug}`}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Chọn suất chiếu khác
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Progress + Countdown Bar */}
      <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#121218] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link
            href={`/movies/${movie.slug}`}
            className="rounded-xl border border-white/10 bg-[#09090B] p-2 text-zinc-300 hover:text-white"
            aria-label="Quay lại"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold">
            <button
              type="button"
              onClick={() => setStep(1)}
              className={cn(
                "rounded-lg px-3 py-1.5 transition",
                step === 1 ? "bg-rose-600 text-white" : "bg-white/5 text-zinc-400"
              )}
            >
              1. Ghế
            </button>
            <span className="text-zinc-600">→</span>
            <button
              type="button"
              onClick={() => selectedSeats.length > 0 && setStep(2)}
              disabled={selectedSeats.length === 0}
              className={cn(
                "rounded-lg px-3 py-1.5 transition disabled:opacity-40",
                step === 2 ? "bg-rose-600 text-white" : "bg-white/5 text-zinc-400"
              )}
            >
              2. Bắp nước & Mã giảm
            </button>
            <span className="text-zinc-600">→</span>
            <span className="rounded-lg bg-white/5 px-3 py-1.5 text-zinc-500">3. Thanh toán</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {myHoldExpiresAt ? (
            <div className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2 text-amber-300">
              <Clock className="h-4 w-4 animate-pulse" />
              <span className="text-xs font-medium">Thời gian giữ ghế:</span>
              <span className="font-mono text-base font-extrabold">
                {formatCountdown(secondsLeft)}
              </span>
            </div>
          ) : (
            <div className="text-xs text-zinc-400">
              Chọn ghế để bắt đầu giữ chỗ trong <strong className="text-white">07:00</strong>
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* LEFT MAIN CONTENT */}
        <div className="lg:col-span-8">
          {step === 1 ? (
            <div className="rounded-2xl border border-white/10 bg-[#121218] p-5 sm:p-7">
              {/* Screen Arc */}
              <div className="mx-auto mb-10 max-w-lg text-center">
                <div className="cinema-screen-arc mx-auto h-6 w-full" />
                <p className="mt-2 text-[11px] font-bold tracking-[0.35em] text-zinc-400 uppercase">
                  Màn hình chiếu ({auditorium.screen_type})
                </p>
              </div>

              {/* Seat Matrix */}
              <div className="overflow-x-auto pb-4">
                <div className="mx-auto flex w-fit flex-col gap-2.5">
                  {seatsByRow.map(([rowLabel, rowSeats]) => (
                    <div key={rowLabel} className="flex items-center gap-2">
                      <span className="w-6 text-center font-mono text-xs font-bold text-zinc-500">
                        {rowLabel}
                      </span>

                      <div className="flex items-center gap-1.5 sm:gap-2">
                        {rowSeats.map((seat, idx) => {
                          const isSold = soldSeatIds.has(seat.id);
                          const isHeldOther = otherHeldSeatIds.has(seat.id);
                          const isMine = myHeldSeatIds.includes(seat.id);
                          const isMidAisle = idx === Math.floor(rowSeats.length / 2);

                          if (!seat.is_active) {
                            return (
                              <div
                                key={seat.id}
                                className={cn(
                                  "h-8 w-8 sm:h-9 sm:w-9",
                                  isMidAisle && "ml-3 sm:ml-5"
                                )}
                              />
                            );
                          }

                          return (
                            <button
                              key={seat.id}
                              type="button"
                              onClick={() => handleToggleSeat(seat)}
                              disabled={isSold || isHeldOther}
                              title={`${seat.seat_code} • ${
                                seat.seat_type === "vip"
                                  ? "Ghế VIP"
                                  : seat.seat_type === "couple"
                                  ? "Ghế Đôi"
                                  : "Ghế Thường"
                              } — ${formatVnd(showtime.base_price + seat.price_modifier)}`}
                              className={cn(
                                "relative flex h-8 items-center justify-center rounded-lg border font-mono text-[11px] font-bold transition",
                                seat.seat_type === "couple" ? "w-11 sm:w-12" : "w-8 sm:w-9 sm:h-9",
                                isMidAisle && "ml-3 sm:ml-5",
                                isSold &&
                                  "border-white/5 bg-zinc-900/90 text-zinc-700 cursor-not-allowed",
                                isHeldOther &&
                                  "border-amber-500/40 bg-amber-500/15 text-amber-300 cursor-not-allowed",
                                isMine &&
                                  "border-rose-400 bg-rose-600 text-white shadow-md shadow-rose-600/40 scale-105",
                                !isSold &&
                                  !isHeldOther &&
                                  !isMine &&
                                  seat.seat_type === "standard" &&
                                  "border-zinc-700 bg-zinc-800/80 text-zinc-200 hover:border-rose-400 hover:bg-zinc-700",
                                !isSold &&
                                  !isHeldOther &&
                                  !isMine &&
                                  seat.seat_type === "vip" &&
                                  "border-amber-500/60 bg-amber-950/35 text-amber-300 hover:border-amber-400 hover:bg-amber-900/40",
                                !isSold &&
                                  !isHeldOther &&
                                  !isMine &&
                                  seat.seat_type === "couple" &&
                                  "border-pink-500/60 bg-pink-950/35 text-pink-300 hover:border-pink-400 hover:bg-pink-900/40"
                              )}
                            >
                              {isSold ? (
                                <X className="h-3.5 w-3.5" />
                              ) : isHeldOther ? (
                                <Lock className="h-3 w-3" />
                              ) : (
                                seat.seat_code
                              )}
                            </button>
                          );
                        })}
                      </div>

                      <span className="w-6 text-center font-mono text-xs font-bold text-zinc-500">
                        {rowLabel}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Seat Legend */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-4 border-t border-white/10 pt-5 text-xs text-zinc-300">
                <div className="flex items-center gap-2">
                  <span className="h-5 w-5 rounded border border-zinc-700 bg-zinc-800/80" />
                  <span>Thường ({formatVnd(showtime.base_price)})</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-5 w-5 rounded border border-amber-500/60 bg-amber-950/35" />
                  <span>VIP ({formatVnd(showtime.base_price + 25000)})</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-5 w-7 rounded border border-pink-500/60 bg-pink-950/35" />
                  <span>Ghế Đôi ({formatVnd(showtime.base_price + 75000)})</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-5 w-5 rounded border border-rose-400 bg-rose-600" />
                  <span>Đang chọn</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded border border-amber-500/40 bg-amber-500/15 text-amber-300">
                    <Lock className="h-3 w-3" />
                  </span>
                  <span>Đang có người giữ</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded border border-white/5 bg-zinc-900 text-zinc-600">
                    <X className="h-3 w-3" />
                  </span>
                  <span>Đã bán</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Combos Selection */}
              <div className="rounded-2xl border border-white/10 bg-[#121218] p-6">
                <div className="flex items-center gap-2 text-base font-bold text-white">
                  <Popcorn className="h-5 w-5 text-rose-500" />
                  Combo Bắp & Nước
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {activeCombos.map((combo) => {
                    const qty = comboQty[combo.id] ?? 0;
                    return (
                      <div
                        key={combo.id}
                        className={cn(
                          "flex flex-col justify-between rounded-xl border p-4 transition",
                          qty > 0
                            ? "border-rose-500/60 bg-rose-950/15"
                            : "border-white/10 bg-[#09090B]"
                        )}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-sm font-bold text-white">{combo.name}</h3>
                            <span className="font-mono text-sm font-bold text-amber-400 shrink-0">
                              {formatVnd(combo.price)}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-zinc-400">{combo.description}</p>
                        </div>

                        <div className="mt-4 flex items-center justify-end gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              setComboQty((prev) => ({
                                ...prev,
                                [combo.id]: Math.max(0, (prev[combo.id] ?? 0) - 1),
                              }))
                            }
                            disabled={qty === 0}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white hover:bg-white/10 disabled:opacity-35"
                            aria-label={`Giảm ${combo.name}`}
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-6 text-center font-mono text-sm font-bold text-white">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setComboQty((prev) => ({
                                ...prev,
                                [combo.id]: Math.min(10, (prev[combo.id] ?? 0) + 1),
                              }))
                            }
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-600 text-white hover:bg-rose-500"
                            aria-label={`Thêm ${combo.name}`}
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Voucher Input */}
              <div className="rounded-2xl border border-white/10 bg-[#121218] p-6">
                <div className="flex items-center gap-2 text-base font-bold text-white">
                  <Tag className="h-5 w-5 text-amber-400" />
                  Mã Giảm Giá (Voucher)
                </div>

                <div className="mt-4 flex gap-2">
                  <input
                    type="text"
                    value={voucherInput}
                    onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
                    placeholder="Nhập mã (VD: VKU20, STUDENT50...)"
                    className="flex-1 rounded-xl border border-white/10 bg-[#09090B] px-4 py-2.5 font-mono text-sm uppercase text-white placeholder:normal-case placeholder:text-zinc-500 focus:border-rose-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleApplyVoucher()}
                    className="rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-zinc-950 hover:bg-amber-400"
                  >
                    Áp dụng
                  </button>
                  {appliedVoucherCode && (
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedVoucherCode(null);
                        setVoucherInput("");
                      }}
                      className="rounded-xl border border-white/10 px-3 py-2.5 text-xs text-zinc-400 hover:text-white"
                    >
                      Bỏ mã
                    </button>
                  )}
                </div>

                {voucherCheck && (
                  <p
                    className={cn(
                      "mt-2 text-xs font-medium",
                      voucherCheck.valid ? "text-emerald-400" : "text-rose-400"
                    )}
                  >
                    {voucherCheck.valid
                      ? `Đã áp dụng mã ${appliedVoucherCode}: Giảm ${formatVnd(voucherCheck.discountAmount)}`
                      : voucherCheck.error}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap gap-2">
                  {state.vouchers
                    .filter((v) => v.is_active)
                    .map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => handleApplyVoucher(v.code)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-amber-500/40 bg-amber-500/5 px-3 py-1.5 text-xs text-amber-300 hover:bg-amber-500/15"
                      >
                        <Sparkles className="h-3 w-3" />
                        <span className="font-mono font-bold">{v.code}</span>
                      </button>
                    ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT ORDER SUMMARY SIDEBAR */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-2xl border border-white/10 bg-[#121218] p-5 space-y-5">
            <div className="flex gap-3.5 border-b border-white/10 pb-4">
              <MoviePoster
                src={movie.poster_url}
                title={movie.title}
                compact
                className="h-24 w-16 shrink-0 rounded-lg"
              />
              <div className="min-w-0">
                <span className="rounded bg-rose-600/20 px-2 py-0.5 text-[10px] font-bold text-rose-400">
                  {movie.age_rating} • {showtime.format}
                </span>
                <h2 className="mt-1.5 text-base font-bold text-white line-clamp-2">
                  {movie.title}
                </h2>
                <p className="mt-1 text-xs text-zinc-400">{cinema.name}</p>
                <p className="text-xs text-zinc-400">
                  {auditorium.name} •{" "}
                  <span className="font-mono font-bold text-zinc-200">
                    {formatTimeVi(showtime.start_time)}
                  </span>{" "}
                  ({formatDateVi(showtime.start_time)})
                </p>
              </div>
            </div>

            {/* Selected Seats */}
            <div>
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Ghế đã chọn ({selectedSeats.length}/8)</span>
                <span className="font-mono font-semibold text-zinc-200">
                  {formatVnd(seatsSubtotal)}
                </span>
              </div>
              {selectedSeats.length === 0 ? (
                <p className="mt-2 rounded-xl border border-dashed border-white/10 bg-[#09090B] p-3 text-center text-xs text-zinc-500">
                  Chưa chọn ghế nào. Nhấp vào sơ đồ bên trái.
                </p>
              ) : (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {selectedSeats.map((s) => (
                    <span
                      key={s.id}
                      className="inline-flex items-center gap-1 rounded-md bg-rose-600/20 border border-rose-500/40 px-2 py-1 font-mono text-xs font-bold text-rose-300"
                    >
                      {s.seat_code}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Selected Combos */}
            {combosSubtotal > 0 && (
              <div className="border-t border-white/10 pt-3 space-y-1.5 text-xs">
                <p className="text-zinc-400">Bắp nước kèm theo</p>
                {activeCombos
                  .filter((c) => (comboQty[c.id] ?? 0) > 0)
                  .map((c) => (
                    <div key={c.id} className="flex justify-between text-zinc-200">
                      <span>
                        {comboQty[c.id]}× {c.name}
                      </span>
                      <span className="font-mono">
                        {formatVnd(c.price * (comboQty[c.id] ?? 0))}
                      </span>
                    </div>
                  ))}
              </div>
            )}

            {/* Totals */}
            <div className="border-t border-white/10 pt-3 space-y-2 text-sm">
              <div className="flex justify-between text-zinc-400 text-xs">
                <span>Tạm tính</span>
                <span className="font-mono">{formatVnd(grossTotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-400 text-xs font-semibold">
                  <span>Giảm giá ({appliedVoucherCode})</span>
                  <span className="font-mono">-{formatVnd(discountAmount)}</span>
                </div>
              )}
              <div className="flex items-center justify-between pt-2 border-t border-white/10">
                <span className="font-bold text-white">Tổng thanh toán</span>
                <span className="font-mono text-xl font-extrabold text-amber-400">
                  {formatVnd(finalTotal)}
                </span>
              </div>
            </div>

            {/* CTA Buttons */}
            {step === 1 ? (
              <button
                type="button"
                onClick={() => {
                  if (!currentUser) {
                    setAuthModalOpen(true);
                    return;
                  }
                  if (selectedSeats.length === 0) {
                    toast.error("Vui lòng chọn ít nhất 1 ghế trước khi tiếp tục.");
                    return;
                  }
                  setStep(2);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 py-3 text-sm font-bold text-white shadow-lg shadow-rose-600/25 transition hover:bg-rose-500"
              >
                Tiếp tục chọn Bắp Nước
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleProceedToCheckout}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 py-3 text-sm font-bold text-white shadow-lg shadow-rose-600/25 transition hover:bg-rose-500"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Chuyển đến Thanh toán
                </button>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="w-full rounded-xl border border-white/10 py-2.5 text-xs font-semibold text-zinc-300 hover:bg-white/5"
                >
                  ← Quay lại sửa ghế
                </button>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Quick Auth Prompt Modal when unauthenticated user clicks seat */}
      {authModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setAuthModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-white/10 bg-[#121218] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-extrabold text-white">Đăng nhập để giữ ghế</h3>
            <p className="mt-1.5 text-sm text-zinc-400">
              Hệ thống cần xác định tài khoản để giữ ghế cho riêng bạn trong 7 phút và xuất vé QR.
            </p>
            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  quickLogin("customer");
                  setAuthModalOpen(false);
                  toast.success("Đã đăng nhập nhanh tài khoản Khách hàng Demo!");
                }}
                className="w-full rounded-xl bg-rose-600 py-2.5 text-sm font-bold text-white hover:bg-rose-500"
              >
                Đăng nhập nhanh (Khách hàng Demo)
              </button>
              <Link
                href={`/login?next=/booking/${showtimeId}`}
                className="block w-full rounded-xl border border-white/15 bg-white/5 py-2.5 text-center text-sm font-semibold text-white hover:bg-white/10"
              >
                Đến trang Đăng nhập / Đăng ký
              </Link>
              <button
                type="button"
                onClick={() => setAuthModalOpen(false)}
                className="w-full py-2 text-xs text-zinc-400 hover:text-white"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
