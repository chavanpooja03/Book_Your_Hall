"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

export type BookingSession = "full" | "morning" | "evening";

const sessionDetails: Record<BookingSession, { label: string; hours: string; duration: string }> = {
  full: { label: "Full Day", hours: "07:00 – 23:00", duration: "16 hrs" },
  morning: { label: "Morning", hours: "07:00 – 15:00", duration: "8 hrs" },
  evening: { label: "Evening", hours: "16:00 – 23:00", duration: "7 hrs" },
};

function displayDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(Date.UTC(year, month - 1, day, 12)));
}

export function BookingRequestForm({ date, session, hall }: { date: string; session: BookingSession; hall: string }) {
  const [guestCount, setGuestCount] = useState("850");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <div className="booking-request-app">
      <header className="booking-request-header">
        <Link className="booking-request-brand" href="/" aria-label="RadhaKrishnan Mangal Karyalay home">
          <span className="booking-request-brand-mark" aria-hidden="true">ॐ</span>
          <span><strong>RadhaKrishnan</strong><small>Mangal Karyalay</small></span>
        </Link>
        <nav className="booking-request-nav" aria-label="Main navigation">
          <Link className="is-current" href="/availability">Check Availability</Link>
          <Link href="/my-bookings">My Bookings</Link>
          <a href="/#venue">Halls &amp; Amenities</a>
          <a href="#booking-contact">Contact</a>
        </nav>
        <div className="booking-request-profile"><span>SD</span><strong>Sunita Deshmukh</strong></div>
      </header>

      <main className="booking-request-main">
        <h1>Booking Request</h1>
        <form className="booking-request-layout" onSubmit={handleSubmit}>
          <div className="booking-request-fields">
            <section className="request-panel selected-event-panel" aria-labelledby="selected-event-title">
              <div className="request-panel-heading">
                <h2 id="selected-event-title">Selected Venue &amp; Date</h2>
                <Link href="/availability"><span aria-hidden="true">↻</span> Change</Link>
              </div>
              <div className="selected-event-details">
                <div><span>Hall</span><strong>{hall}</strong></div>
                <div><span>Date</span><strong>{displayDate(date)}</strong></div>
                <div><span>Session</span><strong>{sessionDetails[session].label} ({sessionDetails[session].hours})</strong></div>
              </div>
            </section>

            <section className="request-panel event-details-panel" aria-labelledby="event-details-title">
              <h2 id="event-details-title">Event Details</h2>
              <div className="request-field-grid">
                <label className="request-field">
                  <span>Event Type</span>
                  <select defaultValue="wedding">
                    <option value="wedding">Traditional Maharashtrian Vivah (Wedding)</option>
                    <option value="reception">Wedding Reception</option>
                    <option value="engagement">Engagement</option>
                    <option value="other">Other celebration</option>
                  </select>
                </label>
                <label className="request-field">
                  <span>Guest Count</span>
                  <input type="number" min="1" max="5000" value={guestCount} onChange={(event) => setGuestCount(event.target.value)} required />
                </label>
                <label className="request-field request-field-wide">
                  <span>Event Title (Optional)</span>
                  <input type="text" maxLength={120} placeholder="e.g. Deshmukh family wedding" />
                </label>
                <label className="request-field request-field-wide">
                  <span>Special Notes</span>
                  <textarea rows={3} maxLength={1000} placeholder="Tell us about any arrangements or requirements for your event." />
                </label>
              </div>
            </section>

            <section className="request-panel services-panel" aria-labelledby="services-title">
              <h2 id="services-title">Ceremonial Services</h2>
              <label className="service-option"><input type="checkbox" defaultChecked /><span>In-house Brahmin Satvik Catering</span><small>Custom Quote</small></label>
              <label className="service-option"><input type="checkbox" defaultChecked /><span>Mandap &amp; Floral Decor</span><small>Optional Add-on</small></label>
              <label className="service-option"><input type="checkbox" /><span>Audio, LED Screen &amp; Live Streaming</span><small>+ ₹28,000</small></label>
            </section>

            <section className="request-panel host-details-panel" aria-labelledby="host-details-title">
              <h2 id="host-details-title">Primary Host Details</h2>
              <div className="host-field-grid">
                <label className="request-field"><span>Full Name</span><input type="text" autoComplete="name" placeholder="Your full name" required /></label>
                <label className="request-field"><span>Email</span><input type="email" autoComplete="email" placeholder="you@example.com" required /></label>
                <label className="request-field"><span>Phone</span><input type="tel" autoComplete="tel" placeholder="+91 98765 43210" required /></label>
              </div>
            </section>
          </div>

          <aside className="request-panel booking-summary-panel" id="booking-summary" aria-labelledby="booking-summary-title">
            <h2 id="booking-summary-title">Booking Summary</h2>
            <dl className="booking-summary-list">
              <div><dt>Date</dt><dd>{displayDate(date)}</dd></div>
              <div><dt>Session</dt><dd>{sessionDetails[session].label} ({sessionDetails[session].duration})</dd></div>
              <div><dt>Hall</dt><dd>{hall}</dd></div>
              <div><dt>Guests</dt><dd>{guestCount || "0"} Expected</dd></div>
            </dl>
            <div className="estimated-price"><span>Estimated Hall Price</span><strong>₹1,85,000 – ₹2,25,000</strong></div>
            <label className="owner-approval"><input type="checkbox" required /><span>I understand this request is subject to owner approval.</span></label>
            <button className="submit-booking-button" type="submit">Submit Booking Request</button>
            {submitted && <p className="booking-submit-message" role="status">Demo only: this booking request has not been sent. A booking service must be connected before submission.</p>}
          </aside>
        </form>
      </main>

      <footer className="booking-request-footer" id="booking-contact">
        <span>© 2025 RadhaKrishnan Mangal Karyalay. All rights reserved.</span>
        <nav aria-label="Footer navigation"><a href="#terms">Terms</a><a href="#privacy">Privacy</a><a href="#booking-contact">Contact</a></nav>
      </footer>
    </div>
  );
}
