"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  CalendarClock,
  Clapperboard,
  Film,
  LayoutDashboard,
  LogOut,
  Menu,
  Popcorn,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Ticket,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useVkuCine } from "@/lib/store/vkucine-store";
import { cn } from "@/lib/format";

const ADMIN_NAV = [
  { href: "/admin", label: "Tổng quan", icon: LayoutDashboard },
  { href: "/admin/movies", label: "Quản lý Phim", icon: Film },
  { href: "/admin/cinemas", label: "Phòng chiếu & Ghế", icon: Building2 },
  { href: "/admin/showtimes", label: "Suất chiếu", icon: CalendarClock },
  { href: "/admin/catalog", label: "Combo & Voucher", icon: Popcorn },
  { href: "/admin/bookings", label: "Đơn đặt vé", icon: Ticket },
  { href: "/admin/users", label: "Người dùng", icon: Users },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, mounted, quickLogin, logout, resetDemoData } = useVkuCine();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!mounted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09090B]">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-rose-600 border-t-transparent" />
      </div>
    );
  }

  if (!currentUser || currentUser.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09090B] px-4">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#121218] p-8 text-center shadow-2xl">
          <ShieldAlert className="mx-auto h-12 w-12 text-amber-400" />
          <h1 className="mt-4 text-xl font-extrabold text-white">
            Khu vực dành riêng cho Quản trị viên
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            {currentUser
              ? `Tài khoản "${currentUser.email}" đang là Khách hàng (customer), không có quyền truy cập Admin.`
              : "Vui lòng đăng nhập bằng tài khoản Quản trị viên VkuCine để tiếp tục."}
          </p>
          <div className="mt-6 space-y-2.5">
            <button
              type="button"
              onClick={() => {
                quickLogin("admin");
                toast.success("Đã chuyển sang tài khoản Admin VkuCine!");
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 py-2.5 text-sm font-bold text-zinc-950 hover:bg-amber-400"
            >
              <ShieldCheck className="h-4 w-4" />
              Đăng nhập nhanh (Admin Demo)
            </button>
            <Link
              href="/login?next=/admin"
              className="block w-full rounded-xl border border-white/15 bg-white/5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
            >
              Đến trang Đăng nhập
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 pt-2 text-xs text-zinc-400 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Quay về Trang chủ Khách hàng
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#09090B]">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/10 bg-[#101016] transition-transform lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <Link href="/admin" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-600 text-white">
              <Clapperboard className="h-4 w-4" />
            </div>
            <div>
              <span className="text-base font-extrabold text-white">
                Vku<span className="text-rose-500">Cine</span>
              </span>
              <span className="ml-1.5 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                ADMIN
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-zinc-400 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3 overflow-y-auto">
          {ADMIN_NAV.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition",
                  active
                    ? "bg-rose-600 text-white shadow-lg shadow-rose-600/25"
                    : "text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-3 space-y-2">
          <button
            type="button"
            onClick={() => {
              resetDemoData();
              toast.success("Đã khôi phục dữ liệu mẫu VkuCine ban đầu!");
            }}
            className="flex w-full items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-semibold text-zinc-300 hover:bg-white/10"
          >
            <RotateCcw className="h-3.5 w-3.5 text-amber-400" />
            Khôi phục dữ liệu mẫu
          </button>

          <Link
            href="/"
            className="flex w-full items-center gap-2.5 rounded-xl border border-white/10 px-3.5 py-2 text-xs font-semibold text-zinc-300 hover:bg-white/5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Về trang Khách hàng
          </Link>

          <div className="flex items-center justify-between rounded-xl bg-[#09090B] px-3 py-2">
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-white">{currentUser.full_name}</p>
              <p className="truncate text-[10px] text-zinc-500">{currentUser.email}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                logout();
                router.push("/");
              }}
              title="Đăng xuất"
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-rose-400"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Area */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex h-16 items-center justify-between border-b border-white/10 bg-[#0D0D12] px-4 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-zinc-300 hover:bg-white/10 lg:hidden"
              aria-label="Mở menu quản trị"
            >
              <Menu className="h-5 w-5" />
            </button>
            <p className="text-sm font-semibold text-zinc-300">
              Quản trị VkuCine
            </p>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
