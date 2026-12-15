import { Types } from "mongoose";
import { Booking, bookingTimeSlots } from "@/models/Booking";
import { Hall } from "@/models/Hall";

export type BookingTimeSlot = (typeof bookingTimeSlots)[number];

export function getSlotSegments(timeSlot: BookingTimeSlot) {
  return timeSlot === "full" ? ["morning", "evening"] : [timeSlot];
}

export async function checkHallAvailability(hallId: string, eventDate: Date, timeSlot: BookingTimeSlot) {
  if (!Types.ObjectId.isValid(hallId)) {
    return { available: false, reason: "Hall not found", statusCode: 404 as const };
  }

  const hall = await Hall.findOne({ _id: hallId, isActive: true }).select("hallName").lean();
  if (!hall) return { available: false, reason: "Hall not found or inactive", statusCode: 404 as const };

  const conflictingSlots: BookingTimeSlot[] = timeSlot === "full" ? [...bookingTimeSlots] : ["full", timeSlot];
  const overlappingBooking = await Booking.exists({
    venueName: hall.hallName,
    "bookingDetails.bookingDate": eventDate,
    status: "CONFIRMED",
    "bookingDetails.timeSlot": { $in: conflictingSlots },
  });

  return overlappingBooking
    ? { available: false, reason: "This hall already has a booking request or confirmed booking for an overlapping session", statusCode: 409 as const }
    : { available: true as const };
}
