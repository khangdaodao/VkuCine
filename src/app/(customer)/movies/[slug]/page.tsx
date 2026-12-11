"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Film,
  MapPin,
  Play,
  Star,
  Ticket,
  UserCheck,
} from "lucide-react";
import { useVkuCine } from "@/lib/store/vkucine-store";
import { cn, formatDateKey, formatDateVi, formatShortDateVi, formatTimeVi, formatVnd } from "@/lib/format";
import { MoviePoster } from "@/components/ui/MoviePoster";
import { MovieStatusBadge } from "@/components/ui/StatusBadge";
import { TrailerModal } from "@/components/ui/TrailerModal";

export default function MovieDetailPage() {
  const params = useParams<{ slug: string }>();
  const { state, nowMs } = useVkuCine();
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [selectedDateKey, setSelectedDateKey] = useState<string>("");

  const movie = useMemo(
    () => state.movies.find((m) => m.slug === params.slug),
    [state.movies, params.slug]
  );

  const cinema = state.cinemas[0];

  const movieShowtimes = useMemo(() => {
    if (!movie) return [];
    return state.showtimes
      .filter((st) => st.movie_id === movie.id && st.status === "scheduled")
      .sort((a, b) => a.start_time.localeCompare(b.start_time));
  }, [movie, state.showtimes]);

  const availableDates = useMemo(() => {
    const map = new Map<string, { key: string; full: string; short: string }>();
    movieShowtimes.forEach((st) => {
      const key = formatDateKey(st.start_time);
      if (!map.has(key)) {
        map.set(key, {
          key,
          full: formatDateVi(st.start_time),
          short: formatShortDateVi(st.start_time),
        });
      }
    });
    return Array.from(map.values()).sort((a, b) => a.key.localeCompare(b.key));
  }, [movieShowtimes]);

  const activeDateKey = selectedDateKey || availableDates[0]?.key || "";

  const auditoriumMap = useMemo(
    () => new Map(state.auditoriums.map((a) => [a.id, a])),
    [state.auditoriums]
  );

  const seatCountByAud = useMemo(() => {
    const map = new Map<number, number>();
    state.seats.forEach((s) => {
      if (s.is_active) {
        map.set(s.auditorium_id, (map.get(s.auditorium_id) ?? 0) + 1);
      }
    });
    return map;
  }, [state.seats]);

  const occupiedByShowtime = useMemo(() => {
    const map = new Map<number, Set<number>>();
    state.bookingSeats.forEach((bs) => {
      if (!bs.is_active) return;
      if (!map.has(bs.showtime_id)) map.set(bs.showtime_id, new Set());
      map.get(bs.showtime_id)!.add(bs.seat_id);
    });
    state.seatHolds.forEach((h) => {
      if (new Date(h.expires_at).getTime() <= nowMs) return;
      if (!map.has(h.showtime_id)) map.set(h.showtime_id, new Set());
      map.get(h.showtime_id)!.add(h.seat_id);
    });
    return map;
  }, [state.bookingSeats, state.seatHolds, nowMs]);

  const dayShowtimes = useMemo(() => {
    if (!activeDateKey) return [];
    return movieShowtimes.filter((st) => formatDateKey(st.start_time) === activeDateKey);
  }, [movieShowtimes, activeDateKey]);

  if (!movie) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <Film className="mx-auto h-12 w-12 text-zinc-600" />
        <h1 className="mt-4 text-2xl font-bold text-white">Không tìm thấy bộ phim</h1>
        <Link
          href="/movies"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Danh sách phim
        </Link>
      </div>
    );
  }

  return (
    <div className="pb-16">
      {/* Backdrop Header */}
      <section className="relative border-b border-white/10 bg-[#09090B]">
        <div className="absolute inset-0 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={movie.backdrop_url || movie.poster_url}
            alt={movie.title}
            className="h-full w-full object-cover opacity-35 blur-sm"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/80 to-[#09090B]/60" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Link
            href="/movies"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white mb-5"
          >
            <ArrowLeft className="h-4 w-4" />
            Danh sách phim
          </Link>

          <div className="grid gap-8 md:grid-cols-12">
            <div className="md:col-span-4 lg:col-span-3">
              <MoviePoster
                src={movie.poster_url}
                title={movie.title}
                ageRating={movie.age_rating}
                rating={movie.rating}
                className="aspect-[2/3] w-full max-w-[260px] rounded-2xl shadow-2xl"
              />
            </div>

            <div className="md:col-span-8 lg:col-span-9 space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <MovieStatusBadge status={movie.status} />
                <span className="rounded-md bg-white/10 px-2.5 py-0.5 text-xs font-bold text-white">
                  {movie.age_rating}
                </span>
                <span className="flex items-center gap-1 text-sm font-bold text-amber-400">
                  <Star className="h-4 w-4 fill-amber-400" />
                  {movie.rating.toFixed(1)}
                </span>
              </div>

              <h1 className="text-3xl font-extrabold text-white sm:text-4xl">{movie.title}</h1>

              <div className="flex flex-wrap gap-2">
                {movie.genres.map((g) => (
                  <span
                    key={g}
                    className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-zinc-200"
                  >
                    {g}
                  </span>
                ))}
              </div>

              <p className="text-sm leading-relaxed text-zinc-300 max-w-3xl">
                {movie.synopsis}
              </p>

              <div className="grid gap-3 sm:grid-cols-3 rounded-2xl border border-white/10 bg-black/35 p-4 text-xs">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-rose-500 shrink-0" />
                  <span className="text-zinc-200 font-semibold">{movie.duration_minutes} phút</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-rose-500 shrink-0" />
                  <span className="text-zinc-200 font-semibold">{movie.release_date}</span>
                </div>
                <div className="flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-rose-500 shrink-0" />
                  <span className="text-zinc-200 font-semibold truncate">{movie.director}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setTrailerOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  <Play className="h-4 w-4 fill-white" />
                  Trailer
                </button>
                {movieShowtimes.length > 0 && (
                  <a
                    href="#showtimes-section"
                    className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-rose-600/25 transition hover:bg-rose-500"
                  >
                    <Ticket className="h-4 w-4" />
                    Chọn suất chiếu
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SHOWTIMES SELECTOR (SINGLE CINEMA) */}
      <section id="showtimes-section" className="mx-auto mt-10 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-2xl font-extrabold text-white">Lịch Chiếu</h2>
          {cinema && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400">
              <MapPin className="h-3.5 w-3.5 text-rose-500" />
              {cinema.name}
            </span>
          )}
        </div>

        {availableDates.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-white/15 bg-[#121218] p-10 text-center">
            <Calendar className="mx-auto h-10 w-10 text-zinc-600" />
            <p className="mt-3 text-base font-semibold text-white">
              {movie.status === "coming_soon"
                ? "Phim sắp khởi chiếu — Lịch chiếu sẽ mở bán sớm."
                : "Hiện chưa có suất chiếu."}
            </p>
          </div>
        ) : (
          <>
            {/* Date Strip */}
            <div className="mt-5 flex gap-2.5 overflow-x-auto pb-2">
              {availableDates.map((d) => (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => setSelectedDateKey(d.key)}
                  className={cn(
                    "shrink-0 rounded-xl border px-4 py-2.5 text-left transition min-w-[120px]",
                    activeDateKey === d.key
                      ? "border-rose-500 bg-rose-600 text-white shadow-lg shadow-rose-600/20"
                      : "border-white/10 bg-[#121218] text-zinc-300 hover:border-white/25"
                  )}
                >
                  <p className="font-mono text-sm font-bold">{d.short}</p>
                  <p className={cn("text-[11px]", activeDateKey === d.key ? "text-rose-100" : "text-zinc-400")}>
                    {d.full.split(",")[0]}
                  </p>
                </button>
              ))}
            </div>

            {/* Showtimes Grid */}
            <div className="mt-6 rounded-2xl border border-white/10 bg-[#121218] p-5">
              <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {dayShowtimes.map((st) => {
                  const aud = auditoriumMap.get(st.auditorium_id);
                  const totalSeats = seatCountByAud.get(st.auditorium_id) ?? 0;
                  const takenSeats = occupiedByShowtime.get(st.id)?.size ?? 0;
                  const freeSeats = Math.max(0, totalSeats - takenSeats);

                  return (
                    <Link
                      key={st.id}
                      href={`/booking/${st.id}`}
                      className="group flex flex-col justify-between rounded-xl border border-white/10 bg-[#09090B] p-3.5 transition hover:border-rose-500 hover:bg-rose-950/20"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-lg font-extrabold text-white group-hover:text-rose-400">
                          {formatTimeVi(st.start_time)}
                        </span>
                        <span className="rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-bold text-amber-300">
                          {st.format}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-zinc-400">{aud?.name}</p>
                      <div className="mt-3 flex items-center justify-between border-t border-white/5 pt-2 text-xs">
                        <span className="font-mono font-semibold text-zinc-200">
                          {formatVnd(st.base_price)}
                        </span>
                        <span
                          className={cn(
                            "font-medium",
                            freeSeats > 10 ? "text-emerald-400" : "text-amber-400"
                          )}
                        >
                          {freeSeats}/{totalSeats} trống
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </section>

      <TrailerModal
        open={trailerOpen}
        onClose={() => setTrailerOpen(false)}
        title={movie.title}
        trailerUrl={movie.trailer_url}
      />
    </div>
  );
}
