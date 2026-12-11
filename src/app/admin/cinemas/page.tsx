"use client";

import React, { useState } from "react";
import { MapPin, Monitor, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { useVkuCine } from "@/lib/store/vkucine-store";
import type { ScreenType } from "@/types/domain";
import { cn } from "@/lib/format";
import { SeatMapEditor } from "@/components/admin/SeatMapEditor";

export default function AdminCinemasPage() {
  const { state, createAuditorium } = useVkuCine();
  const cinema = state.cinemas[0];
  const [selectedAudId, setSelectedAudId] = useState<number>(state.auditoriums[0]?.id ?? 1);
  const [audModal, setAudModal] = useState(false);

  const [aName, setAName] = useState("");
  const [aType, setAType] = useState<ScreenType>("2D");
  const [aRows, setARows] = useState(8);
  const [aCols, setACols] = useState(10);

  const activeAud =
    state.auditoriums.find((a) => a.id === selectedAudId) ?? state.auditoriums[0];

  const handleCreateAud = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cinema) return;
    const res = createAuditorium({
      cinema_id: cinema.id,
      name: aName.trim(),
      screen_type: aType,
      total_rows: Number(aRows),
      seats_per_row: Number(aCols),
      is_active: true,
    });
    if (res.ok && res.data) {
      toast.success(`Đã tạo "${res.data.name}" (${aRows * aCols} ghế)!`);
      setSelectedAudId(res.data.id);
      setAudModal(false);
      setAName("");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Phòng Chiếu & Sơ Đồ Ghế</h1>
          {cinema && (
            <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-400">
              <MapPin className="h-3.5 w-3.5 text-rose-500" />
              {cinema.name} — {cinema.address}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => setAudModal(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500"
        >
          <Plus className="h-4 w-4" />
          Thêm phòng chiếu
        </button>
      </div>

      {/* Auditorium Pills */}
      <div className="flex flex-wrap gap-2">
        {state.auditoriums.map((aud) => (
          <button
            key={aud.id}
            type="button"
            onClick={() => setSelectedAudId(aud.id)}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition",
              activeAud?.id === aud.id
                ? "border-amber-500 bg-amber-500/15 text-amber-300"
                : "border-white/10 bg-[#121218] text-zinc-300 hover:border-white/25"
            )}
          >
            <Monitor className="h-3.5 w-3.5" />
            {aud.name} ({aud.screen_type})
          </button>
        ))}
      </div>

      {activeAud ? (
        <SeatMapEditor
          key={`${activeAud.id}-${activeAud.total_rows}-${activeAud.seats_per_row}-${state.seats.filter((s) => s.auditorium_id === activeAud.id).length}`}
          auditorium={activeAud}
        />
      ) : (
        <div className="rounded-2xl border border-dashed border-white/15 bg-[#121218] p-10 text-center text-sm text-zinc-400">
          Chưa có phòng chiếu nào.
        </div>
      )}

      {/* Create Auditorium Modal */}
      {audModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#121218] p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white">Thêm Phòng Chiếu</h3>
              <button type="button" onClick={() => setAudModal(false)} className="text-zinc-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateAud} className="mt-4 space-y-3 text-sm">
              <div>
                <label className="mb-1 block text-xs text-zinc-300">Tên phòng *</label>
                <input
                  required
                  value={aName}
                  onChange={(e) => setAName(e.target.value)}
                  placeholder="Phòng 05 - Gold Class"
                  className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3 py-2 text-white"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="mb-1 block text-xs text-zinc-300">Định dạng</label>
                  <select
                    value={aType}
                    onChange={(e) => setAType(e.target.value as ScreenType)}
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3 py-2 text-white"
                  >
                    <option value="2D">2D</option>
                    <option value="3D">3D</option>
                    <option value="IMAX">IMAX</option>
                    <option value="4DX">4DX</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-zinc-300">Số hàng</label>
                  <input
                    type="number"
                    min={2}
                    max={14}
                    value={aRows}
                    onChange={(e) => setARows(Number(e.target.value))}
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-zinc-300">Ghế/hàng</label>
                  <input
                    type="number"
                    min={4}
                    max={16}
                    value={aCols}
                    onChange={(e) => setACols(Number(e.target.value))}
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3 py-2 text-white"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setAudModal(false)} className="rounded-xl border border-white/10 px-4 py-2 text-xs text-zinc-300">
                  Hủy
                </button>
                <button type="submit" className="rounded-xl bg-rose-600 px-5 py-2 text-xs font-bold text-white">
                  Tạo phòng
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
