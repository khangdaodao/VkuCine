"use client";

import React, { useState } from "react";
import { Edit2, Plus, Popcorn, Tag, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { useVkuCine } from "@/lib/store/vkucine-store";
import { cn, formatDateKey, formatVnd } from "@/lib/format";
import type { Combo, DiscountType, Voucher } from "@/types/domain";

export default function AdminCatalogPage() {
  const { state, upsertCombo, deleteCombo, upsertVoucher, deleteVoucher } = useVkuCine();
  const [tab, setTab] = useState<"combos" | "vouchers">("combos");

  // Combo Modal
  const [comboModal, setComboModal] = useState(false);
  const [editingComboId, setEditingComboId] = useState<number | undefined>();
  const [cName, setCName] = useState("");
  const [cDesc, setCDesc] = useState("");
  const [cPrice, setCPrice] = useState(79000);
  const [cActive, setCActive] = useState(true);

  // Voucher Modal
  const [voucherModal, setVoucherModal] = useState(false);
  const [editingVoucherId, setEditingVoucherId] = useState<number | undefined>();
  const [vCode, setVCode] = useState("");
  const [vDesc, setVDesc] = useState("");
  const [vType, setVType] = useState<DiscountType>("percent");
  const [vValue, setVValue] = useState(20);
  const [vMinOrder, setVMinOrder] = useState(100000);
  const [vMaxDiscount, setVMaxDiscount] = useState<string>("50000");
  const [vLimit, setVLimit] = useState(100);
  const [vActive, setVActive] = useState(true);

  const openComboCreate = () => {
    setEditingComboId(undefined);
    setCName("");
    setCDesc("");
    setCPrice(79000);
    setCActive(true);
    setComboModal(true);
  };

  const openComboEdit = (c: Combo) => {
    setEditingComboId(c.id);
    setCName(c.name);
    setCDesc(c.description);
    setCPrice(c.price);
    setCActive(c.is_active);
    setComboModal(true);
  };

  const handleSaveCombo = (e: React.FormEvent) => {
    e.preventDefault();
    upsertCombo({
      id: editingComboId,
      name: cName.trim(),
      description: cDesc.trim(),
      price: Number(cPrice),
      image_url: "",
      is_active: cActive,
    });
    toast.success(editingComboId ? "Đã cập nhật Combo!" : "Đã thêm Combo mới!");
    setComboModal(false);
  };

  const openVoucherCreate = () => {
    setEditingVoucherId(undefined);
    setVCode("");
    setVDesc("");
    setVType("percent");
    setVValue(20);
    setVMinOrder(100000);
    setVMaxDiscount("50000");
    setVLimit(100);
    setVActive(true);
    setVoucherModal(true);
  };

  const openVoucherEdit = (v: Voucher) => {
    setEditingVoucherId(v.id);
    setVCode(v.code);
    setVDesc(v.description);
    setVType(v.discount_type);
    setVValue(v.discount_value);
    setVMinOrder(v.min_order_amount);
    setVMaxDiscount(v.max_discount_amount ? String(v.max_discount_amount) : "");
    setVLimit(v.usage_limit);
    setVActive(v.is_active);
    setVoucherModal(true);
  };

  const handleSaveVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date();
    const until = new Date(now);
    until.setDate(until.getDate() + 90);

    const res = upsertVoucher({
      id: editingVoucherId,
      code: vCode.trim().toUpperCase(),
      description: vDesc.trim(),
      discount_type: vType,
      discount_value: Number(vValue),
      min_order_amount: Number(vMinOrder),
      max_discount_amount: vType === "percent" && vMaxDiscount ? Number(vMaxDiscount) : null,
      usage_limit: Number(vLimit),
      valid_from: now.toISOString(),
      valid_until: until.toISOString(),
      is_active: vActive,
    });

    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success(editingVoucherId ? "Đã cập nhật Voucher!" : "Đã thêm Voucher mới!");
    setVoucherModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Combo & Voucher</h1>
        </div>

        <button
          type="button"
          onClick={tab === "combos" ? openComboCreate : openVoucherCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-rose-600/25 hover:bg-rose-500"
        >
          <Plus className="h-4 w-4" />
          {tab === "combos" ? "Thêm Combo" : "Thêm Voucher"}
        </button>
      </div>

      {/* Tabs */}
      <div className="inline-flex rounded-xl border border-white/10 bg-[#121218] p-1">
        <button
          type="button"
          onClick={() => setTab("combos")}
          className={cn(
            "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition",
            tab === "combos" ? "bg-rose-600 text-white" : "text-zinc-400 hover:text-white"
          )}
        >
          <Popcorn className="h-4 w-4" />
          Combo Bắp Nước ({state.combos.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("vouchers")}
          className={cn(
            "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition",
            tab === "vouchers" ? "bg-rose-600 text-white" : "text-zinc-400 hover:text-white"
          )}
        >
          <Tag className="h-4 w-4" />
          Mã Giảm Giá ({state.vouchers.length})
        </button>
      </div>

      {tab === "combos" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {state.combos.map((combo) => (
            <div
              key={combo.id}
              className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#121218] p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-bold text-white">{combo.name}</h3>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-bold",
                      combo.is_active
                        ? "bg-emerald-500/15 text-emerald-400"
                        : "bg-zinc-700/40 text-zinc-400"
                    )}
                  >
                    {combo.is_active ? "Đang bán" : "Tạm ẩn"}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-zinc-400">{combo.description}</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                <span className="font-mono text-base font-extrabold text-amber-400">
                  {formatVnd(combo.price)}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openComboEdit(combo)}
                    className="rounded-lg border border-white/10 p-1.5 text-zinc-300 hover:bg-white/10"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      deleteCombo(combo.id);
                      toast.success("Đã xóa Combo.");
                    }}
                    className="rounded-lg border border-rose-500/20 p-1.5 text-rose-400 hover:bg-rose-500/15"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#121218]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/10 bg-[#0D0D12] text-zinc-400">
                <tr>
                  <th className="px-4 py-3.5">Mã Voucher</th>
                  <th className="px-4 py-3.5">Mô tả</th>
                  <th className="px-4 py-3.5">Mức giảm</th>
                  <th className="px-4 py-3.5">Đơn tối thiểu</th>
                  <th className="px-4 py-3.5">Đã dùng / Giới hạn</th>
                  <th className="px-4 py-3.5">Hạn dùng</th>
                  <th className="px-4 py-3.5">Trạng thái</th>
                  <th className="px-4 py-3.5 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {state.vouchers.map((v) => (
                  <tr key={v.id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3 font-mono text-sm font-extrabold text-amber-400">
                      {v.code}
                    </td>
                    <td className="px-4 py-3 text-zinc-300 max-w-xs">{v.description}</td>
                    <td className="px-4 py-3 font-mono font-semibold text-white">
                      {v.discount_type === "percent"
                        ? `${v.discount_value}%${v.max_discount_amount ? ` (tối đa ${formatVnd(v.max_discount_amount)})` : ""}`
                        : formatVnd(v.discount_value)}
                    </td>
                    <td className="px-4 py-3 font-mono text-zinc-300">
                      {formatVnd(v.min_order_amount)}
                    </td>
                    <td className="px-4 py-3 font-mono text-zinc-300">
                      {v.used_count} / {v.usage_limit}
                    </td>
                    <td className="px-4 py-3 font-mono text-zinc-400">
                      {formatDateKey(v.valid_until)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-bold",
                          v.is_active
                            ? "bg-emerald-500/15 text-emerald-400"
                            : "bg-zinc-700/40 text-zinc-400"
                        )}
                      >
                        {v.is_active ? "Hoạt động" : "Tắt"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => openVoucherEdit(v)}
                          className="rounded-lg border border-white/10 p-1.5 text-zinc-300 hover:bg-white/10"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deleteVoucher(v.id);
                            toast.success("Đã xóa Voucher.");
                          }}
                          className="rounded-lg border border-rose-500/20 p-1.5 text-rose-400 hover:bg-rose-500/15"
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
      )}

      {/* Combo Modal */}
      {comboModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#121218] p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white">
                {editingComboId ? "Sửa Combo" : "Thêm Combo Mới"}
              </h3>
              <button type="button" onClick={() => setComboModal(false)} className="text-zinc-400">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveCombo} className="mt-4 space-y-3 text-sm">
              <div>
                <label className="mb-1 block text-xs text-zinc-300">Tên Combo *</label>
                <input
                  required
                  value={cName}
                  onChange={(e) => setCName(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-zinc-300">Mô tả</label>
                <textarea
                  rows={2}
                  value={cDesc}
                  onChange={(e) => setCDesc(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3 py-2 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-zinc-300">Giá bán (VND) *</label>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    required
                    value={cPrice}
                    onChange={(e) => setCPrice(Number(e.target.value))}
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3 py-2 font-mono text-white"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2 text-xs text-zinc-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={cActive}
                      onChange={(e) => setCActive(e.target.checked)}
                      className="accent-rose-600"
                    />
                    Đang mở bán
                  </label>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setComboModal(false)} className="rounded-xl border border-white/10 px-4 py-2 text-xs text-zinc-300">
                  Hủy
                </button>
                <button type="submit" className="rounded-xl bg-rose-600 px-5 py-2 text-xs font-bold text-white">
                  Lưu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Voucher Modal */}
      {voucherModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#121218] p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white">
                {editingVoucherId ? "Sửa Voucher" : "Thêm Voucher Mới"}
              </h3>
              <button type="button" onClick={() => setVoucherModal(false)} className="text-zinc-400">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveVoucher} className="mt-4 space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-zinc-300">Mã Code *</label>
                  <input
                    required
                    value={vCode}
                    onChange={(e) => setVCode(e.target.value.toUpperCase())}
                    placeholder="VKU20"
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3 py-2 font-mono uppercase text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-zinc-300">Loại giảm giá</label>
                  <select
                    value={vType}
                    onChange={(e) => setVType(e.target.value as DiscountType)}
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3 py-2 text-white"
                  >
                    <option value="percent">Theo phần trăm (%)</option>
                    <option value="fixed">Số tiền cố định (VND)</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs text-zinc-300">Mô tả</label>
                <input
                  value={vDesc}
                  onChange={(e) => setVDesc(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3 py-2 text-white"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-zinc-300">Giá trị giảm *</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={vValue}
                    onChange={(e) => setVValue(Number(e.target.value))}
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3 py-2 font-mono text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-zinc-300">Đơn tối thiểu</label>
                  <input
                    type="number"
                    min={0}
                    step={10000}
                    value={vMinOrder}
                    onChange={(e) => setVMinOrder(Number(e.target.value))}
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3 py-2 font-mono text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-zinc-300">Giới hạn lượt</label>
                  <input
                    type="number"
                    min={1}
                    value={vLimit}
                    onChange={(e) => setVLimit(Number(e.target.value))}
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3 py-2 font-mono text-white"
                  />
                </div>
              </div>
              {vType === "percent" && (
                <div>
                  <label className="mb-1 block text-xs text-zinc-300">Giảm tối đa (VND, để trống nếu không giới hạn)</label>
                  <input
                    type="number"
                    min={0}
                    step={5000}
                    value={vMaxDiscount}
                    onChange={(e) => setVMaxDiscount(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3 py-2 font-mono text-white"
                  />
                </div>
              )}
              <label className="flex items-center gap-2 text-xs text-zinc-200 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={vActive}
                  onChange={(e) => setVActive(e.target.checked)}
                  className="accent-rose-600"
                />
                Kích hoạt mã giảm giá
              </label>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setVoucherModal(false)} className="rounded-xl border border-white/10 px-4 py-2 text-xs text-zinc-300">
                  Hủy
                </button>
                <button type="submit" className="rounded-xl bg-rose-600 px-5 py-2 text-xs font-bold text-white">
                  Lưu Voucher
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
