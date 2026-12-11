"use client";

import React, { useEffect } from "react";
import { X, Film } from "lucide-react";
import { getYoutubeEmbedUrl } from "@/lib/format";

interface TrailerModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  trailerUrl: string;
}

export function TrailerModal({ open, onClose, title, trailerUrl }: TrailerModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const embedUrl = getYoutubeEmbedUrl(trailerUrl);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Trailer ${title}`}
    >
      <div
        className="w-full max-w-4xl overflow-hidden rounded-2xl border border-white/10 bg-[#121218] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <Film className="h-5 w-5 text-rose-500" />
            <h3 className="text-sm sm:text-base font-bold text-white line-clamp-1">
              Trailer chính thức — {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-white/10 hover:text-white"
            aria-label="Đóng trailer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="relative aspect-video w-full bg-black">
          {embedUrl ? (
            <iframe
              src={embedUrl}
              title={`Trailer ${title}`}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-zinc-400">
              <Film className="h-10 w-10 text-zinc-600" />
              <p className="text-sm">Chưa có liên kết video trailer hợp lệ cho phim này.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
