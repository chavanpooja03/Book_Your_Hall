"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AccountMenu } from "@/components/auth/account-menu";

type DayStatus = "available" | "partially_booked" | "booked";
type DisplayStatus = DayStatus | "loading" | "unknown" | "past";
type SessionId = "full" | "morning" | "evening";
type DateAvailability = { dayStatus: DayStatus; sessions: Record<SessionId, DayStatus> };

const sessions: { id: SessionId; label: string; hours: string; price: string }[] = [
  { id: "full", label: "Full Day", hours: "07:00 – 23:00", price: "₹50,000" },
  { id: "morning", label: "Morning", hours: "07:00 – 15:00", price: "₹25,000" },
  { id: "evening", label: "Evening", hours: "16:00 – 23:00", price: "₹25,000" },
];

const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const weekdayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function formatDate(date: Date) {
  return `${date.getDate()} ${monthNames[date.getMonth()].slice(0, 3)} ${date.getFullYear()}`;
}

function getToday() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const part = (type: "year" | "month" | "day") => Number(parts.find((item) => item.type === type)?.value);
  return new Date(part("year"), part("month") - 1, part("day"));
}

function Icon({ name }: { name: "calendar" | "previous" | "next" | "venue" | "user" }) {
  const common = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true as const };
  if (name === "calendar") return <svg {...common}><rect x="3.5" y="5" width="17" height="16" rx="2" /><path d="M7.5 3v4M16.5 3v4M3.5 9h17" /><path d="m9 15 2 2 4-4" /></svg>;
  if (name === "previous") return <svg {...common}><path d="m14.5 5-7 7 7 7" /></svg>;
  if (name === "next") return <svg {...common}><path d="m9.5 5 7 7-7 7" /></svg>;
  if (name === "venue") return <svg {...common}><path d="M3 10 12 4l9 6v10H3z" /><path d="M8 20v-6h8v6M9 10h.01M12 10h.01M15 10h.01" /></svg>;
  return <svg {...common}><circle cx="12" cy="8" r="3.2" /><path d="M5.5 20a6.5 6.5 0 0 1 13 0" /></svg>;
}

