"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import QRCode from "react-qr-code";
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Smartphone,
  Wallet,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useVkuCine } from "@/lib/store/vkucine-store";
import { cn, formatCountdown, formatDateVi, formatTimeVi, formatVnd } from "@/lib/format";
import { STATIC_ANCHOR_DATE } from "@/lib/seed-data";
import type { PaymentMethod } from "@/types/domain";

const METHODS: Array<{
  id: PaymentMethod;
  name: string;
  subtitle: string;
  accent: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: "vnpay",
    name: "VNPay QR",
    subtitle: "Quét mã qua ứng dụng Ngân hàng / VNPay",
    accent: "border-sky-500/50 bg-sky-500/10 text-sky-300",
    icon: ShieldCheck,
  },
  {
    id: "momo",
    name: "Ví MoMo",
    subtitle: "Thanh toán tức thì bằng Ví điện tử MoMo",
    accent: "border-pink-500/50 bg-pink-500/10 text-pink-300",
    icon: Smartphone,
  },
  {
    id: "qr_banking",
    name: "Chuyển khoản QR Banking",
    subtitle: "VietQR 24/7 — Tự động đối soát mã đơn",
    accent: "border-emerald-500/50 bg-emerald-500/10 text-emerald-300",
    icon: Building2,
  },
];

