import { z } from "zod";
import { bookingStatuses, bookingTimeSlots } from "@/models/Booking";

const dateOnlySchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "eventDate must use YYYY-MM-DD format").refine((value) => {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}, "eventDate must be a valid calendar date");

export function getTodayInIndia() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const part = (type: "year" | "month" | "day") => parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

export const availabilityQuerySchema = z.object({
  hallId: z.string().regex(/^[a-f\d]{24}$/i, "hallId must be a MongoDB ObjectId"),
  eventDate: dateOnlySchema,
  timeSlot: z.enum(bookingTimeSlots),
});

export const bookingRequestSchema = z.object({
  eventDate: dateOnlySchema.refine((value) => value >= getTodayInIndia(), "Bookings cannot be requested for past dates"),
  timeSlot: z.enum(bookingTimeSlots),
  hallName: z.string().trim().min(1).max(120),
  customerName: z.string().trim().min(1).max(120),
  customerPhone: z.string().trim().min(5).max(32),
  customerEmail: z.string().trim().email().max(254),
  eventType: z.string().trim().min(1).max(120),
  eventTitle: z.string().trim().max(120).optional(),
  requestedServices: z.array(z.string().trim().min(1).max(120)).max(20).default([]),
  guestCount: z.coerce.number().int().min(1).max(100000),
  customerNotes: z.string().trim().max(2000).optional(),
});

export const bookingStatusSchema = z.object({ status: z.enum(bookingStatuses) });

export function parseEventDate(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}
