"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Play,
  Star,
  Ticket,
} from "lucide-react";
import { toast } from "sonner";
import { useVkuCine } from "@/lib/store/vkucine-store";
import { cn, formatDateKey, formatDateVi, formatTimeVi, formatVnd } from "@/lib/format";
import { MoviePoster } from "@/components/ui/MoviePoster";
import { TrailerModal } from "@/components/ui/TrailerModal";

export default function HomePage() {
  const router = useRouter();
  const { state } = useVkuCine();

  const [heroIdx, setHeroIdx] = useState(0);
  const [trailerMovie, setTrailerMovie] = useState<{ title: string; url: string } | null>(null);
  const [activeTab, setActiveTab] = useState<"now_showing" | "coming_soon">("now_showing");
  const [selectedGenre, setSelectedGenre] = useState<string>("Tất cả");

  // Quick Booking State (1 cinema -> Movie -> Date -> Showtime)
  const [qbMovieId, setQbMovieId] = useState<string>("");
  const [qbDateKey, setQbDateKey] = useState<string>("");
  const [qbShowtimeId, setQbShowtimeId] = useState<string>("");

  const nowShowingMovies = useMemo(
    () => state.movies.filter((m) => m.status === "now_showing"),
    [state.movies]
  );

  const featuredMovies = useMemo(() => nowShowingMovies.slice(0, 3), [nowShowingMovies]);
  const heroMovie = featuredMovies[heroIdx % Math.max(1, featuredMovies.length)] ?? state.movies[0];

  const tabMovies = useMemo(
    () => state.movies.filter((m) => m.status === activeTab),
    [state.movies, activeTab]
  );

  const genres = useMemo(() => {
    const set = new Set<string>();
    tabMovies.forEach((m) => m.genres.forEach((g) => set.add(g)));
    return ["Tất cả", ...Array.from(set)];
  }, [tabMovies]);

  const filteredMovies = useMemo(() => {
    if (selectedGenre === "Tất cả") return tabMovies;
    return tabMovies.filter((m) => m.genres.includes(selectedGenre));
  }, [tabMovies, selectedGenre]);

  const scheduledShowtimes = useMemo(
    () => state.showtimes.filter((st) => st.status === "scheduled"),
    [state.showtimes]
  );

  const auditoriumMap = useMemo(
    () => new Map(state.auditoriums.map((a) => [a.id, a])),
    [state.auditoriums]
  );

  const qbDates = useMemo(() => {
    if (!qbMovieId) return [];
    const mId = Number(qbMovieId);
    const datesMap = new Map<string, string>();
    scheduledShowtimes.forEach((st) => {
      if (st.movie_id !== mId) return;
      const key = formatDateKey(st.start_time);
      if (!datesMap.has(key)) {
        datesMap.set(key, formatDateVi(st.start_time));
      }
    });
    return Array.from(datesMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, label]) => ({ key, label }));
  }, [qbMovieId, scheduledShowtimes]);

  const qbShowtimes = useMemo(() => {
    if (!qbMovieId || !qbDateKey) return [];
    const mId = Number(qbMovieId);
    return scheduledShowtimes
      .filter((st) => st.movie_id === mId && formatDateKey(st.start_time) === qbDateKey)
      .sort((a, b) => a.start_time.localeCompare(b.start_time));
  }, [qbMovieId, qbDateKey, scheduledShowtimes]);

  const handleQuickBook = () => {
    if (!qbShowtimeId) {
      toast.error("Vui lòng chọn Phim, Ngày và Suất chiếu.");
      return;
    }
    router.push(`/booking/${qbShowtimeId}`);
  };

  return (
    <div className="pb-16">
      {/* HERO BANNER */}
      {heroMovie && (
        <section className="relative overflow-hidden border-b border-white/10 bg-[#09090B]">
          <div className="absolute inset-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={heroMovie.backdrop_url || heroMovie.poster_url}
              alt={heroMovie.title}
              className="h-full w-full object-cover opacity-55 transition-all duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#09090B] via-[#09090B]/85 to-[#09090B]/30" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-transparent to-[#09090B]/50" />
          </div>

          <div className="relative mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-12 md:items-center md:py-16 lg:px-8">
            <div className="space-y-4 md:col-span-8">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-600/20 px-2.5 py-1 text-xs font-bold text-rose-400 border border-rose-500/30">
                  <Flame className="h-3.5 w-3.5" />
                  Nổi bật
                </span>
                <span className="rounded-md bg-amber-500/20 px-2 py-0.5 text-xs font-bold text-amber-300 border border-amber-500/30">
                  {heroMovie.age_rating}
                </span>
                <span className="flex items-center gap-1 text-xs font-semibold text-amber-400">
                  <Star className="h-3.5 w-3.5 fill-amber-400" />
                  {heroMovie.rating.toFixed(1)}
                </span>
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl leading-[1.12]">
                {heroMovie.title}
              </h1>

              <p className="max-w-xl text-sm text-zinc-300 leading-relaxed line-clamp-2">
                {heroMovie.synopsis}
              </p>

              <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-zinc-400">
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-rose-500" />
                  {heroMovie.duration_minutes} phút
                </span>
                <span>•</span>
                <span>{heroMovie.genres.join(", ")}</span>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href={`/movies/${heroMovie.slug}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-rose-600/30 transition hover:bg-rose-500"
                >
                  <Ticket className="h-4 w-4" />
                  Đặt vé ngay
                </Link>
                <button
                  type="button"
                  onClick={() =>
                    setTrailerMovie({ title: heroMovie.title, url: heroMovie.trailer_url })
                  }
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/10"
                >
                  <Play className="h-4 w-4 fill-white" />
                  Trailer
                </button>
              </div>

              {featuredMovies.length > 1 && (
                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      setHeroIdx((i) => (i - 1 + featuredMovies.length) % featuredMovies.length)
                    }
                    className="rounded-full border border-white/15 bg-white/5 p-1.5 text-zinc-300 hover:bg-white/15"
                    aria-label="Phim trước"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <div className="flex items-center gap-1.5">
                    {featuredMovies.map((m, idx) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setHeroIdx(idx)}
                        className={cn(
                          "h-1.5 rounded-full transition-all",
                          idx === heroIdx ? "w-8 bg-rose-500" : "w-2 bg-white/25 hover:bg-white/50"
                        )}
                        aria-label={`Chọn phim ${m.title}`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setHeroIdx((i) => (i + 1) % featuredMovies.length)}
                    className="rounded-full border border-white/15 bg-white/5 p-1.5 text-zinc-300 hover:bg-white/15"
                    aria-label="Phim tiếp theo"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="hidden md:flex md:col-span-4 justify-end">
              <Link href={`/movies/${heroMovie.slug}`} className="group block w-60">
                <MoviePoster
                  src={heroMovie.poster_url}
                  title={heroMovie.title}
                  ageRating={heroMovie.age_rating}
                  rating={heroMovie.rating}
                  className="aspect-[2/3] rounded-2xl shadow-2xl shadow-black/70 ring-1 ring-white/15"
                />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* QUICK BOOKING BAR (3 STEPS) */}
      <section className="mx-auto -mt-6 max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="rounded-2xl border border-white/10 bg-[#121218]/95 p-4 shadow-2xl backdrop-blur-xl">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <select
              value={qbMovieId}
              onChange={(e) => {
                setQbMovieId(e.target.value);
                setQbDateKey("");
                setQbShowtimeId("");
              }}
              className="rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-zinc-100 focus:border-rose-500 focus:outline-none"
              aria-label="Chọn phim"
            >
              <option value="">1. Chọn Phim...</option>
              {nowShowingMovies.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title}
                </option>
              ))}
            </select>

            <select
              value={qbDateKey}
              disabled={!qbMovieId}
              onChange={(e) => {
                setQbDateKey(e.target.value);
                setQbShowtimeId("");
              }}
              className="rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-zinc-100 focus:border-rose-500 focus:outline-none disabled:opacity-50"
              aria-label="Chọn ngày"
            >
              <option value="">2. Chọn Ngày...</option>
              {qbDates.map((d) => (
                <option key={d.key} value={d.key}>
                  {d.label}
                </option>
              ))}
            </select>

            <select
              value={qbShowtimeId}
              disabled={!qbDateKey}
              onChange={(e) => setQbShowtimeId(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-zinc-100 focus:border-rose-500 focus:outline-none disabled:opacity-50"
              aria-label="Chọn suất chiếu"
            >
              <option value="">3. Chọn Suất Chiếu...</option>
              {qbShowtimes.map((st) => {
                const aud = auditoriumMap.get(st.auditorium_id);
                return (
                  <option key={st.id} value={st.id}>
                    {formatTimeVi(st.start_time)} • {st.format} ({aud?.name}) — {formatVnd(st.base_price)}
                  </option>
                );
              })}
            </select>

            <button
              type="button"
              onClick={handleQuickBook}
              className="flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-rose-600/25 transition hover:bg-rose-500"
            >
              <Ticket className="h-4 w-4" />
              Đặt vé nhanh
            </button>
          </div>
        </div>
      </section>

      {/* MOVIES SHOWCASE */}
      <section className="mx-auto mt-12 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setActiveTab("now_showing");
                setSelectedGenre("Tất cả");
              }}
              className={cn(
                "rounded-lg px-4 py-2 text-sm font-bold transition",
                activeTab === "now_showing"
                  ? "bg-rose-600 text-white shadow-md shadow-rose-600/25"
                  : "text-zinc-400 hover:bg-white/5 hover:text-white"
              )}
            >
              Phim Đang Chiếu
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab("coming_soon");
                setSelectedGenre("Tất cả");
              }}
              className={cn(
                "rounded-lg px-4 py-2 text-sm font-bold transition",
                activeTab === "coming_soon"
                  ? "bg-amber-500 text-zinc-950 shadow-md shadow-amber-500/25"
                  : "text-zinc-400 hover:bg-white/5 hover:text-white"
              )}
            >
              Phim Sắp Chiếu
            </button>
          </div>

          <Link
            href="/movies"
            className="text-sm font-semibold text-rose-400 hover:text-rose-300 transition"
          >
            Tất cả phim →
          </Link>
        </div>

        {/* Genre Pills */}
        <div className="mt-4 flex flex-wrap gap-2">
          {genres.map((genre) => (
            <button
              key={genre}
              type="button"
              onClick={() => setSelectedGenre(genre)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
                selectedGenre === genre
                  ? "border-rose-500 bg-rose-500/15 text-rose-300"
                  : "border-white/10 bg-[#121218] text-zinc-400 hover:border-white/25 hover:text-white"
              )}
            >
              {genre}
            </button>
          ))}
        </div>

        {/* Movie Cards Grid */}
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filteredMovies.map((movie) => (
            <div
              key={movie.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#121218] transition duration-300 hover:-translate-y-1 hover:border-rose-500/40"
            >
              <Link href={`/movies/${movie.slug}`} className="relative block">
                <MoviePoster
                  src={movie.poster_url}
                  title={movie.title}
                  ageRating={movie.age_rating}
                  rating={movie.rating}
                  className="aspect-[2/3] border-0"
                />
              </Link>

              <div className="flex flex-1 flex-col p-4">
                <Link
                  href={`/movies/${movie.slug}`}
                  className="text-base font-bold text-white line-clamp-1 hover:text-rose-400 transition"
                >
                  {movie.title}
                </Link>
                <p className="mt-1 text-xs text-zinc-400 line-clamp-1">
                  {movie.genres[0]} • {movie.duration_minutes} phút
                </p>

                <div className="mt-4 flex items-center gap-2">
                  <Link
                    href={`/movies/${movie.slug}`}
                    className="flex-1 rounded-xl bg-rose-600 py-2 text-center text-xs font-bold text-white transition hover:bg-rose-500"
                  >
                    {movie.status === "now_showing" ? "Đặt vé" : "Chi tiết"}
                  </Link>
                  <button
                    type="button"
                    onClick={() =>
                      setTrailerMovie({ title: movie.title, url: movie.trailer_url })
                    }
                    className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-white/10"
                    title="Xem Trailer"
                  >
                    <Play className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <TrailerModal
        open={Boolean(trailerMovie)}
        onClose={() => setTrailerMovie(null)}
        title={trailerMovie?.title ?? ""}
        trailerUrl={trailerMovie?.url ?? ""}
      />
    </div>
  );
}
