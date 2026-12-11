"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Clapperboard,
  Film,
  LayoutDashboard,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  Ticket,
  User as UserIcon,
  X,
} from "lucide-react";
import { useVkuCine } from "@/lib/store/vkucine-store";
import { cn } from "@/lib/format";

const NAV_LINKS = [
  { href: "/", label: "Trang chủ", icon: Clapperboard },
  { href: "/movies", label: "Phim", icon: Film },
  { href: "/cinemas", label: "Lịch chiếu", icon: MapPin },
  { href: "/my-tickets", label: "Vé của tôi", icon: Ticket },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, logout, mounted } = useVkuCine();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    router.push("/");
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-white/10 bg-[#09090B]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-rose-600 to-rose-500 shadow-lg shadow-rose-600/30 transition group-hover:scale-105">
            <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.2">
              <rect x="3" y="5" width="18" height="14" rx="3" />
              <path d="M9 9.5l6 2.5-6 2.5V9.5z" fill="currentColor" stroke="none" />
            </svg>
          </div>
          <span className="text-lg font-extrabold tracking-tight text-white">
            Vku<span className="text-rose-500">Cine</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition",
                  active
                    ? "bg-white/10 text-white"
                    : "text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
                )}
              >
                <Icon className={cn("h-4 w-4", active ? "text-rose-500" : "text-zinc-500")} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Auth / User Actions */}
        <div className="hidden md:flex items-center gap-3">
          {mounted && currentUser ? (
            <>
              {currentUser.role === "admin" && (
                <Link
                  href="/admin"
                  className="flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-300 transition hover:bg-amber-500/20"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  Quản trị
                </Link>
              )}
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#121218] px-3 py-1.5">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-rose-600/20 text-rose-400">
                  <UserIcon className="h-3.5 w-3.5" />
                </div>
                <div className="text-left leading-tight">
                  <p className="text-xs font-semibold text-zinc-100 max-w-[130px] truncate">
                    {currentUser.full_name}
                  </p>
                  <p className="text-[10px] text-zinc-400">
                    {currentUser.role === "admin" ? "Quản trị viên" : "Thành viên"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Đăng xuất"
                  className="ml-1 rounded-md p-1 text-zinc-400 transition hover:bg-white/10 hover:text-rose-400"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium text-zinc-300 transition hover:bg-white/5 hover:text-white"
              >
                <LogIn className="h-4 w-4" />
                Đăng nhập
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-rose-600/25 transition hover:bg-rose-500"
              >
                Đăng ký
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="rounded-lg p-2 text-zinc-300 hover:bg-white/10 md:hidden"
          aria-label="Mở menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#121218] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium",
                    active ? "bg-white/10 text-white" : "text-zinc-300 hover:bg-white/5"
                  )}
                >
                  <Icon className="h-4 w-4 text-rose-500" />
                  {item.label}
                </Link>
              );
            })}
            {mounted && currentUser?.role === "admin" && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-amber-300 hover:bg-amber-500/10"
              >
                <LayoutDashboard className="h-4 w-4" />
                Bảng điều khiển Admin
              </Link>
            )}
          </div>

          <div className="mt-4 border-t border-white/10 pt-4">
            {mounted && currentUser ? (
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-white">{currentUser.full_name}</p>
                  <p className="text-xs text-zinc-400">{currentUser.email}</p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-rose-400 hover:bg-rose-500/10"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Đăng xuất
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg border border-white/10 py-2 text-center text-sm font-medium text-zinc-200"
                >
                  Đăng nhập
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg bg-rose-600 py-2 text-center text-sm font-semibold text-white"
                >
                  Đăng ký
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
