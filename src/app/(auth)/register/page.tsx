"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Clapperboard, Lock, Mail, Phone, User } from "lucide-react";
import { toast } from "sonner";
import { useVkuCine } from "@/lib/store/vkucine-store";

function RegisterFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next") || "/";
  const { register } = useVkuCine();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast.error("Mật khẩu phải có ít nhất 6 ký tự.");
      return;
    }
    const res = register({
      full_name: fullName,
      email,
      phone,
      password,
    });
    if (!res.ok) {
      toast.error(res.error || "Đăng ký thất bại.");
      return;
    }
    toast.success("Đăng ký tài khoản VkuCine thành công!");
    router.push(nextUrl);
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
          <h1 className="mt-4 text-xl font-bold text-white">Tạo tài khoản thành viên</h1>
          <p className="mt-1 text-xs text-zinc-400">
            Nhận ngay ưu đãi mã WELCOME15 & STUDENT50 khi đặt vé.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-zinc-300">Họ và tên</label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nguyễn Văn A"
                className="w-full rounded-xl border border-white/10 bg-[#09090B] py-2.5 pl-10 pr-4 text-sm text-white focus:border-rose-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-zinc-300">Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@vku.udn.vn"
                className="w-full rounded-xl border border-white/10 bg-[#09090B] py-2.5 pl-10 pr-4 text-sm text-white focus:border-rose-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-zinc-300">Số điện thoại</label>
            <div className="relative">
              <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0905xxxxxx"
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
                placeholder="Tối thiểu 6 ký tự"
                className="w-full rounded-xl border border-white/10 bg-[#09090B] py-2.5 pl-10 pr-4 text-sm text-white focus:border-rose-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-rose-600 py-3 text-sm font-bold text-white shadow-lg shadow-rose-600/25 transition hover:bg-rose-500"
          >
            Đăng ký tài khoản
          </button>
        </form>

        <p className="text-center text-xs text-zinc-400">
          Đã có tài khoản?{" "}
          <Link href="/login" className="font-bold text-rose-400 hover:text-rose-300">
            Đăng nhập
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#09090B]" />}>
      <RegisterFormContent />
    </Suspense>
  );
}
