import { Types } from "mongoose";
import { connectToDatabase } from "@/lib/db";
import { ApiError, errorResponse } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { Booking } from "@/models/Booking";
import { Payment } from "@/models/Payment";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!Types.ObjectId.isValid(id)) throw new ApiError("Booking not found", 404);
    await connectToDatabase();
    await requireAdmin(request);

    const booking = await Booking.findById(id)
      .select("bookingNumber pricing.totalAmount totalPaid balanceAmount paymentStatus")
      .lean();
    if (!booking) throw new ApiError("Booking not found", 404);

    const payments = await Payment.find({ bookingId: booking._id })
      .populate("recordedBy", "fullName name email")
      .sort({ paymentDate: -1, createdAt: -1 })
      .lean();
    const totalAmount = booking.pricing.totalAmount;
    const totalPaid = booking.totalPaid ?? payments.reduce((total, payment) => total + payment.amount, 0);
    const balanceAmount = booking.balanceAmount ?? Math.max(totalAmount - totalPaid, 0);
    const paymentStatus = booking.paymentStatus ?? (totalPaid >= totalAmount ? "PAID" : totalPaid > 0 ? "PARTIALLY_PAID" : "UNPAID");

    return Response.json({
      booking: { bookingNumber: booking.bookingNumber, totalAmount, totalPaid, balanceAmount, paymentStatus },
      payments,
      summary: { paymentCount: payments.length, totalPaid, balanceAmount, paymentStatus },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
