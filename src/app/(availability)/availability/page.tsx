import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AvailabilityCalendar } from "@/components/availability/availability-calendar";
import { ApiError } from "@/lib/api-response";
import { requireUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";

export const metadata: Metadata = {
  title: "Check Availability | Saptpadi Mangal Karyalay",
  description: "Choose a date and session for your celebration at Saptpadi Mangal Karyalay.",
};

export const dynamic = "force-dynamic";

export default async function AvailabilityPage() {
  await connectToDatabase();
  try {
    await requireUser();
  } catch (error) {
    if (error instanceof ApiError && error.statusCode === 401) {
      redirect("/login?next=%2Favailability");
    }
    throw error;
  }

  return <AvailabilityCalendar />;
}