export function AvailabilityCalendar() {
  const [month, setMonth] = useState(() => {
    const today = getToday();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(() => getToday());
  const [selectedSession, setSelectedSession] = useState<SessionId>("full");
  const [selectedHall, setSelectedHall] = useState("Grand Shubh Vivah Hall");
  const [retryCount, setRetryCount] = useState(0);
  const monthKey = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}`;
  const requestKey = `${monthKey}:${selectedHall}:${retryCount}`;
  const [availabilityResult, setAvailabilityResult] = useState<{ requestKey: string; days: Record<string, DateAvailability> } | null>(null);
  const [availabilityError, setAvailabilityError] = useState<{ requestKey: string; message: string } | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/bookings/availability/month?month=${monthKey}&hallName=${encodeURIComponent(selectedHall)}`, { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(typeof result.error === "string" ? result.error : "Could not load availability.");
        if (active) setAvailabilityResult({ requestKey, days: result.days ?? {} });
      })
      .catch((error: unknown) => {
        if (active) setAvailabilityError({ requestKey, message: error instanceof Error ? error.message : "Could not load availability." });
      });
    return () => { active = false; };
  }, [monthKey, requestKey, selectedHall]);

  const monthAvailability = availabilityResult?.requestKey === requestKey ? availabilityResult.days : null;
  const currentError = availabilityError?.requestKey === requestKey ? availabilityError.message : "";
  const isLoadingAvailability = !monthAvailability && !currentError;

  const calendarDays = useMemo(() => {
    const firstWeekday = new Date(month.getFullYear(), month.getMonth(), 1).getDay();
    const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    const daysInPreviousMonth = new Date(month.getFullYear(), month.getMonth(), 0).getDate();
    const cellCount = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;

    return Array.from({ length: cellCount }, (_, index) => {
      const dayNumber = index - firstWeekday + 1;
      if (dayNumber < 1) return { day: daysInPreviousMonth + dayNumber, offset: -1 };
      if (dayNumber > daysInMonth) return { day: dayNumber - daysInMonth, offset: 1 };
      return { day: dayNumber, offset: 0 };
    });
  }, [month]);

  const selectedDateKey = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, "0")}-${String(selectedDate.getDate()).padStart(2, "0")}`;
  const today = getToday();
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const firstDayOfMonthKey = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}-01`;
  const isCurrentOrPastMonth = firstDayOfMonthKey <= todayKey;
  const selectedAvailability = monthAvailability?.[selectedDateKey];
  const selectedSessionStatus: DisplayStatus = isLoadingAvailability ? "loading" : currentError ? "unknown" : selectedAvailability?.sessions[selectedSession] ?? "available";

  function changeMonth(amount: number) {
    const nextMonth = new Date(month.getFullYear(), month.getMonth() + amount, 1);
    if (nextMonth < new Date(today.getFullYear(), today.getMonth(), 1)) return;
    setMonth(nextMonth);
    setSelectedDate(new Date(nextMonth.getFullYear(), nextMonth.getMonth(), Math.min(selectedDate.getDate(), new Date(nextMonth.getFullYear(), nextMonth.getMonth() + 1, 0).getDate())));
  }

  return (
    <div className="availability-app">
      <header className="availability-header">
        <Link className="availability-brand" href="/" aria-label="Saptpadi Mangal Karyalay home">
          <span className="availability-brand-mark"><Icon name="venue" /></span>
          <span>Saptpadi</span>
        </Link>
        <nav className="availability-nav" aria-label="Main navigation">
          <a className="is-current" href="#availability-calendar" aria-current="page">Availability</a>
          <Link href="/my-bookings">Bookings</Link>
          <a href="#availability-footer">Contact</a>
        </nav>
        <AccountMenu variant="compact" />
      </header>

      <main className="availability-main" id="availability-calendar">
        <div className="availability-title-row">
          <h1>Check Availability</h1>
          <span className="availability-calendar-note"><Icon name="calendar" /> Live booking availability</span>
        </div>

        <div className="availability-layout">
          <section className="calendar-card" aria-label="Availability calendar">
            <div className="calendar-toolbar">
              <label className="sr-only" htmlFor="venue-select">Choose a venue</label>
              <select id="venue-select" value={selectedHall} onChange={(event) => setSelectedHall(event.target.value)}>
                <option value="Grand Shubh Vivah Hall">Grand Shubh Vivah Hall</option>
              </select>
              <div className="month-controls">
                <button type="button" className="month-arrow" aria-label="Previous month" disabled={isCurrentOrPastMonth} onClick={() => changeMonth(-1)}><Icon name="previous" /></button>
                <strong>{monthNames[month.getMonth()]} {month.getFullYear()}</strong>
                <button type="button" className="month-arrow" aria-label="Next month" onClick={() => changeMonth(1)}><Icon name="next" /></button>
              </div>
            </div>

            <div className="calendar-grid" role="grid" aria-label={`${monthNames[month.getMonth()]} ${month.getFullYear()}`}>
              {weekdayNames.map((weekday) => <div className="calendar-weekday" role="columnheader" key={weekday}>{weekday}</div>)}
              {calendarDays.map(({ day, offset }, index) => {
                const dateKey = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                const isPastDate = offset === 0 && dateKey < todayKey;
                const status: DisplayStatus | "outside" = offset !== 0 ? "outside" : isPastDate ? "past" : isLoadingAvailability ? "loading" : currentError ? "unknown" : monthAvailability?.[dateKey]?.dayStatus ?? "available";
                const isSelected = offset === 0 && day === selectedDate.getDate() && month.getMonth() === selectedDate.getMonth() && month.getFullYear() === selectedDate.getFullYear();
                return (
                  <button
                    className={`calendar-day ${offset !== 0 ? "is-outside" : `is-${status}`} ${isPastDate ? "is-past" : ""} ${isSelected ? "is-selected" : ""}`}
                    type="button"
                    role="gridcell"
                    key={`${offset}-${day}-${index}`}
                    aria-selected={isSelected}
                    aria-label={offset === 0 ? `${day} ${monthNames[month.getMonth()]}, ${status === "past" ? "past date" : status === "unknown" ? "availability unavailable" : status === "partially_booked" ? "partly booked" : status}` : `${day}, adjacent month`}
                    disabled={offset !== 0 || isPastDate}
                    onClick={() => setSelectedDate(new Date(month.getFullYear(), month.getMonth(), day))}
                  >
                    <span className="calendar-day-number">{String(day).padStart(2, "0")}</span>
                    {offset === 0 && <span className="calendar-day-status">{isPastDate ? "" : isSelected ? "Selected" : status === "unknown" ? "Unavailable" : status === "partially_booked" ? "Partly booked" : status[0].toUpperCase() + status.slice(1)}</span>}
                  </button>
                );
              })}
            </div>

            <div className="calendar-legend" aria-label="Availability key">
              <span><i className="legend-dot available-dot" />Available</span>
              <span><i className="legend-dot partial-booked-dot" />Partly booked</span>
              <span><i className="legend-dot booked-dot" />Booked</span>
            </div>
            {currentError && <p className="availability-load-error" role="alert">{currentError} <button type="button" onClick={() => setRetryCount((count) => count + 1)}>Try again</button></p>}
          </section>

          <aside className="booking-card" id="booking-panel" aria-label="Selected date and session">
            <p className="booking-eyebrow">Selected date</p>
            <h2>{formatDate(selectedDate)}</h2>
            <div className="booking-divider" />
            <p className="booking-eyebrow session-label">Select session</p>

            <div className="session-options" role="radiogroup" aria-label="Select a booking session">
              {sessions.map((session) => {
                const sessionStatus: DisplayStatus = isLoadingAvailability ? "loading" : currentError ? "unknown" : selectedAvailability?.sessions[session.id] ?? "available";
                const isUnavailable = sessionStatus !== "available";
                return (
                  <label className={`session-option ${selectedSession === session.id ? "is-checked" : ""} ${isUnavailable ? "is-unavailable" : ""}`} key={session.id}>
                    <input
                      type="radio"
                      name="booking-session"
                      value={session.id}
                      checked={selectedSession === session.id}
                      disabled={isUnavailable}
                      onChange={() => setSelectedSession(session.id)}
                    />
                    <span className="session-copy"><strong>{session.label}</strong><small>{session.hours}</small></span>
                    <span className="session-price"><small>{sessionStatus === "unknown" ? "Unavailable" : sessionStatus === "loading" ? "Loading" : sessionStatus === "available" ? "Available" : "Booked"}</small><strong>{session.price}</strong></span>
                  </label>
                );
              })}
            </div>

            {selectedSessionStatus !== "available" ? (
              <button className="request-booking-button" type="button" disabled>Request Booking <span aria-hidden="true">→</span></button>
            ) : (
              <Link
                className="request-booking-button"
                href={`/booking-request?date=${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, "0")}-${String(selectedDate.getDate()).padStart(2, "0")}&session=${selectedSession}&hall=${encodeURIComponent(selectedHall)}`}
              >
                Request Booking <span aria-hidden="true">→</span>
              </Link>
            )}
          </aside>
        </div>
      </main>

      <footer className="availability-footer" id="availability-footer">
        <span>© 2025 Saptpadi Mangal Karyalay</span>
        <nav aria-label="Footer navigation"><a href="#terms">Terms</a><a href="#privacy">Privacy</a><Link href="/">Home</Link></nav>
      </footer>
    </div>
  );
}
