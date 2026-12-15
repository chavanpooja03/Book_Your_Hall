import { z } from "zod";
import { ApiError } from "@/lib/api-response";
import { authErrorResponse } from "@/lib/auth";
import { sendTestEmail } from "@/lib/email-verification";

const testEmailSchema = z.object({ to: z.string().trim().email().max(254) });

export async function POST(request: Request) {
  if (process.env.NODE_ENV !== "development") return new Response(null, { status: 404 });

  try {
    const input = testEmailSchema.safeParse(await request.json());
    if (!input.success) throw new ApiError("Provide a valid recipient email in the 'to' field.", 400);

    await sendTestEmail(input.data.to);
    return Response.json({ message: "Resend accepted the test email request", to: input.data.to });
  } catch (error) {
    return authErrorResponse(error);
  }
}
