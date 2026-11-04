import type { Metadata } from "next";
import { BookingRequestForm, type BookingSession } from "@/components/booking/booking-request-form";

export const metadata: Metadata = {
  title: "Booking Request | RadhaKrishnan Mangal Karyalay",
  description: "Share your event details to request a booking at RadhaKrishnan Mangal Karyalay.",
};

const allowedSessions: BookingSession[] = ["full", "morning", "evening"];

function validDate(value: string | string[] | undefined) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return "2025-11-20";
  const date = new Date(`${value}T12:00:00`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value ? value : "2025-11-20";
}

export default async function BookingRequestPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string | string[]; session?: string | string[]; hall?: string | string[] }>;
}) {
  const query = await searchParams;
  const requestedSession = typeof query.session === "string" ? query.session : "full";
  const session = allowedSessions.includes(requestedSession as BookingSession)
    ? requestedSession as BookingSession
    : "full";
  const hall = "Grand Shubh Vivah Hall";

  return <BookingRequestForm date={validDate(query.date)} session={session} hall={hall} />;
}
