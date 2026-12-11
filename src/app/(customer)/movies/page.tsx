"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Play, Search, SlidersHorizontal } from "lucide-react";
import { useVkuCine } from "@/lib/store/vkucine-store";
import { cn } from "@/lib/format";
import { MoviePoster } from "@/components/ui/MoviePoster";
import { MovieStatusBadge } from "@/components/ui/StatusBadge";
import { TrailerModal } from "@/components/ui/TrailerModal";

export default function MoviesCatalogPage() {
  const { state } = useVkuCine();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "now_showing" | "coming_soon">("all");
  const [genreFilter, setGenreFilter] = useState("Tất cả");
  const [sortBy, setSortBy] = useState<"rating" | "newest" | "duration">("rating");
  const [trailerMovie, setTrailerMovie] = useState<{ title: string; url: string } | null>(null);

  const allGenres = useMemo(() => {
    const set = new Set<string>();
    state.movies.forEach((m) => m.genres.forEach((g) => set.add(g)));
    return ["Tất cả", ...Array.from(set)];
  }, [state.movies]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.movies
      .filter((m) => m.status !== "ended")
      .filter((m) => (statusFilter === "all" ? true : m.status === statusFilter))
      .filter((m) => (genreFilter === "Tất cả" ? true : m.genres.includes(genreFilter)))
      .filter((m) => {
        if (!q) return true;
        return (
          m.title.toLowerCase().includes(q) ||
          m.original_title.toLowerCase().includes(q) ||
          m.director.toLowerCase().includes(q) ||
          m.cast_members.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === "rating") return b.rating - a.rating;
        if (sortBy === "duration") return b.duration_minutes - a.duration_minutes;
        return b.release_date.localeCompare(a.release_date);
      });
  }, [state.movies, search, statusFilter, genreFilter, sortBy]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="text-3xl font-extrabold text-white">Danh Sách Phim</h1>
        <span className="text-xs font-semibold text-zinc-400">
          {filtered.length} phim
        </span>
      </div>

      {/* Filters Toolbar */}
      <div className="mt-6 rounded-2xl border border-white/10 bg-[#121218] p-4 space-y-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm tên phim, đạo diễn, diễn viên..."
              className="w-full rounded-xl border border-white/10 bg-[#09090B] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-zinc-500 focus:border-rose-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 md:col-span-4">
            {(
              [
                { id: "all", label: "Tất cả" },
                { id: "now_showing", label: "Đang chiếu" },
                { id: "coming_soon", label: "Sắp chiếu" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={cn(
                  "flex-1 rounded-xl py-2.5 text-xs font-bold transition",
                  statusFilter === tab.id
                    ? "bg-rose-600 text-white"
                    : "bg-[#09090B] text-zinc-400 hover:text-white border border-white/10"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 md:col-span-3">
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-zinc-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "rating" | "newest" | "duration")}
              className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3 py-2.5 text-xs font-semibold text-zinc-200 focus:border-rose-500 focus:outline-none"
              aria-label="Sắp xếp theo"
            >
              <option value="rating">Điểm đánh giá cao nhất</option>
              <option value="newest">Khởi chiếu mới nhất</option>
              <option value="duration">Thời lượng dài nhất</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {allGenres.map((genre) => (
            <button
              key={genre}
              type="button"
              onClick={() => setGenreFilter(genre)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-semibold transition",
                genreFilter === genre
                  ? "border-rose-500 bg-rose-500/15 text-rose-300"
                  : "border-white/10 bg-[#09090B] text-zinc-400 hover:text-white"
              )}
            >
              {genre}
            </button>
          ))}
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-dashed border-white/15 bg-[#121218] p-12 text-center">
          <p className="text-base font-semibold text-white">Không tìm thấy bộ phim phù hợp</p>
          <p className="mt-1 text-sm text-zinc-400">
            Thử đổi từ khóa tìm kiếm hoặc bỏ bớt bộ lọc thể loại.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((movie) => (
            <div
              key={movie.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#121218] transition hover:-translate-y-1 hover:border-rose-500/40"
            >
              <Link href={`/movies/${movie.slug}`}>
                <MoviePoster
                  src={movie.poster_url}
                  title={movie.title}
                  ageRating={movie.age_rating}
                  rating={movie.rating}
                  className="aspect-[2/3] border-0"
                />
              </Link>
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-center justify-between gap-2">
                  <MovieStatusBadge status={movie.status} />
                  <span className="text-[11px] text-zinc-500">{movie.duration_minutes} phút</span>
                </div>
                <Link
                  href={`/movies/${movie.slug}`}
                  className="mt-2.5 text-base font-bold text-white line-clamp-1 hover:text-rose-400"
                >
                  {movie.title}
                </Link>
                <p className="mt-1 text-xs text-zinc-400 line-clamp-1">
                  {movie.genres[0]}
                </p>

                <div className="mt-4 flex items-center gap-2 pt-3 border-t border-white/5">
                  <Link
                    href={`/movies/${movie.slug}`}
                    className="flex-1 rounded-xl bg-rose-600 py-2 text-center text-xs font-bold text-white transition hover:bg-rose-500"
                  >
                    {movie.status === "now_showing" ? "Xem lịch & Đặt vé" : "Thông tin phim"}
                  </Link>
                  <button
                    type="button"
                    onClick={() =>
                      setTrailerMovie({ title: movie.title, url: movie.trailer_url })
                    }
                    className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-white/10"
                    title="Xem Trailer"
                  >
                    <Play className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <TrailerModal
        open={Boolean(trailerMovie)}
        onClose={() => setTrailerMovie(null)}
        title={trailerMovie?.title ?? ""}
        trailerUrl={trailerMovie?.url ?? ""}
      />
    </div>
  );
}