export function CheckoutClient({ bookingId }: { bookingId: number }) {
  const router = useRouter();
  const { state, mounted, currentUser, confirmMockPayment, purgeExpired } = useVkuCine();
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>("vnpay");
  const [nowMs, setNowMs] = useState(() => STATIC_ANCHOR_DATE.getTime());

  const booking = useMemo(
    () => state.bookings.find((b) => b.id === bookingId),
    [state.bookings, bookingId]
  );

  const showtime = useMemo(
    () => (booking ? state.showtimes.find((st) => st.id === booking.showtime_id) : undefined),
    [state.showtimes, booking]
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

  const seats = useMemo(
    () => state.bookingSeats.filter((bs) => bs.booking_id === bookingId),
    [state.bookingSeats, bookingId]
  );
  const combos = useMemo(
    () => state.bookingCombos.filter((bc) => bc.booking_id === bookingId),
    [state.bookingCombos, bookingId]
  );

  useEffect(() => {
    const syncId = window.setTimeout(() => setNowMs(Date.now()), 0);
    if (!booking || booking.status !== "pending" || !booking.expires_at) {
      return () => window.clearTimeout(syncId);
    }
    const timer = window.setInterval(() => {
      const current = Date.now();
      setNowMs(current);
      if (booking.expires_at && new Date(booking.expires_at).getTime() <= current) {
        purgeExpired();
        toast.error("Đơn đặt vé đã hết thời gian thanh toán.");
      }
    }, 1000);
    return () => {
      window.clearTimeout(syncId);
      window.clearInterval(timer);
    };
  }, [booking, purgeExpired]);

  const secondsLeft =
    booking?.expires_at && booking.status === "pending"
      ? Math.max(0, Math.floor((new Date(booking.expires_at).getTime() - nowMs) / 1000))
      : 0;

  const handleConfirm = (outcome: "success" | "failed") => {
    if (!booking) return;
    const res = confirmMockPayment(booking.id, outcome, selectedMethod);
    if (!res.ok) {
      toast.error(res.error || "Xử lý thanh toán thất bại.");
      return;
    }
    if (outcome === "success") {
      toast.success("Thanh toán thành công! Vé điện tử QR đã sẵn sàng.");
      router.push(`/my-tickets/${booking.booking_code}`);
    } else {
      toast.info("Đã hủy thanh toán và giải phóng ghế.");
      router.push(`/booking/${booking.showtime_id}`);
    }
  };

  if (!mounted) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="h-96 animate-pulse rounded-2xl border border-white/10 bg-[#121218]" />
      </div>
    );
  }

  if (!booking || !showtime || !movie || !auditorium || !cinema) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-white">Không tìm thấy đơn thanh toán</h1>
        <Link
          href="/my-tickets"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-bold text-white"
        >
          Về trang Vé của tôi
        </Link>
      </div>
    );
  }

  if (currentUser && booking.user_id !== currentUser.id && currentUser.role !== "admin") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-white">Bạn không có quyền truy cập đơn hàng này</h1>
        <Link href="/" className="mt-4 inline-block text-sm text-rose-400">
          Về trang chủ
        </Link>
      </div>
    );
  }

  if (booking.status === "confirmed") {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-400" />
        <h1 className="mt-4 text-2xl font-extrabold text-white">Đơn hàng đã thanh toán thành công</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Mã vé: <span className="font-mono font-bold text-amber-400">{booking.booking_code}</span>
        </p>
        <Link
          href={`/my-tickets/${booking.booking_code}`}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-6 py-3 text-sm font-bold text-white"
        >
          Mở Vé Điện Tử QR
        </Link>
      </div>
    );
  }

  if (booking.status === "expired" || booking.status === "cancelled") {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <AlertTriangle className="mx-auto h-14 w-14 text-rose-400" />
        <h1 className="mt-4 text-2xl font-extrabold text-white">
          {booking.status === "expired"
            ? "Đơn đặt vé đã hết hạn giữ ghế"
            : "Đơn đặt vé đã bị hủy"}
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Các ghế trong đơn đã được giải phóng tự động để khách hàng khác có thể đặt.
        </p>
        <Link
          href={`/booking/${booking.showtime_id}`}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-6 py-3 text-sm font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Chọn lại ghế suất chiếu này
        </Link>
      </div>
    );
  }

  const qrPaymentPayload = `VKUCINE|PAY|${selectedMethod.toUpperCase()}|${booking.booking_code}|${booking.total_amount}`;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-rose-400">
            Thanh toán giả lập
          </span>
          <h1 className="mt-1 text-2xl font-extrabold text-white">
            Đơn{" "}
            <span className="font-mono text-amber-400">{booking.booking_code}</span>
          </h1>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-amber-300">
          <Clock className="h-4 w-4 animate-pulse" />
          <span className="text-xs">Hết hạn sau:</span>
          <span className="font-mono text-lg font-extrabold">{formatCountdown(secondsLeft)}</span>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Payment Method & Mock Gateway */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl border border-white/10 bg-[#121218] p-6">
            <h2 className="flex items-center gap-2 text-base font-bold text-white">
              <Wallet className="h-5 w-5 text-rose-500" />
              Chọn phương thức thanh toán
            </h2>

            <div className="mt-4 space-y-3">
              {METHODS.map((method) => {
                const Icon = method.icon;
                const active = selectedMethod === method.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => setSelectedMethod(method.id)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-xl border p-4 text-left transition",
                      active
                        ? "border-rose-500 bg-rose-950/20"
                        : "border-white/10 bg-[#09090B] hover:border-white/25"
                    )}
                  >
                    <div className="flex items-center gap-3.5">
                      <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl border", method.accent)}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">{method.name}</p>
                        <p className="text-xs text-zinc-400">{method.subtitle}</p>
                      </div>
                    </div>
                    <div
                      className={cn(
                        "h-4 w-4 rounded-full border-2",
                        active ? "border-rose-500 bg-rose-500" : "border-zinc-600"
                      )}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mock QR Payment Gateway Panel */}
          <div className="rounded-2xl border border-white/10 bg-[#121218] p-6">
            <div className="flex flex-col items-center gap-6 sm:flex-row">
              <div className="shrink-0 rounded-2xl bg-white p-3.5 shadow-xl">
                <QRCode value={qrPaymentPayload} size={148} />
              </div>
              <div className="space-y-2 text-sm">
                <span className="inline-block rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-300 border border-amber-500/30">
                  MÔI TRƯỜNG GIẢ LẬP DEMO PTTKHT
                </span>
                <p className="text-zinc-300">
                  Cổng thanh toán: <strong className="text-white">{METHODS.find((m) => m.id === selectedMethod)?.name}</strong>
                </p>
                <p className="text-zinc-300">
                  Nội dung CK:{" "}
                  <span className="font-mono font-bold text-amber-400">{booking.booking_code}</span>
                </p>
                <p className="text-zinc-300">
                  Số tiền:{" "}
                  <span className="font-mono text-lg font-extrabold text-white">
                    {formatVnd(booking.total_amount)}
                  </span>
                </p>
                <p className="text-xs text-zinc-500">
                  Nhấn nút xác nhận bên dưới để mô phỏng kết quả callback từ cổng thanh toán.
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => handleConfirm("success")}
                className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-500"
              >
                <CheckCircle2 className="h-4 w-4" />
                Xác nhận thanh toán thành công
              </button>
              <button
                type="button"
                onClick={() => handleConfirm("failed")}
                className="flex items-center justify-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 py-3 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/20"
              >
                <XCircle className="h-4 w-4" />
                Hủy / Giả lập lỗi thanh toán
              </button>
            </div>
          </div>
        </div>

        {/* Order Details Summary */}
        <aside className="lg:col-span-5">
          <div className="rounded-2xl border border-white/10 bg-[#121218] p-6 space-y-4">
            <h2 className="text-base font-bold text-white border-b border-white/10 pb-3">
              Thông tin đơn đặt vé
            </h2>
            <div>
              <p className="text-base font-bold text-white">{movie.title}</p>
              <p className="mt-1 text-xs text-zinc-400">{cinema.name}</p>
              <p className="text-xs text-zinc-400">
                {auditorium.name} • {showtime.format}
              </p>
              <p className="mt-1 text-xs text-zinc-200 font-semibold">
                Suất:{" "}
                <span className="font-mono text-rose-400">{formatTimeVi(showtime.start_time)}</span>{" "}
                — {formatDateVi(showtime.start_time)}
              </p>
            </div>

            <div className="border-t border-white/10 pt-3 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-zinc-400">Ghế ({seats.length})</span>
                <span className="font-mono font-bold text-white">
                  {seats.map((s) => s.seat_code).join(", ")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Tiền vé</span>
                <span className="font-mono text-zinc-200">{formatVnd(booking.seats_subtotal)}</span>
              </div>
              {combos.length > 0 && (
                <>
                  {combos.map((c) => (
                    <div key={c.id} className="flex justify-between text-zinc-300">
                      <span>
                        {c.quantity}× {c.combo_name}
                      </span>
                      <span className="font-mono">{formatVnd(c.total_price)}</span>
                    </div>
                  ))}
                </>
              )}
              {booking.discount_amount > 0 && (
                <div className="flex justify-between text-emerald-400 font-semibold">
                  <span>Giảm giá voucher</span>
                  <span className="font-mono">-{formatVnd(booking.discount_amount)}</span>
                </div>
              )}
            </div>

            <div className="border-t border-white/10 pt-4 flex items-center justify-between">
              <span className="text-sm font-bold text-white">Tổng thanh toán</span>
              <span className="font-mono text-2xl font-extrabold text-amber-400">
                {formatVnd(booking.total_amount)}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
