"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Clapperboard, Lock, Mail, ShieldCheck, User } from "lucide-react";
import { toast } from "sonner";
import { useVkuCine } from "@/lib/store/vkucine-store";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next") || "/";
  const { login, quickLogin } = useVkuCine();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = login(email, password);
    if (!res.ok || !res.data) {
      toast.error(res.error || "Đăng nhập thất bại.");
      return;
    }
    toast.success(`Chào mừng ${res.data.full_name}!`);
    if (res.data.role === "admin" && nextUrl === "/") {
      router.push("/admin");
    } else {
      router.push(nextUrl);
    }
  };

  const handleDemo = (role: "customer" | "admin") => {
    const res = quickLogin(role);
    if (res.ok && res.data) {
      toast.success(`Đã đăng nhập Demo (${res.data.full_name})`);
      if (role === "admin" && nextUrl === "/") {
        router.push("/admin");
      } else {
        router.push(nextUrl);
      }
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#09090B] px-4 py-12">
      <div className="w-full max-w-md space-y-6 rounded-3xl border border-white/10 bg-[#121218] p-7 sm:p-8 shadow-2xl">
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-600 text-white">
              <Clapperboard className="h-5 w-5" />
            </div>
            <span className="text-2xl font-extrabold text-white">
              Vku<span className="text-rose-500">Cine</span>
            </span>
          </Link>
          <h1 className="mt-4 text-xl font-bold text-white">Đăng nhập tài khoản</h1>
          <p className="mt-1 text-xs text-zinc-400">
            Đặt vé nhanh chóng, giữ ghế và quản lý vé điện tử QR.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-zinc-300">Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="khachhang@vkucine.vn"
                className="w-full rounded-xl border border-white/10 bg-[#09090B] py-2.5 pl-10 pr-4 text-sm text-white focus:border-rose-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-zinc-300">Mật khẩu</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-white/10 bg-[#09090B] py-2.5 pl-10 pr-4 text-sm text-white focus:border-rose-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-rose-600 py-3 text-sm font-bold text-white shadow-lg shadow-rose-600/25 transition hover:bg-rose-500"
          >
            Đăng nhập
          </button>
        </form>

        {/* Quick Demo Box */}
        <div className="rounded-2xl border border-dashed border-amber-500/35 bg-[#09090B] p-4 space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
            Đăng nhập nhanh (Demo Chấm bài)
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleDemo("customer")}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#121218] px-3 py-2 text-xs font-semibold text-zinc-200 hover:border-rose-500"
            >
              <User className="h-3.5 w-3.5 text-rose-400" />
              Khách hàng
            </button>
            <button
              type="button"
              onClick={() => handleDemo("admin")}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/20"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin VkuCine
            </button>
          </div>
          <p className="text-[10px] text-zinc-500 leading-relaxed">
            Customer: <code>khachhang@vkucine.vn</code> / <code>Customer@123</code>
            <br />
            Admin: <code>admin@vkucine.vn</code> / <code>Admin@123</code>
          </p>
        </div>

        <p className="text-center text-xs text-zinc-400">
          Chưa có tài khoản?{" "}
          <Link href="/register" className="font-bold text-rose-400 hover:text-rose-300">
            Đăng ký ngay
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#09090B]" />}>
      <LoginFormContent />
    </Suspense>
  );
}
