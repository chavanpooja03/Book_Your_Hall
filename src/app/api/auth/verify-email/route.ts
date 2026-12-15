import { z } from "zod";
import { authErrorResponse, createSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { verifyOtp } from "@/lib/email-verification";
import { ApiError } from "@/lib/api-response";
import { User } from "@/models/User";

const verifySchema = z.object({
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  otp: z.string().regex(/^\d{6}$/, "Enter the 6-digit code"),
});

export async function POST(request: Request) {
  try {
    const input = verifySchema.parse(await request.json());
    await connectToDatabase();
    const user = await User.findOne({ email: input.email });
    if (!user) throw new ApiError("Verification code is invalid or expired", 400);
    if (user.emailVerified) throw new ApiError("This email is already verified. Please sign in.", 409);

    await verifyOtp(user.id, input.otp);
    const verifiedUser = await User.findOneAndUpdate(
      { _id: user._id, emailVerified: false },
      { $set: { emailVerified: true } },
      { new: true, runValidators: true },
    );
    if (!verifiedUser) throw new ApiError("Unable to activate this account. Please request a new code.", 409);

    await createSession(verifiedUser.id);
    return Response.json({
      message: "Email verified. Your account is active.",
      user: {
        id: verifiedUser.id,
        fullName: verifiedUser.fullName ?? verifiedUser.name ?? "",
        email: verifiedUser.email,
        mobileNumber: verifiedUser.mobileNumber ?? null,
        role: verifiedUser.role,
        emailVerified: verifiedUser.emailVerified,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return Response.json({ error: "Enter a valid email and 6-digit code", details: error.issues }, { status: 400 });
    }
    return authErrorResponse(error);
  }
}
