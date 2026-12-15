import { z } from "zod";
import { authErrorResponse } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { sendVerificationOtp } from "@/lib/email-verification";
import { User } from "@/models/User";

const resendSchema = z.object({
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
});

export async function POST(request: Request) {
  try {
    const input = resendSchema.parse(await request.json());
    await connectToDatabase();
    const user = await User.findOne({ email: input.email }).select("_id email emailVerified");
    if (user && !user.emailVerified) await sendVerificationOtp(user.id, input.email);

    return Response.json({ message: "If the account needs verification, a code has been sent." });
  } catch (error) {
    if (error instanceof z.ZodError) return Response.json({ error: "Enter a valid email address" }, { status: 400 });
    return authErrorResponse(error);
  }
}
