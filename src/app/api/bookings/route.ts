import { randomBytes } from "node:crypto";
import { connectToDatabase } from "@/lib/db";
import { bookingRequestSchema, parseEventDate } from "@/lib/booking-validation";
import { ApiError, errorResponse, isDuplicateKeyError } from "@/lib/api-response";
import { requireUser } from "@/lib/auth";
import { Booking, bookingTimeSlots } from "@/models/Booking";
import { User } from "@/models/User";

export async function POST(request: Request) {
  try {
    const input = bookingRequestSchema.parse(await request.json());
    await connectToDatabase();
    const signedInUser = await requireUser(request);

    const customer = await User.findByIdAndUpdate(
      signedInUser._id,
      { $set: { mobileNumber: input.customerPhone } },
      { new: true, runValidators: true },
    );
    if (!customer) throw new ApiError("Could not save customer details", 500);

    const sessionTimes = {
      full: { startTime: "07:00", endTime: "23:00" },
      morning: { startTime: "07:00", endTime: "15:00" },
      evening: { startTime: "16:00", endTime: "23:00" },
    } as const;
    const { startTime, endTime } = sessionTimes[input.timeSlot];
    const startMinutes = Number(startTime.slice(0, 2)) * 60 + Number(startTime.slice(3));
    const endMinutes = Number(endTime.slice(0, 2)) * 60 + Number(endTime.slice(3));
    const totalHours = (endMinutes - startMinutes) / 60;
    const totalAmount = input.timeSlot === "full" ? 50000 : 25000;
    const advanceAmount = totalAmount * 0.5;
    const bookingDate = parseEventDate(input.eventDate);
    const bookingNumber = `RK-${input.eventDate.replaceAll("-", "")}-${randomBytes(4).toString("hex").toUpperCase()}`;

    const conflictingSlots: (typeof bookingTimeSlots)[number][] = input.timeSlot === "full" ? [...bookingTimeSlots] : ["full", input.timeSlot];
    const conflictingBooking = await Booking.exists({
      venueName: input.hallName,
      "bookingDetails.bookingDate": bookingDate,
      "bookingDetails.timeSlot": { $in: conflictingSlots },
      status: "CONFIRMED",
    });
    if (conflictingBooking) {
      throw new ApiError("This hall and session already has a confirmed booking", 409);
    }

    let booking;
    try {
      booking = await Booking.create({
        bookingNumber,
        venueName: input.hallName,
        userId: customer._id,
        customerDetails: {
          name: input.customerName,
          email: input.customerEmail,
          mobileNumber: input.customerPhone,
        },
        eventDetails: {
          eventType: input.eventType,
          eventTitle: input.eventTitle,
          requestedServices: input.requestedServices,
          guestCount: input.guestCount,
          additionalNotes: input.customerNotes,
        },
        bookingDetails: { bookingDate, timeSlot: input.timeSlot, startTime, endTime, totalHours },
        pricing: { totalAmount, advancePercentage: 50, advanceAmount, remainingAmount: totalAmount - advanceAmount },
        totalPaid: 0,
        balanceAmount: totalAmount,
        paymentStatus: "UNPAID",
        status: "REQUESTED",
        bookingStatusHistory: [{ status: "REQUESTED", changedBy: signedInUser._id, changedAt: new Date() }],
      });
    } catch (error) {
      // The unique index handles two simultaneous submissions for the same slot.
      if (isDuplicateKeyError(error)) {
        throw new ApiError("You already have a booking request for this date and time slot", 409);
      }
      throw error;
    }

    return Response.json({ booking }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function GET(request: Request) {
  try {
    await connectToDatabase();
    const user = await requireUser(request);
    const bookings = await Booking.find(user.role === "admin" ? {} : { userId: user._id })
      .sort({ createdAt: -1 })
      .lean();
    return Response.json({ bookings });
  } catch (error) {
    return errorResponse(error);
  }
}
