import { NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { checkHallAvailability } from "@/lib/bookings/availability";
import { availabilityQuerySchema, parseEventDate } from "@/lib/booking-validation";
import { errorResponse } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  try {
    const query = availabilityQuerySchema.parse(Object.fromEntries(request.nextUrl.searchParams));
    await connectToDatabase();
    const result = await checkHallAvailability(query.hallId, parseEventDate(query.eventDate), query.timeSlot);
    if (!result.available) {
      return Response.json({ available: false, error: result.reason }, { status: result.statusCode });
    }
    return Response.json({ available: true });
  } catch (error) {
    return errorResponse(error);
  }
}
