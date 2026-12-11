"use client";

import React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatVnd } from "@/lib/format";

interface DailyPoint {
  date: string;
  revenue: number;
  tickets: number;
}

interface TopMoviePoint {
  name: string;
  revenue: number;
}

interface AuditoriumPoint {
  name: string;
  revenue: number;
}

export function RevenueCharts({
  dailyData,
  topMovies,
  auditoriumRevenue,
}: {
  dailyData: DailyPoint[];
  topMovies: TopMoviePoint[];
  auditoriumRevenue: AuditoriumPoint[];
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* 7-day Revenue Area Chart */}
      <div className="rounded-2xl border border-white/10 bg-[#121218] p-5 lg:col-span-7">
        <div className="mb-4">
          <h2 className="text-base font-bold text-white">Doanh thu 7 ngày</h2>
        </div>
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={dailyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#e11d48" stopOpacity={0.5} />
                  <stop offset="95%" stopColor="#e11d48" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="date" stroke="#71717a" fontSize={12} />
              <YAxis
                stroke="#71717a"
                fontSize={11}
                tickFormatter={(val) => `${Math.round(Number(val) / 1000)}k`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#09090b",
                  border: "1px solid rgba(255,255,255,0.12)",
                  borderRadius: "12px",
                  fontSize: "12px",
                }}
                formatter={(value) => [formatVnd(Number(value)), "Doanh thu"]}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#e11d48"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#revGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Movies BarChart */}
      <div className="rounded-2xl border border-white/10 bg-[#121218] p-5 lg:col-span-5">
        <div className="mb-4">
          <h2 className="text-base font-bold text-white">Top Phim Doanh Thu</h2>
        </div>
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={topMovies}
              layout="vertical"
              margin={{ top: 5, right: 16, left: 8, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis
                type="number"
                stroke="#71717a"
                fontSize={11}
                tickFormatter={(val) => `${Math.round(Number(val) / 1000)}k`}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={120}
                stroke="#a1a1aa"
                fontSize={11}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#09090b",
                  border: "1px solid rgba(255,255,255,0.12)",
                  borderRadius: "12px",
                  fontSize: "12px",
                }}
                formatter={(value) => [formatVnd(Number(value)), "Doanh thu"]}
              />
              <Bar dataKey="revenue" fill="#f59e0b" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Auditorium Revenue Breakdown */}
      <div className="rounded-2xl border border-white/10 bg-[#121218] p-5 lg:col-span-12">
        <div className="mb-4">
          <h2 className="text-base font-bold text-white">Doanh Thu Theo Phòng Chiếu</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {auditoriumRevenue.map((item) => (
            <div
              key={item.name}
              className="rounded-xl border border-white/10 bg-[#09090B] p-4"
            >
              <p className="text-xs font-semibold text-zinc-400 line-clamp-1">{item.name}</p>
              <p className="mt-2 font-mono text-xl font-extrabold text-white">
                {formatVnd(item.revenue)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
