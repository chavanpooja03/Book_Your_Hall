import mongoose, { Types } from "mongoose";
import { connectToDatabase } from "@/lib/db";
import { ApiError, errorResponse } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { paymentRecordSchema } from "@/lib/payment-validation";
import { Booking, paymentStatuses } from "@/models/Booking";
import { Payment } from "@/models/Payment";

export async function POST(request: Request) {
  try {
    const input = paymentRecordSchema.parse(await request.json());
    await connectToDatabase();
    const admin = await requireAdmin(request);
    const bookingObjectId = new Types.ObjectId(input.bookingId);
    const session = await mongoose.startSession();
    let paymentId: Types.ObjectId | undefined;
    let paymentSummary: { totalPaid: number; balanceAmount: number; paymentStatus: (typeof paymentStatuses)[number] } | undefined;

    try {
      await session.withTransaction(async () => {
        const booking = await Booking.findById(bookingObjectId).session(session);
        if (!booking) throw new ApiError("Booking not found", 404);

        const totalAmount = booking.pricing.totalAmount;
        const totalPaid = booking.totalPaid ?? 0;
        const outstanding = Math.max(totalAmount - totalPaid, 0);
        if (input.amount > outstanding) {
          throw new ApiError(`Payment amount exceeds the outstanding balance of ${outstanding}`, 400);
        }

        const nextTotalPaid = totalPaid + input.amount;
        const balanceAmount = Math.max(totalAmount - nextTotalPaid, 0);
        const paymentStatus = balanceAmount === 0 ? "PAID" : nextTotalPaid > 0 ? "PARTIALLY_PAID" : "UNPAID";
        const payment = new Payment({
          bookingId: booking._id,
          userId: booking.userId,
          recordedBy: admin._id,
          paymentMethod: input.paymentMethod,
          amount: input.amount,
          paymentType: input.paymentType,
          transactionReference: input.transactionReference,
          paymentDate: new Date(input.paymentDate),
          notes: input.notes,
          paymentProof: input.paymentProof,
        });
        await payment.save({ session });

        booking.totalPaid = nextTotalPaid;
        booking.balanceAmount = balanceAmount;
        booking.paymentStatus = paymentStatus;
        booking.paymentAuditHistory.push({
          paymentId: payment._id,
          amount: input.amount,
          paymentMethod: input.paymentMethod,
          paymentType: input.paymentType,
          transactionReference: input.transactionReference,
          paymentDate: new Date(input.paymentDate),
          paymentProof: input.paymentProof,
          notes: input.notes,
          recordedBy: admin._id,
          recordedAt: new Date(),
        });
        await booking.save({ session });

        paymentId = payment._id;
        paymentSummary = { totalPaid: nextTotalPaid, balanceAmount, paymentStatus };
      });
    } finally {
      await session.endSession();
    }

    const payment = paymentId ? await Payment.findById(paymentId).lean() : null;
    if (!payment || !paymentSummary) throw new ApiError("Could not record payment", 500);
    return Response.json({ payment, summary: paymentSummary }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function GET(request: Request) {
  try {
    await connectToDatabase();
    await requireAdmin(request);
    const url = new URL(request.url);
    const bookingId = url.searchParams.get("bookingId");
    if (bookingId && !Types.ObjectId.isValid(bookingId)) throw new ApiError("bookingId must be a MongoDB ObjectId", 400);
    const payments = await Payment.find(bookingId ? { bookingId } : {})
      .populate("bookingId", "bookingNumber")
      .populate("userId", "fullName name email")
      .populate("recordedBy", "fullName name email")
      .sort({ paymentDate: -1, createdAt: -1 })
      .lean();
    return Response.json({ payments });
  } catch (error) {
    return errorResponse(error);
  }
}
