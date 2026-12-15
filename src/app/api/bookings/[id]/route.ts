import { Types } from "mongoose";
import { connectToDatabase } from "@/lib/db";
import { ApiError, errorResponse } from "@/lib/api-response";
import { Booking } from "@/models/Booking";
import { requireUser } from "@/lib/auth";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!Types.ObjectId.isValid(id)) throw new ApiError("Booking not found", 404);
    await connectToDatabase();
    const user = await requireUser(_request);
    const booking = await Booking.findOne(user.role === "admin" ? { _id: id } : { _id: id, userId: user._id })
      .populate("customerId", "name email phone role")
      .populate("hallId", "hallName capacity");
    if (!booking) throw new ApiError("Booking not found", 404);
    return Response.json({ booking });
  } catch (error) {
    return errorResponse(error);
  }
}
