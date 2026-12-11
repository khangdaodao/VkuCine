import React from "react";
import { BookingClient } from "@/components/booking/BookingClient";

export default async function BookingPage({
  params,
}: {
  params: Promise<{ showtimeId: string }>;
}) {
  const { showtimeId } = await params;
  return <BookingClient showtimeId={Number(showtimeId)} />;
}
