import React from "react";
import { CheckoutClient } from "@/components/booking/CheckoutClient";

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  const { bookingId } = await params;
  return <CheckoutClient bookingId={Number(bookingId)} />;
}
