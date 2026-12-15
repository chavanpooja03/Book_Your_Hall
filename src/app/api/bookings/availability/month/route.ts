import { connectToDatabase } from "@/lib/db";
import { ApiError, errorResponse } from "@/lib/api-response";
import { requireUser } from "@/lib/auth";
import { Booking } from "@/models/Booking";

type Session = "full" | "morning" | "evening";
type SessionStatus = "available" | "booked";
type DayAvailability = { dayStatus: SessionStatus | "partially_booked"; sessions: Record<Session, SessionStatus> };

function strongerStatus(current: SessionStatus, next: SessionStatus): SessionStatus {
  const priority: Record<SessionStatus, number> = { available: 0, booked: 1 };
  return priority[next] > priority[current] ? next : current;
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const month = url.searchParams.get("month") ?? "";
    const hallName = url.searchParams.get("hallName")?.trim() ?? "";
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new ApiError("month must use YYYY-MM format", 400);
    if (!hallName || hallName.length > 120) throw new ApiError("A valid hallName is required", 400);

    await connectToDatabase();
    await requireUser(request);

    const [year, monthNumber] = month.split("-").map(Number);
    const startDate = new Date(Date.UTC(year, monthNumber - 1, 1));
    const endDate = new Date(Date.UTC(year, monthNumber, 1));
    const bookings = await Booking.find({
      venueName: hallName,
      "bookingDetails.bookingDate": { $gte: startDate, $lt: endDate },
      status: "CONFIRMED",
    })
      .select("bookingDetails.bookingDate bookingDetails.timeSlot status")
      .lean();

    const days: Record<string, DayAvailability> = {};
    for (const booking of bookings) {
      const date = booking.bookingDetails.bookingDate.toISOString().slice(0, 10);
      const status: SessionStatus = "booked";
      const day = days[date] ?? {
        dayStatus: "available" as const,
        sessions: { full: "available", morning: "available", evening: "available" } as Record<Session, SessionStatus>,
      };
      const slots: Session[] = booking.bookingDetails.timeSlot === "full"
        ? ["full", "morning", "evening"]
        : [booking.bookingDetails.timeSlot, "full"];
      for (const slot of slots) day.sessions[slot] = strongerStatus(day.sessions[slot], status);
      day.dayStatus = day.sessions.morning === "booked" && day.sessions.evening === "booked"
        ? "booked"
        : day.sessions.morning === "booked" || day.sessions.evening === "booked"
          ? "partially_booked"
          : "available";
      days[date] = day;
    }

    return Response.json({ month, hallName, days });
  } catch (error) {
    return errorResponse(error);
  }
}
