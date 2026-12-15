import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectToDatabase } from "@/lib/db";
import { authErrorResponse } from "@/lib/auth";
import { sendVerificationOtp } from "@/lib/email-verification";
import { User } from "@/models/User";

const signupSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  mobileNumber: z.string().trim().max(32).optional().or(z.literal("")),
  password: z.string().min(8).max(72),
});

export async function POST(request: Request) {
  try {
    const input = signupSchema.parse(await request.json());
    await connectToDatabase();
    if (await User.exists({ email: input.email })) {
      return Response.json({ error: "An account with this email already exists" }, { status: 409 });
    }

    const password = await bcrypt.hash(input.password, 12);
    const user = await User.create({
      fullName: input.fullName,
      name: input.fullName,
      email: input.email,
      ...(input.mobileNumber ? { mobileNumber: input.mobileNumber } : {}),
      password,
      role: "user",
      emailVerified: false,
      mobileVerified: false,
    });
    try {
      await sendVerificationOtp(user.id, input.email);
    } catch (error) {
      if (error instanceof Error && "statusCode" in error) {
        const statusCode = Number(error.statusCode);
        return Response.json(
          { error: error.message, code: "VERIFICATION_EMAIL_UNAVAILABLE", email: input.email },
          { status: statusCode || 503 },
        );
      }
      throw error;
    }

    return Response.json(
      { message: "Verification code sent. Check your email to activate your account.", email: input.email },
      { status: 202 },
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return Response.json({ error: "Please check your details", details: error.issues }, { status: 400 });
    }
    if (isDuplicateEmail(error)) return Response.json({ error: "An account with this email already exists" }, { status: 409 });
    return authErrorResponse(error);
  }
}

function isDuplicateEmail(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}
