import { Types } from "mongoose";
import { connectToDatabase } from "@/lib/db";
import { bookingStatusSchema } from "@/lib/booking-validation";
import { ApiError, errorResponse } from "@/lib/api-response";
import { Booking, bookingTimeSlots } from "@/models/Booking";
import { requireAdmin } from "@/lib/auth";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!Types.ObjectId.isValid(id)) throw new ApiError("Booking not found", 404);
    const { status } = bookingStatusSchema.parse(await request.json());
    if (status !== "CONFIRMED" && status !== "REJECTED") throw new ApiError("Choose accept or reject for a booking request", 400);
    await connectToDatabase();
    const admin = await requireAdmin(request);
    const booking = await Booking.findById(id);
    if (!booking) throw new ApiError("Booking not found", 404);
    if (booking.status !== "REQUESTED") throw new ApiError("Only requests awaiting review can be updated", 409);

    if (status === "CONFIRMED") {
      const overlaps = await Booking.exists({
        _id: { $ne: booking._id },
        venueName: booking.venueName,
        "bookingDetails.bookingDate": booking.bookingDetails.bookingDate,
        status: "CONFIRMED",
        "bookingDetails.timeSlot": { $in: booking.bookingDetails.timeSlot === "full" ? [...bookingTimeSlots] : booking.bookingDetails.timeSlot === "morning" ? ["morning", "full"] : ["evening", "full"] },
      });
      if (overlaps) throw new ApiError("This hall already has a confirmed booking for an overlapping session", 409);
    }

    booking.status = status;
    booking.adminDetails = status === "CONFIRMED"
      ? { ...booking.adminDetails, approvedBy: admin._id, approvedAt: new Date() }
      : { ...booking.adminDetails, rejectedBy: admin._id, rejectedAt: new Date() };
    booking.bookingStatusHistory.push({ status, changedBy: admin._id, changedAt: new Date() });
    await booking.save();
    return Response.json({ booking });
  } catch (error) {
    return errorResponse(error);
  }
}
