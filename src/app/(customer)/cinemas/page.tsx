"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { MapPin, Monitor, Phone, Ticket } from "lucide-react";
import { useVkuCine } from "@/lib/store/vkucine-store";
import { cn, formatDateKey, formatDateVi, formatShortDateVi, formatTimeVi, formatVnd } from "@/lib/format";

export default function CinemasPage() {
  const { state } = useVkuCine();
  const [selectedDateKey, setSelectedDateKey] = useState("");

  const cinema = state.cinemas[0];
  const auditoriums = useMemo(
    () => state.auditoriums.filter((a) => a.is_active),
    [state.auditoriums]
  );
  const movieMap = useMemo(() => new Map(state.movies.map((m) => [m.id, m])), [state.movies]);
  const audMap = useMemo(() => new Map(auditoriums.map((a) => [a.id, a])), [auditoriums]);

  const scheduledShowtimes = useMemo(
    () =>
      state.showtimes
        .filter((st) => st.status === "scheduled")
        .sort((a, b) => a.start_time.localeCompare(b.start_time)),
    [state.showtimes]
  );

  const availableDates = useMemo(() => {
    const map = new Map<string, { key: string; full: string; short: string }>();
    scheduledShowtimes.forEach((st) => {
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
  }, [scheduledShowtimes]);

  const activeDateKey = selectedDateKey || availableDates[0]?.key || "";

  const groupedByMovie = useMemo(() => {
    const dayList = scheduledShowtimes.filter(
      (st) => formatDateKey(st.start_time) === activeDateKey
    );
    const map = new Map<number, typeof dayList>();
    dayList.forEach((st) => {
      if (!map.has(st.movie_id)) map.set(st.movie_id, []);
      map.get(st.movie_id)!.push(st);
    });
    return Array.from(map.entries());
  }, [scheduledShowtimes, activeDateKey]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      {/* Single Cinema Header */}
      {cinema && (
        <div className="rounded-2xl border border-white/10 bg-[#121218] p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-2xl font-extrabold text-white sm:text-3xl">{cinema.name}</h1>
              <p className="mt-1.5 flex items-center gap-2 text-sm text-zinc-400">
                <MapPin className="h-4 w-4 text-rose-500 shrink-0" />
                {cinema.address}
              </p>
              <p className="mt-1 flex items-center gap-2 text-xs text-zinc-400">
                <Phone className="h-3.5 w-3.5 text-zinc-500 shrink-0" />
                Hotline: {cinema.phone}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {auditoriums.map((aud) => (
                <div
                  key={aud.id}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#09090B] px-3 py-2 text-xs"
                >
                  <Monitor className="h-3.5 w-3.5 text-amber-400" />
                  <span className="font-semibold text-zinc-200">{aud.name}</span>
                  <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                    {aud.screen_type}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Date Strip */}
      <div className="flex gap-2.5 overflow-x-auto pb-1">
        {availableDates.map((d) => (
          <button
            key={d.key}
            type="button"
            onClick={() => setSelectedDateKey(d.key)}
            className={cn(
              "shrink-0 rounded-xl border px-4 py-2.5 text-left transition min-w-[120px]",
              activeDateKey === d.key
                ? "border-rose-500 bg-rose-600 text-white"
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

      {/* Showtimes by Movie */}
      <div className="space-y-4">
        {groupedByMovie.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#121218] p-10 text-center text-sm text-zinc-400">
            Chưa có suất chiếu cho ngày này.
          </div>
        ) : (
          groupedByMovie.map(([movieId, list]) => {
            const movie = movieMap.get(movieId);
            if (!movie) return null;
            return (
              <div
                key={movieId}
                className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#121218] p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <Link
                    href={`/movies/${movie.slug}`}
                    className="text-lg font-bold text-white hover:text-rose-400"
                  >
                    {movie.title}
                  </Link>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    {movie.duration_minutes} phút • {movie.genres[0]} • {movie.age_rating}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {list.map((st) => {
                    const aud = audMap.get(st.auditorium_id);
                    return (
                      <Link
                        key={st.id}
                        href={`/booking/${st.id}`}
                        className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2 text-xs transition hover:border-rose-500 hover:bg-rose-600/15"
                      >
                        <span className="font-mono text-sm font-bold text-white">
                          {formatTimeVi(st.start_time)}
                        </span>
                        <span className="text-amber-300">{st.format}</span>
                        <span className="text-zinc-500">({aud?.name})</span>
                        <span className="font-mono text-zinc-300">{formatVnd(st.base_price)}</span>
                        <Ticket className="h-3.5 w-3.5 text-rose-500" />
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
