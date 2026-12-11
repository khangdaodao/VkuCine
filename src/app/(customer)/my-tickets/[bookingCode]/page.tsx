"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import QRCode from "react-qr-code";
import { ArrowLeft, Calendar, Clock, MapPin, Printer, Ticket } from "lucide-react";
import { useVkuCine } from "@/lib/store/vkucine-store";
import { formatDateTimeVi, formatDateVi, formatTimeVi, formatVnd } from "@/lib/format";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/ui/StatusBadge";

export default function ETicketDetailPage() {
  const params = useParams<{ bookingCode: string }>();
  const { state, mounted } = useVkuCine();

  const booking = useMemo(
    () => state.bookings.find((b) => b.booking_code === params.bookingCode),
    [state.bookings, params.bookingCode]
  );

  const showtime = useMemo(
    () => (booking ? state.showtimes.find((s) => s.id === booking.showtime_id) : undefined),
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
    () => (booking ? state.bookingSeats.filter((bs) => bs.booking_id === booking.id) : []),
    [state.bookingSeats, booking]
  );
  const combos = useMemo(
    () => (booking ? state.bookingCombos.filter((bc) => bc.booking_id === booking.id) : []),
    [state.bookingCombos, booking]
  );

  if (!mounted) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="h-96 animate-pulse rounded-2xl border border-white/10 bg-[#121218]" />
      </div>
    );
  }

  if (!booking || !showtime || !movie || !auditorium || !cinema) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <Ticket className="mx-auto h-12 w-12 text-zinc-600" />
        <h1 className="mt-4 text-2xl font-bold text-white">Không tìm thấy vé điện tử</h1>
        <Link
          href="/my-tickets"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-bold text-white"
        >
          Quay lại Vé của tôi
        </Link>
      </div>
    );
  }

  const qrValue = `VKUCINE|${booking.booking_code}|${showtime.id}|${seats.map((s) => s.seat_code).join(",")}`;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="no-print mb-6 flex items-center justify-between">
        <Link
          href="/my-tickets"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Danh sách vé
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-white hover:bg-white/10"
        >
          <Printer className="h-4 w-4" />
          In vé điện tử
        </button>
      </div>

      {/* E-Ticket Boarding Pass */}
      <div className="overflow-hidden rounded-3xl border border-white/15 bg-[#121218] shadow-2xl">
        {/* Top Banner */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-rose-600 to-rose-700 px-6 py-4 text-white">
          <div className="flex items-center gap-2">
            <Ticket className="h-5 w-5" />
            <span className="text-base font-extrabold tracking-wide">VKUCINE E-TICKET</span>
          </div>
          <span className="font-mono text-sm font-extrabold tracking-wider bg-black/25 px-3 py-1 rounded-lg">
            {booking.booking_code}
          </span>
        </div>

        <div className="grid md:grid-cols-12">
          {/* Left Ticket Info */}
          <div className="p-6 sm:p-8 md:col-span-8 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <BookingStatusBadge status={booking.status} />
              <PaymentStatusBadge status={booking.payment_status} />
              <span className="rounded-md bg-white/10 px-2 py-0.5 text-xs font-bold text-amber-300">
                {showtime.format}
              </span>
            </div>

            <div>
              <h1 className="text-2xl font-extrabold text-white">{movie.title}</h1>
              <p className="mt-1 text-xs text-zinc-400">
                {movie.age_rating} • {movie.duration_minutes} phút • {movie.language}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 rounded-2xl border border-white/10 bg-[#09090B] p-4 text-xs">
              <div>
                <p className="text-zinc-500">Cụm rạp</p>
                <p className="mt-0.5 flex items-start gap-1.5 font-semibold text-white">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 text-rose-500 shrink-0" />
                  {cinema.name}
                </p>
              </div>
              <div>
                <p className="text-zinc-500">Phòng chiếu</p>
                <p className="mt-0.5 font-semibold text-white">{auditorium.name}</p>
              </div>
              <div>
                <p className="text-zinc-500">Giờ chiếu</p>
                <p className="mt-0.5 flex items-center gap-1.5 font-mono text-sm font-extrabold text-rose-400">
                  <Clock className="h-3.5 w-3.5" />
                  {formatTimeVi(showtime.start_time)}
                </p>
              </div>
              <div>
                <p className="text-zinc-500">Ngày chiếu</p>
                <p className="mt-0.5 flex items-center gap-1.5 font-semibold text-white">
                  <Calendar className="h-3.5 w-3.5 text-zinc-400" />
                  {formatDateVi(showtime.start_time)}
                </p>
              </div>
            </div>

            <div className="space-y-2 border-t border-dashed border-white/15 pt-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Vị trí ghế ({seats.length} ghế)</span>
                <div className="flex flex-wrap justify-end gap-1.5">
                  {seats.map((s) => (
                    <span
                      key={s.id}
                      className="rounded bg-rose-600/20 border border-rose-500/40 px-2 py-0.5 font-mono font-bold text-rose-300"
                    >
                      {s.seat_code}
                    </span>
                  ))}
                </div>
              </div>

              {combos.length > 0 && (
                <div className="flex items-start justify-between">
                  <span className="text-zinc-400">Combo bắp nước</span>
                  <div className="text-right text-zinc-200">
                    {combos.map((c) => (
                      <p key={c.id}>
                        {c.quantity}× {c.combo_name}
                      </p>
                    ))}
                  </div>
                </div>
              )}

              {booking.discount_amount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Giảm giá voucher</span>
                  <span className="font-mono">-{formatVnd(booking.discount_amount)}</span>
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-white/10">
                <span className="text-sm font-bold text-white">Tổng thanh toán</span>
                <span className="font-mono text-xl font-extrabold text-amber-400">
                  {formatVnd(booking.total_amount)}
                </span>
              </div>

              {booking.paid_at && (
                <p className="text-[11px] text-zinc-500 text-right">
                  Thanh toán lúc: {formatDateTimeVi(booking.paid_at)} (
                  {booking.payment_method?.toUpperCase()})
                </p>
              )}
            </div>
          </div>

          {/* Right QR Stub */}
          <div className="flex flex-col items-center justify-center border-t border-dashed border-white/15 bg-[#0D0D12] p-6 text-center md:col-span-4 md:border-l md:border-t-0">
            <div className="rounded-2xl bg-white p-3.5 shadow-xl">
              <QRCode value={qrValue} size={150} />
            </div>
            <p className="mt-4 font-mono text-sm font-extrabold tracking-widest text-white">
              {booking.booking_code}
            </p>
            <p className="mt-1.5 text-[11px] text-zinc-400 leading-relaxed">
              Quét mã QR tại cổng soát vé VkuCine trước giờ chiếu 15 phút.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
