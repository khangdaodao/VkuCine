import React from "react";
import Link from "next/link";
import { MapPin, Phone } from "lucide-react";

export function Footer() {
  return (
    <footer className="no-print mt-auto border-t border-white/10 bg-[#070709] text-zinc-400">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3 md:items-center">
          <div>
            <span className="text-lg font-extrabold text-white">
              Vku<span className="text-rose-500">Cine</span>
            </span>
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-zinc-400">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-rose-500" />
              470 Trần Đại Nghĩa, Ngũ Hành Sơn, Đà Nẵng
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-400">
              <Phone className="h-3.5 w-3.5 shrink-0 text-rose-500" />
              Hotline: 1900 6868 • support@vkucine.vn
            </p>
          </div>

          <div className="flex flex-wrap gap-5 text-xs font-medium md:justify-center">
            <Link href="/movies" className="hover:text-white transition">
              Phim
            </Link>
            <Link href="/cinemas" className="hover:text-white transition">
              Lịch chiếu
            </Link>
            <Link href="/my-tickets" className="hover:text-white transition">
              Vé của tôi
            </Link>
            <Link href="/admin" className="text-amber-400 hover:text-amber-300 transition">
              Quản trị
            </Link>
          </div>

          <p className="text-xs text-zinc-500 md:text-right">
            © 2026 VkuCine • Đồ án PTTKHT
          </p>
        </div>
      </div>
    </footer>
  );
}
