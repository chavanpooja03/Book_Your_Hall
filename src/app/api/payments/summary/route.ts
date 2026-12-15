import { Types } from "mongoose";
import { connectToDatabase } from "@/lib/db";
import { ApiError, errorResponse } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { Booking } from "@/models/Booking";
import { Payment } from "@/models/Payment";

export async function GET(request: Request) {
  try {
    await connectToDatabase();
    await requireAdmin(request);
    const url = new URL(request.url);
    const bookingId = url.searchParams.get("bookingId");

    if (bookingId) {
      if (!Types.ObjectId.isValid(bookingId)) throw new ApiError("bookingId must be a MongoDB ObjectId", 400);
      const booking = await Booking.findById(bookingId).select("bookingNumber pricing.totalAmount totalPaid balanceAmount paymentStatus").lean();
      if (!booking) throw new ApiError("Booking not found", 404);
      const [paymentCount, breakdown] = await Promise.all([
        Payment.countDocuments({ bookingId: booking._id }),
        Payment.aggregate([
          { $match: { bookingId: booking._id } },
          { $group: { _id: { method: "$paymentMethod", type: "$paymentType" }, amount: { $sum: "$amount" }, count: { $sum: 1 } } },
          { $sort: { "_id.method": 1, "_id.type": 1 } },
        ]),
      ]);
      const totalAmount = booking.pricing.totalAmount;
      const totalPaid = booking.totalPaid ?? 0;
      const balanceAmount = booking.balanceAmount ?? Math.max(totalAmount - totalPaid, 0);
      const paymentStatus = booking.paymentStatus ?? (totalPaid >= totalAmount ? "PAID" : totalPaid > 0 ? "PARTIALLY_PAID" : "UNPAID");
      return Response.json({
        summary: { bookingNumber: booking.bookingNumber, totalAmount, totalPaid, balanceAmount, paymentStatus, paymentCount },
        breakdown,
      });
    }

    const [bookings, paymentBreakdown] = await Promise.all([
      Booking.find({}).select("pricing.totalAmount totalPaid balanceAmount paymentStatus").lean(),
      Payment.aggregate([
        { $group: { _id: { method: "$paymentMethod", type: "$paymentType" }, amount: { $sum: "$amount" }, count: { $sum: 1 } } },
        { $sort: { "_id.method": 1, "_id.type": 1 } },
      ]),
    ]);
    const statusCounts = { UNPAID: 0, PARTIALLY_PAID: 0, PAID: 0 };
    let totalAmount = 0;
    let totalPaid = 0;
    let balanceAmount = 0;
    for (const booking of bookings) {
      const amount = booking.pricing.totalAmount;
      const paid = booking.totalPaid ?? 0;
      const balance = booking.balanceAmount ?? Math.max(amount - paid, 0);
      const status = booking.paymentStatus ?? (paid >= amount ? "PAID" : paid > 0 ? "PARTIALLY_PAID" : "UNPAID");
      totalAmount += amount;
      totalPaid += paid;
      balanceAmount += balance;
      statusCounts[status] += 1;
    }
    return Response.json({
      summary: { bookingCount: bookings.length, totalAmount, totalPaid, balanceAmount, statusCounts },
      breakdown: paymentBreakdown,
    });
  } catch (error) {
    return errorResponse(error);
  }
}
