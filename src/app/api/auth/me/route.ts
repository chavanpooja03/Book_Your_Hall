import { connectToDatabase } from "@/lib/db";
import { authErrorResponse, requireUser } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    await connectToDatabase();
    const user = await requireUser(request);
    return Response.json({ user });
  } catch (error) {
    return authErrorResponse(error);
  }
}
