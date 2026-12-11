"use client";

import React, { useMemo, useState } from "react";
import { Grid, Paintbrush, Save } from "lucide-react";
import { toast } from "sonner";
import { useVkuCine } from "@/lib/store/vkucine-store";
import { cn, formatVnd } from "@/lib/format";
import type { Auditorium, Seat, SeatType } from "@/types/domain";

type BrushMode = "standard" | "vip" | "couple" | "aisle";

const BRUSHES: Array<{ id: BrushMode; label: string; modifier: number; color: string }> = [
  { id: "standard", label: "Ghế Thường (+0đ)", modifier: 0, color: "border-zinc-600 bg-zinc-800 text-zinc-200" },
  { id: "vip", label: "Ghế VIP (+25k)", modifier: 25000, color: "border-amber-500/70 bg-amber-950/40 text-amber-300" },
  { id: "couple", label: "Ghế Đôi (+75k)", modifier: 75000, color: "border-pink-500/70 bg-pink-950/40 text-pink-300" },
  { id: "aisle", label: "Tắt (Lối đi)", modifier: 0, color: "border-dashed border-zinc-600 bg-zinc-950 text-zinc-500" },
];

export function SeatMapEditor({ auditorium }: { auditorium: Auditorium }) {
  const { state, updateAuditoriumSeats, regenerateAuditoriumSeats } = useVkuCine();
  const [brush, setBrush] = useState<BrushMode>("vip");
  const [rowsInput, setRowsInput] = useState(auditorium.total_rows);
  const [colsInput, setColsInput] = useState(auditorium.seats_per_row);

  const originalSeats = useMemo(
    () =>
      state.seats
        .filter((s) => s.auditorium_id === auditorium.id)
        .sort((a, b) =>
          a.row_label === b.row_label
            ? a.seat_number - b.seat_number
            : a.row_label.localeCompare(b.row_label)
        ),
    [state.seats, auditorium.id]
  );

  const [draftSeats, setDraftSeats] = useState<Seat[]>(originalSeats);
  const [dirty, setDirty] = useState(false);

  const seatsByRow = useMemo(() => {
    const map = new Map<string, Seat[]>();
    draftSeats.forEach((s) => {
      if (!map.has(s.row_label)) map.set(s.row_label, []);
      map.get(s.row_label)!.push(s);
    });
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [draftSeats]);

  const applyBrushToSeat = (seat: Seat): Seat => {
    if (brush === "aisle") {
      return { ...seat, is_active: false };
    }
    const modifier = brush === "vip" ? 25000 : brush === "couple" ? 75000 : 0;
    return {
      ...seat,
      seat_type: brush as SeatType,
      price_modifier: modifier,
      is_active: true,
    };
  };

  const handlePaintSeat = (seatId: number) => {
    setDraftSeats((prev) => prev.map((s) => (s.id === seatId ? applyBrushToSeat(s) : s)));
    setDirty(true);
  };

  const handlePaintRow = (rowLabel: string) => {
    setDraftSeats((prev) => prev.map((s) => (s.row_label === rowLabel ? applyBrushToSeat(s) : s)));
    setDirty(true);
  };

  const handleSave = () => {
    const res = updateAuditoriumSeats(
      draftSeats.map((s) => ({
        id: s.id,
        seat_type: s.seat_type,
        price_modifier: s.price_modifier,
        is_active: s.is_active,
      }))
    );
    if (res.ok) {
      setDirty(false);
      toast.success(`Đã lưu sơ đồ ghế cho ${auditorium.name}!`);
    }
  };

  const handleRegenerate = () => {
    const res = regenerateAuditoriumSeats(auditorium.id, Number(rowsInput), Number(colsInput));
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success(`Đã tạo lại lưới ghế ${rowsInput} hàng × ${colsInput} ghế.`);
  };

  const activeCount = draftSeats.filter((s) => s.is_active).length;

  return (
    <div className="rounded-2xl border border-white/10 bg-[#121218] p-5 space-y-5">
      <div className="flex flex-col gap-4 border-b border-white/10 pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h3 className="text-base font-bold text-white">
            Trình Chỉnh Sửa Sơ Đồ Ghế — {auditorium.name}
          </h3>
          <p className="text-xs text-zinc-400">
            Chọn loại cọ bên dưới rồi nhấp vào từng ghế hoặc tên hàng (A, B, C...) để đổi nhanh. ({activeCount} ghế hoạt động)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#09090B] px-3 py-1.5 text-xs">
            <Grid className="h-3.5 w-3.5 text-zinc-400" />
            <input
              type="number"
              min={2}
              max={14}
              value={rowsInput}
              onChange={(e) => setRowsInput(Number(e.target.value))}
              className="w-10 bg-transparent text-center font-mono font-bold text-white focus:outline-none"
              aria-label="Số hàng"
            />
            <span className="text-zinc-500">×</span>
            <input
              type="number"
              min={4}
              max={16}
              value={colsInput}
              onChange={(e) => setColsInput(Number(e.target.value))}
              className="w-10 bg-transparent text-center font-mono font-bold text-white focus:outline-none"
              aria-label="Số ghế mỗi hàng"
            />
            <button
              type="button"
              onClick={handleRegenerate}
              className="ml-1 rounded-lg bg-white/10 px-2.5 py-1 font-semibold text-zinc-200 hover:bg-white/20"
            >
              Tạo lại lưới
            </button>
          </div>

          <button
            type="button"
            onClick={handleSave}
            disabled={!dirty}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-500 disabled:opacity-40"
          >
            <Save className="h-3.5 w-3.5" />
            Lưu sơ đồ ghế
          </button>
        </div>
      </div>

      {/* Brush Selector */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-zinc-400 mr-2">
          <Paintbrush className="h-3.5 w-3.5 text-rose-400" />
          Cọ vẽ ghế:
        </span>
        {BRUSHES.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => setBrush(b.id)}
            className={cn(
              "rounded-xl border px-3 py-1.5 text-xs font-bold transition",
              b.color,
              brush === b.id ? "ring-2 ring-rose-500 ring-offset-2 ring-offset-[#121218]" : "opacity-75 hover:opacity-100"
            )}
          >
            {b.label}
          </button>
        ))}
      </div>

      {/* Seat Grid */}
      <div className="overflow-x-auto pb-2">
        <div className="mx-auto flex w-fit flex-col gap-2">
          <div className="mx-auto mb-4 h-3 w-72 rounded-t-full bg-gradient-to-b from-rose-500/40 to-transparent border-t-2 border-white/50 text-center">
            <span className="text-[10px] tracking-widest text-zinc-400 uppercase">Màn hình</span>
          </div>

          {seatsByRow.map(([rowLabel, rowSeats]) => (
            <div key={rowLabel} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handlePaintRow(rowLabel)}
                title={`Đổi cả hàng ${rowLabel}`}
                className="w-7 rounded-md bg-white/5 py-1 font-mono text-xs font-bold text-zinc-300 hover:bg-rose-600 hover:text-white"
              >
                {rowLabel}
              </button>

              <div className="flex items-center gap-1.5">
                {rowSeats.map((seat) => (
                  <button
                    key={seat.id}
                    type="button"
                    onClick={() => handlePaintSeat(seat.id)}
                    title={`${seat.seat_code} (${seat.is_active ? `${seat.seat_type} +${formatVnd(seat.price_modifier)}` : "Lối đi"})`}
                    className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-lg border font-mono text-[10px] font-bold transition",
                      !seat.is_active && "border-dashed border-zinc-800 bg-zinc-950/60 text-zinc-700",
                      seat.is_active && seat.seat_type === "standard" && "border-zinc-600 bg-zinc-800 text-zinc-200",
                      seat.is_active && seat.seat_type === "vip" && "border-amber-500/70 bg-amber-950/40 text-amber-300",
                      seat.is_active && seat.seat_type === "couple" && "border-pink-500/70 bg-pink-950/40 text-pink-300"
                    )}
                  >
                    {seat.is_active ? seat.seat_code : "—"}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
