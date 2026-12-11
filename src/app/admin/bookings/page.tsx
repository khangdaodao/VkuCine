"use client";

import React, { useMemo, useState } from "react";
import { Ban, Eye, Search, X } from "lucide-react";
import { toast } from "sonner";
import { useVkuCine } from "@/lib/store/vkucine-store";
import { formatDateTimeVi, formatVnd } from "@/lib/format";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/ui/StatusBadge";
import type { Booking, BookingStatus } from "@/types/domain";

export default function AdminBookingsPage() {
  const { state, adminCancelBooking } = useVkuCine();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | BookingStatus>("all");
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  const profileMap = useMemo(() => new Map(state.profiles.map((p) => [p.id, p])), [state.profiles]);
  const stMap = useMemo(() => new Map(state.showtimes.map((s) => [s.id, s])), [state.showtimes]);
  const movieMap = useMemo(() => new Map(state.movies.map((m) => [m.id, m])), [state.movies]);
  const audMap = useMemo(() => new Map(state.auditoriums.map((a) => [a.id, a])), [state.auditoriums]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...state.bookings]
      .filter((b) => (statusFilter === "all" ? true : b.status === statusFilter))
      .filter((b) => {
        if (!q) return true;
        const user = profileMap.get(b.user_id);
        return (
          b.booking_code.toLowerCase().includes(q) ||
          (user?.email.toLowerCase().includes(q) ?? false) ||
          (user?.full_name.toLowerCase().includes(q) ?? false)
        );
      })
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  }, [state.bookings, statusFilter, search, profileMap]);

  const detailSeats = useMemo(
    () =>
      selectedBooking
        ? state.bookingSeats.filter((bs) => bs.booking_id === selectedBooking.id)
        : [],
    [state.bookingSeats, selectedBooking]
  );

  const detailCombos = useMemo(
    () =>
      selectedBooking
        ? state.bookingCombos.filter((bc) => bc.booking_id === selectedBooking.id)
        : [],
    [state.bookingCombos, selectedBooking]
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white">Đơn Đặt Vé</h1>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo mã vé (VKU-...) hoặc email/tên khách hàng..."
            className="w-full rounded-xl border border-white/10 bg-[#121218] py-2.5 pl-10 pr-4 text-sm text-white focus:border-rose-500 focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as "all" | BookingStatus)}
          className="rounded-xl border border-white/10 bg-[#121218] px-4 py-2.5 text-sm text-zinc-200 focus:border-rose-500 focus:outline-none"
          aria-label="Lọc trạng thái đơn"
        >
          <option value="all">Tất cả trạng thái</option>
          <option value="confirmed">Đã xác nhận</option>
          <option value="pending">Chờ thanh toán</option>
          <option value="cancelled">Đã hủy</option>
          <option value="expired">Hết hạn</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#121218]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 bg-[#0D0D12] text-zinc-400">
              <tr>
                <th className="px-4 py-3.5">Mã Vé</th>
                <th className="px-4 py-3.5">Khách hàng</th>
                <th className="px-4 py-3.5">Phim / Phòng</th>
                <th className="px-4 py-3.5">Ghế</th>
                <th className="px-4 py-3.5">Tổng tiền</th>
                <th className="px-4 py-3.5">Trạng thái</th>
                <th className="px-4 py-3.5 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((b) => {
                const user = profileMap.get(b.user_id);
                const st = stMap.get(b.showtime_id);
                const movie = st ? movieMap.get(st.movie_id) : undefined;
                const aud = st ? audMap.get(st.auditorium_id) : undefined;
                const seats = state.bookingSeats.filter((bs) => bs.booking_id === b.id);

                return (
                  <tr key={b.id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3 font-mono font-bold text-amber-400">
                      {b.booking_code}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-white">{user?.full_name}</p>
                      <p className="text-[11px] text-zinc-500">{user?.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-zinc-200">{movie?.title}</p>
                      <p className="text-[11px] text-zinc-500">{aud?.name}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-zinc-200">
                      {seats.map((s) => s.seat_code).join(", ")}
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-white">
                      {formatVnd(b.total_amount)}
                    </td>
                    <td className="px-4 py-3">
                      <BookingStatusBadge status={b.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedBooking(b)}
                          className="rounded-lg border border-white/10 p-1.5 text-zinc-300 hover:bg-white/10"
                          title="Xem chi tiết"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        {(b.status === "pending" || b.status === "confirmed") && (
                          <button
                            type="button"
                            onClick={() => {
                              adminCancelBooking(b.id);
                              toast.info(`Đã hủy đơn ${b.booking_code} và nhả ghế.`);
                            }}
                            className="rounded-lg border border-rose-500/30 p-1.5 text-rose-400 hover:bg-rose-500/15"
                            title="Hủy đơn & Nhả ghế"
                          >
                            <Ban className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Booking Detail Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#121218] p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-mono text-base font-extrabold text-amber-400">
                {selectedBooking.booking_code}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <BookingStatusBadge status={selectedBooking.status} />
              <PaymentStatusBadge status={selectedBooking.payment_status} />
            </div>

            <div className="space-y-2 rounded-xl border border-white/10 bg-[#09090B] p-4 text-xs">
              <p className="text-zinc-400">
                Ngày tạo: <span className="text-white">{formatDateTimeVi(selectedBooking.created_at)}</span>
              </p>
              <p className="text-zinc-400">
                Ghế:{" "}
                <span className="font-mono font-bold text-white">
                  {detailSeats.map((s) => `${s.seat_code} (${formatVnd(s.unit_price)})`).join(", ")}
                </span>
              </p>
              {detailCombos.length > 0 && (
                <p className="text-zinc-400">
                  Combo:{" "}
                  <span className="text-white">
                    {detailCombos.map((c) => `${c.quantity}× ${c.combo_name}`).join(", ")}
                  </span>
                </p>
              )}
              <p className="text-zinc-400">
                Giảm giá: <span className="font-mono text-emerald-400">-{formatVnd(selectedBooking.discount_amount)}</span>
              </p>
              <p className="pt-2 border-t border-white/10 text-sm font-bold text-white flex justify-between">
                <span>Tổng cộng:</span>
                <span className="font-mono text-amber-400">{formatVnd(selectedBooking.total_amount)}</span>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
