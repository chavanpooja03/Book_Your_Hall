import type { Metadata } from "next";
import { MyBookings } from "@/components/booking/my-bookings";

export const metadata: Metadata = {
  title: "My Bookings | RadhaKrishnan Mangal Karyalay",
  description: "View and manage your ceremonial reservations and booking inquiries.",
};

export default function MyBookingsPage() {
  return <MyBookings />;
}
