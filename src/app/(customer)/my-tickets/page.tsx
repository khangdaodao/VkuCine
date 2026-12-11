"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Calendar, Clock, MapPin, QrCode, Ticket } from "lucide-react";
import { useVkuCine } from "@/lib/store/vkucine-store";
import { cn, formatDateVi, formatTimeVi, formatVnd } from "@/lib/format";
import { BookingStatusBadge } from "@/components/ui/StatusBadge";
import { MoviePoster } from "@/components/ui/MoviePoster";

export default function MyTicketsPage() {
  const { state, mounted, nowMs, currentUser, quickLogin } = useVkuCine();
  const [tab, setTab] = useState<"upcoming" | "history" | "cancelled">("upcoming");

  const myBookings = useMemo(() => {
    if (!currentUser) return [];
    return state.bookings
      .filter((b) => b.user_id === currentUser.id)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  }, [state.bookings, currentUser]);

  const showtimeMap = useMemo(
    () => new Map(state.showtimes.map((s) => [s.id, s])),
    [state.showtimes]
  );
  const movieMap = useMemo(() => new Map(state.movies.map((m) => [m.id, m])), [state.movies]);
  const audMap = useMemo(
    () => new Map(state.auditoriums.map((a) => [a.id, a])),
    [state.auditoriums]
  );
  const cinemaMap = useMemo(() => new Map(state.cinemas.map((c) => [c.id, c])), [state.cinemas]);

  const filteredBookings = useMemo(() => {
    return myBookings.filter((b) => {
      const st = showtimeMap.get(b.showtime_id);
      const isCancelledOrExpired = b.status === "cancelled" || b.status === "expired";
      if (tab === "cancelled") return isCancelledOrExpired;
      if (isCancelledOrExpired) return false;
      const startMs = st ? new Date(st.start_time).getTime() : 0;
      if (tab === "upcoming") return b.status === "pending" || startMs >= nowMs - 3 * 3600_000;
      return startMs < nowMs - 3 * 3600_000;
    });
  }, [myBookings, tab, showtimeMap, nowMs]);

  if (!mounted) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="h-64 animate-pulse rounded-2xl border border-white/10 bg-[#121218]" />
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <Ticket className="mx-auto h-12 w-12 text-rose-500" />
        <h1 className="mt-4 text-2xl font-extrabold text-white">Đăng nhập để xem Vé của bạn</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Quản lý vé điện tử QR và lịch sử giao dịch tại VkuCine.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/login?next=/my-tickets"
            className="rounded-xl bg-rose-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-rose-500"
          >
            Đăng nhập
          </Link>
          <button
            type="button"
            onClick={() => quickLogin("customer")}
            className="rounded-xl border border-white/15 bg-white/5 px-6 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
          >
            Dùng thử Khách hàng Demo
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Vé Của Tôi</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Xin chào <strong className="text-white">{currentUser.full_name}</strong> — Xuất trình mã QR tại rạp để vào phòng chiếu.
          </p>
        </div>

        <div className="flex rounded-xl border border-white/10 bg-[#121218] p-1">
          {(
            [
              { id: "upcoming", label: "Sắp chiếu / Chờ TT" },
              { id: "history", label: "Đã xem" },
              { id: "cancelled", label: "Đã hủy / Hết hạn" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "rounded-lg px-3.5 py-2 text-xs font-bold transition",
                tab === item.id
                  ? "bg-rose-600 text-white"
                  : "text-zinc-400 hover:text-white"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 space-y-4">
        {filteredBookings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-[#121218] p-12 text-center">
            <Ticket className="mx-auto h-10 w-10 text-zinc-600" />
            <p className="mt-3 text-base font-semibold text-white">Chưa có vé nào trong mục này</p>
            <Link
              href="/movies"
              className="mt-4 inline-block rounded-xl bg-rose-600 px-5 py-2.5 text-xs font-bold text-white"
            >
              Đặt vé xem phim ngay
            </Link>
          </div>
        ) : (
          filteredBookings.map((booking) => {
            const st = showtimeMap.get(booking.showtime_id);
            const movie = st ? movieMap.get(st.movie_id) : undefined;
            const aud = st ? audMap.get(st.auditorium_id) : undefined;
            const cinema = aud ? cinemaMap.get(aud.cinema_id) : undefined;
            const seats = state.bookingSeats.filter((bs) => bs.booking_id === booking.id);

            return (
              <div
                key={booking.id}
                className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#121218] p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex gap-4">
                  <MoviePoster
                    src={movie?.poster_url ?? ""}
                    title={movie?.title ?? "Phim"}
                    compact
                    className="h-28 w-20 shrink-0 rounded-xl"
                  />
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-amber-400">
                        {booking.booking_code}
                      </span>
                      <BookingStatusBadge status={booking.status} />
                    </div>
                    <h2 className="text-lg font-bold text-white">{movie?.title ?? "Phim"}</h2>
                    <p className="flex items-center gap-1.5 text-xs text-zinc-400">
                      <MapPin className="h-3.5 w-3.5 text-rose-500" />
                      {cinema?.name} • {aud?.name}
                    </p>
                    {st && (
                      <p className="flex items-center gap-3 text-xs text-zinc-300">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-zinc-500" />
                          <strong className="font-mono">{formatTimeVi(st.start_time)}</strong>
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-zinc-500" />
                          {formatDateVi(st.start_time)}
                        </span>
                      </p>
                    )}
                    <p className="text-xs text-zinc-400">
                      Ghế:{" "}
                      <span className="font-mono font-bold text-white">
                        {seats.map((s) => s.seat_code).join(", ")}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-row items-center justify-between gap-4 border-t border-white/10 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                  <div className="text-left sm:text-right">
                    <p className="text-[11px] text-zinc-500">Tổng tiền</p>
                    <p className="font-mono text-lg font-extrabold text-amber-400">
                      {formatVnd(booking.total_amount)}
                    </p>
                  </div>

                  {booking.status === "pending" ? (
                    <Link
                      href={`/checkout/${booking.id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-amber-400"
                    >
                      Thanh toán ngay
                    </Link>
                  ) : (
                    <Link
                      href={`/my-tickets/${booking.booking_code}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-white hover:bg-white/10"
                    >
                      <QrCode className="h-4 w-4 text-rose-500" />
                      Xem vé QR
                    </Link>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
