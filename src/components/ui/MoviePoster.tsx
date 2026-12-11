"use client";

import React, { useState } from "react";
import { Film, Star } from "lucide-react";
import type { AgeRating } from "@/types/domain";
import { cn } from "@/lib/format";

const AGE_RATING_COLORS: Record<AgeRating, string> = {
  P: "bg-emerald-500/90 text-white",
  K: "bg-sky-500/90 text-white",
  T13: "bg-amber-500/90 text-zinc-950",
  T16: "bg-orange-500/90 text-white",
  T18: "bg-rose-600/95 text-white",
};

interface MoviePosterProps {
  src: string;
  title: string;
  ageRating?: AgeRating;
  rating?: number;
  className?: string;
  compact?: boolean;
}

export function MoviePoster({
  src,
  title,
  ageRating,
  rating,
  className,
  compact = false,
}: MoviePosterProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-zinc-900 border border-white/10 select-none",
        className
      )}
    >
      {src && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={title}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-rose-950/70 via-zinc-900 to-zinc-950 p-4 text-center">
          <Film className="mb-2 h-8 w-8 text-rose-400/80" />
          <p className="line-clamp-3 text-xs font-semibold text-zinc-200">{title}</p>
        </div>
      )}

      {!compact && ageRating && (
        <span
          className={cn(
            "absolute left-2.5 top-2.5 rounded-md px-2 py-0.5 text-[11px] font-extrabold tracking-wide shadow-md",
            AGE_RATING_COLORS[ageRating]
          )}
        >
          {ageRating}
        </span>
      )}

      {!compact && typeof rating === "number" && (
        <span className="absolute right-2.5 top-2.5 flex items-center gap-1 rounded-md bg-black/70 px-2 py-0.5 text-xs font-bold text-amber-400 backdrop-blur-md border border-white/10">
          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  );
}
