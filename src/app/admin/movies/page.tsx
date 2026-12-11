"use client";

import React, { useMemo, useState } from "react";
import { Edit2, Plus, Search, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { useVkuCine } from "@/lib/store/vkucine-store";
import type { AgeRating, Movie, MovieStatus } from "@/types/domain";
import { MovieStatusBadge } from "@/components/ui/StatusBadge";
import { MoviePoster } from "@/components/ui/MoviePoster";

const POSTER_PRESETS = [
  "/posters/dia-dao-mat-troi.jpg",
  "/posters/mai.jpg",
  "/posters/lat-mat-8.jpg",
  "/posters/mat-biec.jpg",
  "/posters/doraemon-2026.jpg",
  "/posters/venom.jpg",
  "/posters/annabelle.jpg",
  "/posters/chi-chi-em-em-3.jpg",
  "/posters/avatar-fire-ash.svg",
  "/posters/conan-movie-29.svg",
];

interface MovieFormState {
  title: string;
  original_title: string;
  synopsis: string;
  genresText: string;
  director: string;
  cast_members: string;
  duration_minutes: number;
  release_date: string;
  age_rating: AgeRating;
  language: string;
  poster_url: string;
  trailer_url: string;
  rating: number;
  status: MovieStatus;
}

const EMPTY_FORM: MovieFormState = {
  title: "",
  original_title: "",
  synopsis: "",
  genresText: "Hành động, Phiêu lưu",
  director: "",
  cast_members: "",
  duration_minutes: 120,
  release_date: "2026-12-20",
  age_rating: "T13",
  language: "Tiếng Anh - Phụ đề Tiếng Việt",
  poster_url: "/posters/dia-dao-mat-troi.jpg",
  trailer_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  rating: 8.5,
  status: "now_showing",
};

export default function AdminMoviesPage() {
  const { state, createMovie, updateMovie, deleteMovie } = useVkuCine();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | MovieStatus>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMovie, setEditingMovie] = useState<Movie | null>(null);
  const [form, setForm] = useState<MovieFormState>(EMPTY_FORM);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.movies
      .filter((m) => (statusFilter === "all" ? true : m.status === statusFilter))
      .filter((m) => {
        if (!q) return true;
        return (
          m.title.toLowerCase().includes(q) ||
          m.director.toLowerCase().includes(q) ||
          m.genres.some((g) => g.toLowerCase().includes(q))
        );
      });
  }, [state.movies, search, statusFilter]);

  const openCreate = () => {
    setEditingMovie(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (movie: Movie) => {
    setEditingMovie(movie);
    setForm({
      title: movie.title,
      original_title: movie.original_title,
      synopsis: movie.synopsis,
      genresText: movie.genres.join(", "),
      director: movie.director,
      cast_members: movie.cast_members,
      duration_minutes: movie.duration_minutes,
      release_date: movie.release_date,
      age_rating: movie.age_rating,
      language: movie.language,
      poster_url: movie.poster_url,
      trailer_url: movie.trailer_url,
      rating: movie.rating,
      status: movie.status,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const genres = form.genresText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      title: form.title.trim(),
      original_title: form.original_title.trim(),
      synopsis: form.synopsis.trim(),
      genres: genres.length > 0 ? genres : ["Chính kịch"],
      director: form.director.trim(),
      cast_members: form.cast_members.trim(),
      duration_minutes: Number(form.duration_minutes),
      release_date: form.release_date,
      age_rating: form.age_rating,
      language: form.language.trim(),
      poster_url: form.poster_url.trim(),
      backdrop_url: "/posters/backdrop-1.svg",
      trailer_url: form.trailer_url.trim(),
      rating: Number(form.rating),
      status: form.status,
    };

    if (editingMovie) {
      const res = updateMovie(editingMovie.id, payload);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success("Đã cập nhật thông tin phim!");
    } else {
      const res = createMovie(payload);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success("Đã thêm phim mới thành công!");
    }
    setModalOpen(false);
  };

  const handleDelete = (movie: Movie) => {
    const res = deleteMovie(movie.id);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success(`Đã xóa phim "${movie.title}".`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Quản Lý Phim</h1>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-rose-600/25 hover:bg-rose-500"
        >
          <Plus className="h-4 w-4" />
          Thêm phim mới
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên phim, đạo diễn, thể loại..."
            className="w-full rounded-xl border border-white/10 bg-[#121218] py-2.5 pl-10 pr-4 text-sm text-white focus:border-rose-500 focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as "all" | MovieStatus)}
          className="rounded-xl border border-white/10 bg-[#121218] px-4 py-2.5 text-sm text-zinc-200 focus:border-rose-500 focus:outline-none"
          aria-label="Lọc trạng thái phim"
        >
          <option value="all">Tất cả trạng thái</option>
          <option value="now_showing">Đang chiếu</option>
          <option value="coming_soon">Sắp chiếu</option>
          <option value="ended">Ngừng chiếu</option>
        </select>
      </div>

      {/* Movies Table */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#121218]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 bg-[#0D0D12] text-zinc-400">
              <tr>
                <th className="px-4 py-3.5">Phim</th>
                <th className="px-4 py-3.5">Thể loại</th>
                <th className="px-4 py-3.5">Thời lượng</th>
                <th className="px-4 py-3.5">Khởi chiếu</th>
                <th className="px-4 py-3.5">Nhãn / Điểm</th>
                <th className="px-4 py-3.5">Trạng thái</th>
                <th className="px-4 py-3.5 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((m) => (
                <tr key={m.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <MoviePoster
                        src={m.poster_url}
                        title={m.title}
                        compact
                        className="h-14 w-10 shrink-0 rounded-md"
                      />
                      <div>
                        <p className="font-bold text-white text-sm">{m.title}</p>
                        <p className="text-[11px] text-zinc-400">ĐD: {m.director}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-zinc-300">{m.genres.join(", ")}</td>
                  <td className="px-4 py-3 font-mono text-zinc-200">{m.duration_minutes}p</td>
                  <td className="px-4 py-3 font-mono text-zinc-300">{m.release_date}</td>
                  <td className="px-4 py-3">
                    <span className="rounded bg-white/10 px-1.5 py-0.5 font-bold text-white mr-1.5">
                      {m.age_rating}
                    </span>
                    <span className="font-mono text-amber-400">★ {m.rating.toFixed(1)}</span>
                  </td>
                  <td className="px-4 py-3">
                    <MovieStatusBadge status={m.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(m)}
                        className="rounded-lg border border-white/10 p-1.5 text-zinc-300 hover:bg-white/10 hover:text-white"
                        title="Chỉnh sửa"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(m)}
                        className="rounded-lg border border-rose-500/20 p-1.5 text-rose-400 hover:bg-rose-500/15"
                        title="Xóa phim"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#121218] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="text-lg font-extrabold text-white">
                {editingMovie ? "Chỉnh Sửa Phim" : "Thêm Phim Mới"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-zinc-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-sm">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-300">Tên phim *</label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3 py-2 text-white focus:border-rose-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-300">Tên gốc</label>
                  <input
                    value={form.original_title}
                    onChange={(e) => setForm({ ...form, original_title: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3 py-2 text-white focus:border-rose-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-300">Mô tả nội dung</label>
                <textarea
                  rows={3}
                  value={form.synopsis}
                  onChange={(e) => setForm({ ...form, synopsis: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3 py-2 text-white focus:border-rose-500 focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-300">
                    Thể loại (phân cách dấu phẩy)
                  </label>
                  <input
                    value={form.genresText}
                    onChange={(e) => setForm({ ...form, genresText: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3 py-2 text-white focus:border-rose-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-300">Đạo diễn *</label>
                  <input
                    required
                    value={form.director}
                    onChange={(e) => setForm({ ...form, director: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3 py-2 text-white focus:border-rose-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-300">Thời lượng (phút) *</label>
                  <input
                    type="number"
                    min={30}
                    max={300}
                    required
                    value={form.duration_minutes}
                    onChange={(e) => setForm({ ...form, duration_minutes: Number(e.target.value) })}
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3 py-2 text-white focus:border-rose-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-300">Khởi chiếu</label>
                  <input
                    type="date"
                    required
                    value={form.release_date}
                    onChange={(e) => setForm({ ...form, release_date: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3 py-2 text-white focus:border-rose-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-300">Nhãn tuổi</label>
                  <select
                    value={form.age_rating}
                    onChange={(e) => setForm({ ...form, age_rating: e.target.value as AgeRating })}
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3 py-2 text-white focus:border-rose-500 focus:outline-none"
                  >
                    <option value="P">P</option>
                    <option value="K">K</option>
                    <option value="T13">T13</option>
                    <option value="T16">T16</option>
                    <option value="T18">T18</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-300">Điểm IMDb/VKU</label>
                  <input
                    type="number"
                    step="0.1"
                    min={0}
                    max={10}
                    value={form.rating}
                    onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3 py-2 text-white focus:border-rose-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-300">Trạng thái</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as MovieStatus })}
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3 py-2 text-white focus:border-rose-500 focus:outline-none"
                  >
                    <option value="now_showing">Đang chiếu</option>
                    <option value="coming_soon">Sắp chiếu</option>
                    <option value="ended">Ngừng chiếu</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-300">Poster mẫu có sẵn</label>
                  <select
                    value={form.poster_url}
                    onChange={(e) => setForm({ ...form, poster_url: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3 py-2 text-white focus:border-rose-500 focus:outline-none"
                  >
                    {POSTER_PRESETS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-300">URL Trailer YouTube</label>
                  <input
                    value={form.trailer_url}
                    onChange={(e) => setForm({ ...form, trailer_url: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3 py-2 text-white focus:border-rose-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-300">Diễn viên chính</label>
                <input
                  value={form.cast_members}
                  onChange={(e) => setForm({ ...form, cast_members: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3 py-2 text-white focus:border-rose-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-white/10 px-4 py-2 text-xs font-semibold text-zinc-300 hover:bg-white/5"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-rose-600 px-5 py-2 text-xs font-bold text-white hover:bg-rose-500"
                >
                  {editingMovie ? "Lưu thay đổi" : "Thêm phim"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
