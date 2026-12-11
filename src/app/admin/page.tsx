"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { CalendarClock, DollarSign, Percent, Ticket } from "lucide-react";
import { useVkuCine } from "@/lib/store/vkucine-store";
import { formatDateKey, formatDateTimeVi, formatShortDateVi, formatVnd } from "@/lib/format";
import { RevenueCharts } from "@/components/admin/RevenueCharts";
import { BookingStatusBadge } from "@/components/ui/StatusBadge";

export default function AdminDashboardPage() {
  const { state, mounted } = useVkuCine();

  const analytics = useMemo(() => {
    const confirmedBookings = state.bookings.filter((b) => b.status === "confirmed");
    const totalRevenue = confirmedBookings.reduce((sum, b) => sum + b.total_amount, 0);

    const confirmedIds = new Set(confirmedBookings.map((b) => b.id));
    const soldTicketsCount = state.bookingSeats.filter(
      (bs) => bs.is_active && confirmedIds.has(bs.booking_id)
    ).length;

    const scheduledShowtimes = state.showtimes.filter((st) => st.status === "scheduled");

    // Occupancy across scheduled + completed showtimes with seats
    const relevantShowtimes = state.showtimes.filter((st) => st.status !== "cancelled");
    const seatCountByAud = new Map<number, number>();
    state.seats.forEach((s) => {
      if (s.is_active) seatCountByAud.set(s.auditorium_id, (seatCountByAud.get(s.auditorium_id) ?? 0) + 1);
    });
    const totalCapacity = relevantShowtimes.reduce(
      (sum, st) => sum + (seatCountByAud.get(st.auditorium_id) ?? 0),
      0
    );
    const activeOccupiedCount = state.bookingSeats.filter((bs) => bs.is_active).length;
    const occupancyRate =
      totalCapacity > 0 ? Math.round((activeOccupiedCount / totalCapacity) * 1000) / 10 : 0;

    // 7-day revenue series
    const today = new Date();
    const dailyMap = new Map<string, { date: string; revenue: number; tickets: number }>();
    for (let d = -6; d <= 0; d++) {
      const dt = new Date(today);
      dt.setDate(dt.getDate() + d);
      const key = formatDateKey(dt);
      dailyMap.set(key, {
        date: formatShortDateVi(dt.toISOString()),
        revenue: 0,
        tickets: 0,
      });
    }
    confirmedBookings.forEach((b) => {
      const key = formatDateKey(b.paid_at || b.created_at);
      const entry = dailyMap.get(key);
      if (entry) {
        entry.revenue += b.total_amount;
        entry.tickets += 1;
      }
    });

    // Top movies revenue
    const stMap = new Map(state.showtimes.map((s) => [s.id, s]));
    const movieMap = new Map(state.movies.map((m) => [m.id, m]));
    const audMap = new Map(state.auditoriums.map((a) => [a.id, a]));

    const movieRevMap = new Map<number, number>();
    const audRevMap = new Map<number, number>();

    confirmedBookings.forEach((b) => {
      const st = stMap.get(b.showtime_id);
      if (!st) return;
      movieRevMap.set(st.movie_id, (movieRevMap.get(st.movie_id) ?? 0) + b.total_amount);
      audRevMap.set(st.auditorium_id, (audRevMap.get(st.auditorium_id) ?? 0) + b.total_amount);
    });

    const topMovies = Array.from(movieRevMap.entries())
      .map(([mId, rev]) => ({
        name: (movieMap.get(mId)?.title ?? "Phim").slice(0, 18),
        revenue: rev,
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    const auditoriumRevenue = state.auditoriums.map((a) => ({
      name: a.name,
      revenue: audRevMap.get(a.id) ?? 0,
    }));

    return {
      totalRevenue,
      soldTicketsCount,
      scheduledCount: scheduledShowtimes.length,
      occupancyRate,
      dailyData: Array.from(dailyMap.values()),
      topMovies,
      auditoriumRevenue,
      stMap,
      movieMap,
      audMap,
    };
  }, [state]);

  const recentBookings = useMemo(
    () =>
      [...state.bookings]
        .sort((a, b) => b.created_at.localeCompare(a.created_at))
        .slice(0, 10),
    [state.bookings]
  );

  const profileMap = useMemo(
    () => new Map(state.profiles.map((p) => [p.id, p])),
    [state.profiles]
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
          Tổng Quan VkuCine
        </h1>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-[#121218] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400">Tổng Doanh Thu</span>
            <DollarSign className="h-5 w-5 text-emerald-400" />
          </div>
          <p className="mt-3 font-mono text-2xl font-extrabold text-white">
            {formatVnd(analytics.totalRevenue)}
          </p>
          <p className="mt-1 text-[11px] text-emerald-400">Đơn đã xác nhận thanh toán</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#121218] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400">Tổng Vé Đã Bán</span>
            <Ticket className="h-5 w-5 text-rose-500" />
          </div>
          <p className="mt-3 font-mono text-2xl font-extrabold text-white">
            {analytics.soldTicketsCount} ghế
          </p>
          <p className="mt-1 text-[11px] text-zinc-400">Ghế đã bán</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#121218] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400">Suất Chiếu Đang Mở</span>
            <CalendarClock className="h-5 w-5 text-amber-400" />
          </div>
          <p className="mt-3 font-mono text-2xl font-extrabold text-white">
            {analytics.scheduledCount} suất
          </p>
          <p className="mt-1 text-[11px] text-zinc-400">Tại {state.auditoriums.length} phòng chiếu</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#121218] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400">Tỷ Lệ Lấp Đầy</span>
            <Percent className="h-5 w-5 text-sky-400" />
          </div>
          <p className="mt-3 font-mono text-2xl font-extrabold text-white">
            {analytics.occupancyRate}%
          </p>
          <p className="mt-1 text-[11px] text-zinc-400">Số ghế bán / tổng sức chứa</p>
        </div>
      </div>

      {/* Charts */}
      {mounted && (
        <RevenueCharts
          dailyData={analytics.dailyData}
          topMovies={analytics.topMovies}
          auditoriumRevenue={analytics.auditoriumRevenue}
        />
      )}

      {/* Recent Bookings */}
      <div className="rounded-2xl border border-white/10 bg-[#121218] p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-bold text-white">10 Đơn Đặt Vé Gần Nhất</h2>
          <Link
            href="/admin/bookings"
            className="text-xs font-semibold text-rose-400 hover:text-rose-300"
          >
            Xem tất cả →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 text-zinc-400">
              <tr>
                <th className="py-3 pr-4">Mã Đơn</th>
                <th className="py-3 pr-4">Khách hàng</th>
                <th className="py-3 pr-4">Phim</th>
                <th className="py-3 pr-4">Thời gian tạo</th>
                <th className="py-3 pr-4">Tổng tiền</th>
                <th className="py-3">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {recentBookings.map((b) => {
                const user = profileMap.get(b.user_id);
                const st = analytics.stMap.get(b.showtime_id);
                const movie = st ? analytics.movieMap.get(st.movie_id) : undefined;
                return (
                  <tr key={b.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 pr-4 font-mono font-bold text-amber-400">
                      {b.booking_code}
                    </td>
                    <td className="py-3 pr-4 text-zinc-200">{user?.full_name ?? "Khách"}</td>
                    <td className="py-3 pr-4 text-zinc-300 max-w-[200px] truncate">
                      {movie?.title ?? "—"}
                    </td>
                    <td className="py-3 pr-4 text-zinc-400">{formatDateTimeVi(b.created_at)}</td>
                    <td className="py-3 pr-4 font-mono font-semibold text-white">
                      {formatVnd(b.total_amount)}
                    </td>
                    <td className="py-3">
                      <BookingStatusBadge status={b.status} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
