"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AccountMenu } from "@/components/auth/account-menu";
import { BookingRequestActions } from "@/components/admin/booking-request-actions";
import { PaymentRecordActions } from "@/components/admin/payment-record-actions";

type BookingStatus = "Pending Approval" | "Confirmed" | "Rejected" | "Cancelled";
type Booking = {
  id: string;
  databaseId: string;
  title: string;
  hall: string;
  date: string;
  session: string;
  guests: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  notes: string;
  services: string[];
  eventType: string;
  status: BookingStatus;
  amount: string;
};
const filters = ["All", "Pending Approval", "Confirmed", "Rejected", "Cancelled"] as const;
type BookingFilter = (typeof filters)[number];

function statusClass(status: BookingStatus) {
  return status.toLowerCase().replace(/\s+/g, "-");
}

export function MyBookings({ adminView = false }: { adminView?: boolean }) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [activeFilter, setActiveFilter] = useState<BookingFilter>("All");
  const [search, setSearch] = useState("");
  const [expandedBooking, setExpandedBooking] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/bookings", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(typeof result.error === "string" ? result.error : "Could not load your booking requests.");
        const sessions: Record<string, string> = { full: "Full Day", morning: "Morning", evening: "Evening" };
        const eventTypes: Record<string, string> = { wedding: "Traditional Maharashtrian Vivah (Wedding)", reception: "Wedding Reception", engagement: "Engagement", other: "Other celebration" };
        const statuses: Record<string, BookingStatus> = { REQUESTED: "Pending Approval", CONFIRMED: "Confirmed", REJECTED: "Rejected", CANCELLED: "Cancelled" };
        const rows: Booking[] = (result.bookings ?? []).map((item: { _id: string; bookingNumber: string; venueName?: string; customerDetails: { name: string; email: string; mobileNumber: string }; eventDetails: { eventType: string; eventTitle?: string; guestCount: number; additionalNotes?: string; requestedServices?: string[] }; bookingDetails: { bookingDate: string; timeSlot: string }; pricing: { totalAmount: number }; status: string }) => ({
          id: item.bookingNumber,
          databaseId: item._id,
          title: item.eventDetails.eventTitle || eventTypes[item.eventDetails.eventType] || item.eventDetails.eventType,
          eventType: eventTypes[item.eventDetails.eventType] || item.eventDetails.eventType,
          hall: item.venueName || "Saptpadi Mangal Karyalay",
          date: new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date(item.bookingDetails.bookingDate)),
          session: sessions[item.bookingDetails.timeSlot] ?? item.bookingDetails.timeSlot,
          guests: item.eventDetails.guestCount,
          customerName: item.customerDetails.name,
          customerEmail: item.customerDetails.email,
          customerPhone: item.customerDetails.mobileNumber,
          notes: item.eventDetails.additionalNotes || "",
          services: item.eventDetails.requestedServices || [],
          status: statuses[item.status] ?? "Pending Approval",
          amount: new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(item.pricing.totalAmount),
        }));
        setBookings(rows);
      })
      .catch((error: unknown) => setLoadError(error instanceof Error ? error.message : "Could not load your booking requests."))
      .finally(() => setLoading(false));
  }, []);

  const visibleBookings = useMemo(() => {
    const query = search.trim().toLowerCase();
    return bookings.filter((booking) => {
      const matchesFilter = activeFilter === "All" || booking.status === activeFilter;
      const matchesSearch = !query || [booking.id, booking.title, booking.hall, booking.date, booking.status, booking.customerName, booking.customerEmail, booking.customerPhone].some((value) => value.toLowerCase().includes(query));
      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, bookings, search]);

  return (
    <div className={adminView ? "admin-bookings-view" : "my-bookings-app"}>
      {!adminView && <header className="my-bookings-header">
        <Link className="my-bookings-brand" href="/" aria-label="Saptpadi Mangal Karyalay home">
          <span className="my-bookings-brand-mark" aria-hidden="true">ॐ</span>
          <span><strong>Saptpadi</strong><small>Mangal Karyalay</small></span>
        </Link>
        <nav className="my-bookings-nav" aria-label="Main navigation">
          <Link href="/availability">Check Availability</Link>
          <Link className="is-current" href="/my-bookings" aria-current="page">My Bookings</Link>
          <Link href="/#venue">Halls &amp; Amenities</Link>
          <a href="#bookings-contact">Contact</a>
        </nav>
        <AccountMenu variant="compact" />
      </header>}

      <main className={adminView ? "admin-content admin-all-bookings" : "my-bookings-main"}>
        <div className="my-bookings-title-row">
          <div><h1>{adminView ? "All Booking Requests" : "My Bookings"}</h1><p>{adminView ? "View every customer request and respond to bookings awaiting review." : "View and manage your ceremonial reservations and inquiries."}</p></div>
          {!adminView && <Link className="new-inquiry-link" href="/availability">＋ New Booking Inquiry</Link>}
        </div>

        <div className="booking-list-toolbar">
          <div className="booking-filters" role="group" aria-label="Filter bookings by status">
            {filters.map((filter) => {
              const count = filter === "All" ? bookings.length : bookings.filter((booking) => booking.status === filter).length;
              return <button className={activeFilter === filter ? "is-active" : ""} type="button" aria-pressed={activeFilter === filter} key={filter} onClick={() => setActiveFilter(filter)}>{filter} ({count})</button>;
            })}
          </div>
          <label className="booking-search"><span aria-hidden="true">⌕</span><span className="sr-only">Search bookings</span><input type="search" placeholder="Search bookings..." value={search} onChange={(event) => setSearch(event.target.value)} /></label>
        </div>

        <section className="my-booking-list" aria-label={adminView ? "All customer bookings" : "Your bookings"} aria-live="polite">
          {visibleBookings.length === 0 ? (
            <p className="no-bookings-message">{loading ? "Loading booking requests…" : loadError || (bookings.length ? "No bookings match your search. Try a different term or status." : adminView ? "No customer booking requests have been submitted yet." : "You haven’t sent any booking requests yet.")}</p>
          ) : visibleBookings.map((booking) => {
            const isExpanded = expandedBooking === booking.id;
            return (
              <article className="my-booking-row" key={booking.id}>
                <div className="my-booking-icon icon-heart" aria-hidden="true">♡</div>
                <div className="my-booking-info">
                  <div className="my-booking-meta"><span>#{booking.id}</span><span className={`booking-status status-${statusClass(booking.status)}`}>{booking.status}</span></div>
                  <h2>{booking.title}</h2>
                  <div className="my-booking-facts">
                    <span><i aria-hidden="true">⌖</i>{booking.hall}</span>
                    <span><i aria-hidden="true">▣</i>{booking.date} ({booking.session})</span>
                    <span><i aria-hidden="true">♧</i>{booking.guests} Guests</span>
                  </div>
                  {isExpanded && <div className="my-booking-details"><strong>Submitted request</strong><span>Reference {booking.id} · {booking.status}</span><span>Requested by {booking.customerName} · {booking.customerEmail} · {booking.customerPhone}</span><span>Event type: {booking.eventType}</span><span>Services: {booking.services.length ? booking.services.join(", ") : "None selected"}</span>{booking.notes && <p>Notes: {booking.notes}</p>}</div>}
                </div>
                <div className="my-booking-amount"><span>Estimated Price</span><strong>{booking.amount}</strong></div>
                <div className={adminView ? "admin-booking-row-actions" : undefined}>
                  {adminView && booking.status === "Pending Approval" && <BookingRequestActions bookingId={booking.databaseId} onUpdated={(status) => setBookings((current) => current.map((item) => item.databaseId === booking.databaseId ? { ...item, status: status === "CONFIRMED" ? "Confirmed" : "Rejected" } : item))} />}
                  {adminView && <PaymentRecordActions bookingId={booking.databaseId} bookingReference={booking.id} />}
                  <button className="my-booking-action" type="button" aria-expanded={isExpanded} onClick={() => setExpandedBooking(isExpanded ? null : booking.id)}>{isExpanded ? "Hide Details" : "View Details"}</button>
                </div>
              </article>
            );
          })}
        </section>
      </main>

      {!adminView && <footer className="my-bookings-footer" id="bookings-contact">
        <span>© 2025 Saptpadi Mangal Karyalay. All rights reserved.</span>
        <nav aria-label="Footer navigation"><a href="#terms">Terms</a><a href="#privacy">Privacy</a><a href="#bookings-contact">Contact Support</a></nav>
      </footer>}
    </div>
  );
}
