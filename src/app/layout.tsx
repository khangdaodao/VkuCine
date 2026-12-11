import type { Metadata } from "next";
import { Be_Vietnam_Pro, JetBrains_Mono } from "next/font/google";
import { Toaster } from "sonner";
import { VkuCineProvider } from "@/lib/store/vkucine-store";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  variable: "--font-vietnam",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "VkuCine — Hệ Thống Đặt Vé Xem Phim Trực Tuyến",
  description:
    "Đặt vé xem phim trực tuyến VkuCine: chọn ghế theo thời gian thực, combo bắp nước, ưu đãi sinh viên và vé QR tiện lợi.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${beVietnamPro.variable} ${jetbrainsMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-[#09090B] text-zinc-100 selection:bg-rose-600/40 selection:text-white">
        <VkuCineProvider>
          {children}
          <Toaster richColors theme="dark" position="top-right" />
        </VkuCineProvider>
      </body>
    </html>
  );
}
