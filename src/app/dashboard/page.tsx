import { redirect } from "next/navigation";
import { connectToDatabase } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { Booking } from "@/models/Booking";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  await connectToDatabase();
  let user;
  try {
    user = await requireUser();
  } catch {
    redirect("/login");
  }
  if (user.role === "admin") redirect("/admin/dashboard");
  const bookings = await Booking.find({ userId: user._id }).sort({ createdAt: -1 }).lean();
  const displayName = String(user.fullName ?? user.name ?? "");
  return <main className="page-shell"><h1>Your dashboard</h1><p>Welcome, {displayName}.</p><h2>Your booking requests</h2>{bookings.length ? <ul>{bookings.map((booking) => <li key={booking._id.toString()}>{booking.bookingNumber} — {booking.status}</li>)}</ul> : <p>You have no booking requests yet.</p>}</main>;
}
