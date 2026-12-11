"use client";

import React, { useMemo, useState } from "react";
import { Lock, Search, Shield, Unlock, User } from "lucide-react";
import { toast } from "sonner";
import { useVkuCine } from "@/lib/store/vkucine-store";
import { cn, formatDateTimeVi } from "@/lib/format";

export default function AdminUsersPage() {
  const { state, currentUser, updateUserRole, toggleUserActive } = useVkuCine();
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.profiles.filter((p) => {
      if (!q) return true;
      return (
        p.full_name.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        p.phone.includes(q)
      );
    });
  }, [state.profiles, search]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white">Người Dùng</h1>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm theo tên, email hoặc số điện thoại..."
          className="w-full rounded-xl border border-white/10 bg-[#121218] py-2.5 pl-10 pr-4 text-sm text-white focus:border-rose-500 focus:outline-none"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#121218]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 bg-[#0D0D12] text-zinc-400">
              <tr>
                <th className="px-4 py-3.5">Người dùng</th>
                <th className="px-4 py-3.5">Số điện thoại</th>
                <th className="px-4 py-3.5">Vai trò</th>
                <th className="px-4 py-3.5">Trạng thái</th>
                <th className="px-4 py-3.5">Ngày tham gia</th>
                <th className="px-4 py-3.5 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((user) => {
                const isSelf = user.id === currentUser?.id;
                return (
                  <tr key={user.id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3">
                      <p className="font-bold text-white">{user.full_name}</p>
                      <p className="text-[11px] text-zinc-400">{user.email}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-zinc-300">{user.phone || "—"}</td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold",
                          user.role === "admin"
                            ? "border-amber-500/30 bg-amber-500/15 text-amber-300"
                            : "border-white/10 bg-white/5 text-zinc-300"
                        )}
                      >
                        {user.role === "admin" ? (
                          <Shield className="h-3 w-3" />
                        ) : (
                          <User className="h-3 w-3" />
                        )}
                        {user.role === "admin" ? "Admin" : "Khách hàng"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                          user.is_active
                            ? "bg-emerald-500/15 text-emerald-400"
                            : "bg-rose-500/15 text-rose-400"
                        )}
                      >
                        {user.is_active ? "Hoạt động" : "Đã khóa"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-zinc-400">{formatDateTimeVi(user.created_at)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() => {
                            const nextRole = user.role === "admin" ? "customer" : "admin";
                            const res = updateUserRole(user.id, nextRole);
                            if (!res.ok) toast.error(res.error);
                            else toast.success(`Đã đổi vai trò của ${user.full_name} thành ${nextRole}.`);
                          }}
                          className="rounded-lg border border-white/10 px-2.5 py-1 text-[11px] font-semibold text-zinc-200 hover:bg-white/10 disabled:opacity-40"
                        >
                          {user.role === "admin" ? "Hạ xuống Khách" : "Cấp quyền Admin"}
                        </button>
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() => {
                            const res = toggleUserActive(user.id);
                            if (!res.ok) toast.error(res.error);
                            else toast.info(user.is_active ? "Đã khóa tài khoản." : "Đã mở khóa tài khoản.");
                          }}
                          className="rounded-lg border border-white/10 p-1.5 text-zinc-300 hover:bg-white/10 disabled:opacity-40"
                          title={user.is_active ? "Khóa tài khoản" : "Mở khóa"}
                        >
                          {user.is_active ? (
                            <Lock className="h-3.5 w-3.5 text-rose-400" />
                          ) : (
                            <Unlock className="h-3.5 w-3.5 text-emerald-400" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
