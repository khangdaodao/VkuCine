"use client";

import React, { useMemo, useState } from "react";
import { AlertTriangle, Ban, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { useVkuCine } from "@/lib/store/vkucine-store";
import { formatDateKey, formatDateVi, formatTimeVi, formatVnd } from "@/lib/format";
import { ShowtimeStatusBadge } from "@/components/ui/StatusBadge";

export default function AdminShowtimesPage() {
  const { state, createShowtime, cancelShowtime } = useVkuCine();
  const [audFilter, setAudFilter] = useState<string>("all");
  const [movieFilter, setMovieFilter] = useState<string>("all");
  const [modalOpen, setModalOpen] = useState(false);

  const [formMovieId, setFormMovieId] = useState<number>(state.movies[0]?.id ?? 1);
  const [formAudId, setFormAudId] = useState<number>(state.auditoriums[0]?.id ?? 1);
  const [formStartLocal, setFormStartLocal] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(19, 30, 0, 0);
    return `${formatDateKey(d)}T19:30`;
  });
  const [formFormat, setFormFormat] = useState<string>("IMAX 2D");
  const [formPrice, setFormPrice] = useState<number>(115000);
  const [conflictError, setConflictError] = useState<string | null>(null);

  const movieMap = useMemo(() => new Map(state.movies.map((m) => [m.id, m])), [state.movies]);
  const audMap = useMemo(() => new Map(state.auditoriums.map((a) => [a.id, a])), [state.auditoriums]);

  const filteredShowtimes = useMemo(() => {
    return state.showtimes
      .filter((st) => {
        if (movieFilter !== "all" && st.movie_id !== Number(movieFilter)) return false;
        if (audFilter !== "all" && st.auditorium_id !== Number(audFilter)) return false;
        return true;
      })
      .sort((a, b) => b.start_time.localeCompare(a.start_time));
  }, [state.showtimes, movieFilter, audFilter]);

  const selectedMovie = movieMap.get(formMovieId);
  const previewEndTime = useMemo(() => {
    if (!selectedMovie || !formStartLocal) return "";
    const d = new Date(formStartLocal);
    if (Number.isNaN(d.getTime())) return "";
    const end = new Date(d.getTime() + (selectedMovie.duration_minutes + 15) * 60_000);
    return formatTimeVi(end.toISOString());
  }, [selectedMovie, formStartLocal]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setConflictError(null);
    const res = createShowtime({
      movie_id: Number(formMovieId),
      auditorium_id: Number(formAudId),
      start_time: new Date(formStartLocal).toISOString(),
      format: formFormat.trim(),
      base_price: Number(formPrice),
    });

    if (!res.ok) {
      setConflictError(res.error || "Không thể tạo suất chiếu.");
      toast.error(res.error || "Lỗi trùng lịch chiếu.");
      return;
    }

    toast.success("Đã tạo suất chiếu mới!");
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Quản Lý Suất Chiếu</h1>
          <p className="text-sm text-zinc-400">
            Tự động +15 phút dọn phòng và chặn trùng giờ trong cùng phòng.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setConflictError(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-rose-600/25 hover:bg-rose-500"
        >
          <Plus className="h-4 w-4" />
          Tạo suất chiếu mới
        </button>
      </div>

      {/* Filters */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <select
          value={audFilter}
          onChange={(e) => setAudFilter(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#121218] px-3.5 py-2.5 text-sm text-zinc-200 focus:border-rose-500 focus:outline-none"
          aria-label="Lọc theo phòng chiếu"
        >
          <option value="all">Tất cả phòng chiếu</option>
          {state.auditoriums.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name} ({a.screen_type})
            </option>
          ))}
        </select>

        <select
          value={movieFilter}
          onChange={(e) => setMovieFilter(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#121218] px-3.5 py-2.5 text-sm text-zinc-200 focus:border-rose-500 focus:outline-none"
          aria-label="Lọc theo phim"
        >
          <option value="all">Tất cả phim</option>
          {state.movies.map((m) => (
            <option key={m.id} value={m.id}>
              {m.title}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#121218]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 bg-[#0D0D12] text-zinc-400">
              <tr>
                <th className="px-4 py-3.5">Phim</th>
                <th className="px-4 py-3.5">Phòng chiếu</th>
                <th className="px-4 py-3.5">Ngày chiếu</th>
                <th className="px-4 py-3.5">Khung giờ</th>
                <th className="px-4 py-3.5">Định dạng</th>
                <th className="px-4 py-3.5">Giá vé</th>
                <th className="px-4 py-3.5">Trạng thái</th>
                <th className="px-4 py-3.5 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredShowtimes.slice(0, 60).map((st) => {
                const movie = movieMap.get(st.movie_id);
                const aud = audMap.get(st.auditorium_id);
                return (
                  <tr key={st.id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3 font-bold text-white">{movie?.title ?? "—"}</td>
                    <td className="px-4 py-3 text-zinc-300">{aud?.name}</td>
                    <td className="px-4 py-3 text-zinc-300">{formatDateVi(st.start_time)}</td>
                    <td className="px-4 py-3 font-mono font-bold text-amber-300">
                      {formatTimeVi(st.start_time)} – {formatTimeVi(st.end_time)}
                    </td>
                    <td className="px-4 py-3 text-zinc-300">{st.format}</td>
                    <td className="px-4 py-3 font-mono font-semibold text-white">
                      {formatVnd(st.base_price)}
                    </td>
                    <td className="px-4 py-3">
                      <ShowtimeStatusBadge status={st.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {st.status === "scheduled" && (
                        <button
                          type="button"
                          onClick={() => {
                            cancelShowtime(st.id);
                            toast.info("Đã hủy suất chiếu.");
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 px-2.5 py-1 text-[11px] font-semibold text-rose-400 hover:bg-rose-500/15"
                        >
                          <Ban className="h-3 w-3" />
                          Hủy suất
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Showtime Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#121218] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="text-lg font-extrabold text-white">Tạo Suất Chiếu Mới</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            {conflictError && (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-500/50 bg-rose-500/10 p-3.5 text-xs text-rose-300">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{conflictError}</span>
              </div>
            )}

            <form onSubmit={handleCreate} className="mt-4 space-y-4 text-sm">
              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-300">Chọn Phim *</label>
                <select
                  value={formMovieId}
                  onChange={(e) => setFormMovieId(Number(e.target.value))}
                  className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3 py-2.5 text-white"
                >
                  {state.movies.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title} ({m.duration_minutes} phút)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-300">Phòng chiếu *</label>
                <select
                  value={formAudId}
                  onChange={(e) => setFormAudId(Number(e.target.value))}
                  className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3 py-2.5 text-white"
                >
                  {state.auditoriums.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.screen_type})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-300">Bắt đầu *</label>
                  <input
                    type="datetime-local"
                    required
                    value={formStartLocal}
                    onChange={(e) => setFormStartLocal(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3 py-2.5 text-white"
                  />
                  {previewEndTime && (
                    <p className="mt-1 text-[11px] text-zinc-400">
                      Kết thúc (+15p dọn):{" "}
                      <strong className="font-mono text-amber-300">{previewEndTime}</strong>
                    </p>
                  )}
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-300">Định dạng & Giá vé</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      required
                      value={formFormat}
                      onChange={(e) => setFormFormat(e.target.value)}
                      placeholder="2D Phụ đề"
                      className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3 py-2.5 text-white"
                    />
                    <input
                      type="number"
                      min={30000}
                      step={5000}
                      required
                      value={formPrice}
                      onChange={(e) => setFormPrice(Number(e.target.value))}
                      className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3 py-2.5 font-mono text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-white/10 px-4 py-2 text-xs font-semibold text-zinc-300"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-rose-600 px-5 py-2 text-xs font-bold text-white hover:bg-rose-500"
                >
                  Lưu suất chiếu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
