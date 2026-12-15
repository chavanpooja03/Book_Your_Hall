import Link from "next/link";
import { connectToDatabase } from "@/lib/db";
import { Booking } from "@/models/Booking";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  await connectToDatabase();
  const [allCount, pendingCount, confirmedCount, upcoming] = await Promise.all([
    Booking.countDocuments({}),
    Booking.countDocuments({ status: "REQUESTED" }),
    Booking.countDocuments({ status: "CONFIRMED" }),
    Booking.find({ status: "REQUESTED", "bookingDetails.bookingDate": { $gte: new Date() } })
      .sort({ "bookingDetails.bookingDate": 1 }).limit(5).lean(),
  ]);

  return (
    <main className="admin-content">
      <p className="admin-eyebrow">WELCOME BACK</p>
      <h1>Admin overview</h1>
      <p className="admin-page-intro">Keep track of celebrations and new booking requests for your hall.</p>
      <section className="admin-stat-grid" aria-label="Booking summary">
        <article className="admin-stat-card"><span>Total requests</span><strong>{allCount}</strong><small>All booking enquiries</small></article>
        <article className="admin-stat-card admin-stat-pending"><span>Awaiting review</span><strong>{pendingCount}</strong><small>Need your attention</small></article>
        <article className="admin-stat-card"><span>Confirmed</span><strong>{confirmedCount}</strong><small>Upcoming celebrations</small></article>
      </section>
      <section className="admin-panel admin-upcoming">
        <div className="admin-panel-heading"><div><p className="admin-eyebrow">NEXT UP</p><h2>Upcoming booking requests</h2></div><Link href="/admin/dashboard/requests">View all requests →</Link></div>
        {upcoming.length ? <div className="admin-upcoming-list">{upcoming.map((booking) => <div className="admin-upcoming-row" key={booking._id.toString()}><span className="admin-date-chip">{booking.bookingDetails.bookingDate.toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}</span><div><strong>{booking.customerDetails.name}</strong><small>{booking.eventDetails.eventType} · {booking.bookingDetails.timeSlot} session</small></div><span className="admin-status status-requested">Awaiting review</span></div>)}</div> : <p className="admin-empty-inline">No upcoming requests are waiting for review.</p>}
      </section>
    </main>
  );
}
