import React from "react";
import type { BookingStatus, MovieStatus, PaymentStatus, ShowtimeStatus } from "@/types/domain";
import { cn } from "@/lib/format";

const BOOKING_STATUS_MAP: Record<BookingStatus, { label: string; className: string }> = {
  pending: {
    label: "Chờ thanh toán",
    className: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  },
  confirmed: {
    label: "Đã xác nhận",
    className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  },
  cancelled: {
    label: "Đã hủy",
    className: "bg-rose-500/15 text-rose-400 border-rose-500/30",
  },
  expired: {
    label: "Hết hạn",
    className: "bg-zinc-500/15 text-zinc-400 border-zinc-500/30",
  },
};

const MOVIE_STATUS_MAP: Record<MovieStatus, { label: string; className: string }> = {
  now_showing: {
    label: "Đang chiếu",
    className: "bg-rose-500/15 text-rose-400 border-rose-500/30",
  },
  coming_soon: {
    label: "Sắp chiếu",
    className: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  },
  ended: {
    label: "Ngừng chiếu",
    className: "bg-zinc-500/15 text-zinc-400 border-zinc-500/30",
  },
};

const PAYMENT_STATUS_MAP: Record<PaymentStatus, { label: string; className: string }> = {
  unpaid: { label: "Chưa thanh toán", className: "bg-amber-500/15 text-amber-300 border-amber-500/30" },
  paid: { label: "Đã thanh toán", className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
  failed: { label: "Thất bại", className: "bg-rose-500/15 text-rose-400 border-rose-500/30" },
  refunded: { label: "Đã hoàn tiền", className: "bg-sky-500/15 text-sky-400 border-sky-500/30" },
};

const SHOWTIME_STATUS_MAP: Record<ShowtimeStatus, { label: string; className: string }> = {
  scheduled: { label: "Đang mở bán", className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
  cancelled: { label: "Đã hủy", className: "bg-rose-500/15 text-rose-400 border-rose-500/30" },
  completed: { label: "Đã chiếu", className: "bg-zinc-500/15 text-zinc-400 border-zinc-500/30" },
};

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  const cfg = BOOKING_STATUS_MAP[status];
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold", cfg.className)}>
      {cfg.label}
    </span>
  );
}

export function MovieStatusBadge({ status }: { status: MovieStatus }) {
  const cfg = MOVIE_STATUS_MAP[status];
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold", cfg.className)}>
      {cfg.label}
    </span>
  );
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const cfg = PAYMENT_STATUS_MAP[status];
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold", cfg.className)}>
      {cfg.label}
    </span>
  );
}

export function ShowtimeStatusBadge({ status }: { status: ShowtimeStatus }) {
  const cfg = SHOWTIME_STATUS_MAP[status];
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold", cfg.className)}>
      {cfg.label}
    </span>
  );
}
