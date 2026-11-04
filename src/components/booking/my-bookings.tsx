"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

type BookingStatus = "Awaiting Acceptance" | "Pending Approval" | "Confirmed" | "Completed";
type Booking = {
  id: string;
  title: string;
  hall: string;
  date: string;
  session: string;
  guests: number;
  status: BookingStatus;
  amountLabel: string;
  amount: string;
  icon: "heart" | "celebration" | "confirmed" | "completed";
};

const bookings: Booking[] = [
  { id: "RK-2025-1108", title: "Traditional Vedic Wedding", hall: "Grand Shubh Vivah Hall", date: "20 Nov 2025", session: "Full Day", guests: 850, status: "Awaiting Acceptance", amountLabel: "Quoted Price", amount: "₹2,10,000", icon: "heart" },
  { id: "RK-2025-1215", title: "Reception Dinner", hall: "Crystal Dining Banquet", date: "15 Dec 2025", session: "Evening", guests: 500, status: "Pending Approval", amountLabel: "Estimated", amount: "Under Review", icon: "celebration" },
  { id: "RK-2025-0812", title: "Engagement Ceremony (Sakharpuda)", hall: "Saraswati Mini Banquet", date: "28 Jan 2026", session: "Morning", guests: 250, status: "Confirmed", amountLabel: "Token Paid", amount: "₹30,000", icon: "confirmed" },
  { id: "RK-2024-0419", title: "Satyanarayan Pooja & Vastu Shanti", hall: "Anuradha Courtyard Lawn", date: "19 Apr 2024", session: "Full Day", guests: 350, status: "Completed", amountLabel: "Settled", amount: "₹1,45,000", icon: "completed" },
];

const filters = ["All", "Awaiting Acceptance", "Pending Approval", "Confirmed", "Completed"] as const;
type BookingFilter = (typeof filters)[number];

function StatusIcon({ type }: { type: Booking["icon"] }) {
  const common = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true as const };
  if (type === "heart") return <svg {...common}><path d="M20.8 8.7c0 5.2-8.8 10.1-8.8 10.1S3.2 13.9 3.2 8.7A4.2 4.2 0 0 1 12 6.8a4.2 4.2 0 0 1 8.8 1.9Z" /></svg>;
  if (type === "celebration") return <svg {...common}><path d="m4 20 7-7M5 19l-1-5 5 1 8-8-3-3-8 8 1 5ZM17 3v3M21 7h-3M14 2l1 2M22 12l-2-1" /></svg>;
  if (type === "confirmed") return <svg {...common}><path d="M12 3.5 14 5l2.5-.2.8 2.4 2 1.5-.8 2.4.8 2.4-2 1.5-.8 2.4L14 17.2 12 19l-2-1.8-2.5.2-.8-2.4-2-1.5.8-2.4-.8-2.4 2-1.5.8-2.4L10 5l2-1.5Z" /><path d="m9 11.5 2 2 4-4" /></svg>;
  return <svg {...common}><path d="M4.5 9a7.5 7.5 0 1 1-.1 5M4 4v5h5" /><path d="M12 7v5l3 2" /></svg>;
}

function statusClass(status: BookingStatus) {
  return status.toLowerCase().replace(/\s+/g, "-");
}

export function MyBookings() {
  const [activeFilter, setActiveFilter] = useState<BookingFilter>("All");
  const [search, setSearch] = useState("");
  const [expandedBooking, setExpandedBooking] = useState<string | null>(null);

  const visibleBookings = useMemo(() => {
    const query = search.trim().toLowerCase();
    return bookings.filter((booking) => {
      const matchesFilter = activeFilter === "All" || booking.status === activeFilter;
      const matchesSearch = !query || [booking.id, booking.title, booking.hall, booking.date, booking.status].some((value) => value.toLowerCase().includes(query));
      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, search]);

  return (
    <div className="my-bookings-app">
      <header className="my-bookings-header">
        <Link className="my-bookings-brand" href="/" aria-label="RadhaKrishnan Mangal Karyalay home">
          <span className="my-bookings-brand-mark" aria-hidden="true">ॐ</span>
          <span><strong>RadhaKrishnan</strong><small>Mangal Karyalay</small></span>
        </Link>
        <nav className="my-bookings-nav" aria-label="Main navigation">
          <Link href="/availability">Check Availability</Link>
          <Link className="is-current" href="/my-bookings" aria-current="page">My Bookings</Link>
          <Link href="/#venue">Halls &amp; Amenities</Link>
          <a href="#bookings-contact">Contact</a>
        </nav>
        <div className="my-bookings-profile"><span>SD</span><strong>Sunita D.</strong></div>
      </header>

      <main className="my-bookings-main">
        <div className="my-bookings-title-row">
          <div><h1>My Bookings</h1><p>View and manage your ceremonial reservations and inquiries.</p></div>
          <Link className="new-inquiry-link" href="/availability"><span aria-hidden="true">＋</span> New Booking Inquiry</Link>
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

        <section className="my-booking-list" aria-label="Your bookings" aria-live="polite">
          {visibleBookings.length === 0 ? (
            <p className="no-bookings-message">No bookings match your search. Try a different term or status.</p>
          ) : visibleBookings.map((booking) => {
            const isExpanded = expandedBooking === booking.id;
            const actionLabel = booking.status === "Awaiting Acceptance" ? "Review Offer" : "View Details";
            return (
              <article className={`my-booking-row ${booking.status === "Completed" ? "is-completed" : ""}`} key={booking.id}>
                <div className={`my-booking-icon icon-${booking.icon}`}><StatusIcon type={booking.icon} /></div>
                <div className="my-booking-info">
                  <div className="my-booking-meta"><span>#{booking.id}</span><span className={`booking-status status-${statusClass(booking.status)}`}>{booking.status}</span></div>
                  <h2>{booking.title}</h2>
                  <div className="my-booking-facts">
                    <span><i aria-hidden="true">⌖</i>{booking.hall}</span>
                    <span><i aria-hidden="true">▣</i>{booking.date} ({booking.session})</span>
                    <span><i aria-hidden="true">♧</i>{booking.guests} Guests</span>
                  </div>
                  {isExpanded && <div className="my-booking-details"><strong>Booking inquiry details</strong><span>Reference {booking.id} · {booking.status}</span><p>{booking.status === "Awaiting Acceptance" ? "Your offer is ready for review. The venue team will confirm the next steps." : `This ${booking.status.toLowerCase()} booking is for ${booking.guests} guests at ${booking.hall}.`}</p></div>}
                </div>
                <div className="my-booking-amount"><span>{booking.amountLabel}</span><strong>{booking.amount}</strong></div>
                <button className={`my-booking-action ${booking.status === "Awaiting Acceptance" ? "is-primary" : ""}`} type="button" aria-expanded={isExpanded} onClick={() => setExpandedBooking(isExpanded ? null : booking.id)}>{isExpanded ? "Hide Details" : actionLabel}</button>
              </article>
            );
          })}
        </section>
        <p className="booking-demo-note">Example bookings shown for preview.</p>
      </main>

      <footer className="my-bookings-footer" id="bookings-contact">
        <span>© 2025 RadhaKrishnan Mangal Karyalay. All rights reserved.</span>
        <nav aria-label="Footer navigation"><a href="#terms">Terms</a><a href="#privacy">Privacy</a><a href="#bookings-contact">Contact Support</a></nav>
      </footer>
    </div>
  );
}
