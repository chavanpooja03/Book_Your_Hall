import type { Metadata } from "next";
import { AvailabilityCalendar } from "@/components/availability/availability-calendar";

export const metadata: Metadata = {
  title: "Check Availability | RadhaKrishnan Mangal Karyalay",
  description: "Choose a date and session for your celebration at RadhaKrishnan Mangal Karyalay.",
};

export default function AvailabilityPage() {
  return <AvailabilityCalendar />;
}
