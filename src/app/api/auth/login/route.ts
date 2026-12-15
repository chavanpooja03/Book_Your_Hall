import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectToDatabase } from "@/lib/db";
import { authErrorResponse, createSession } from "@/lib/auth";
import { User } from "@/models/User";

const loginSchema = z.object({
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(1).max(72),
});

export async function POST(request: Request) {
  try {
    const input = loginSchema.parse(await request.json());
    await connectToDatabase();
    const user = await User.findOne({ email: input.email }).select("+password");
    const passwordHash = user?.get("password") as string | undefined;
    if (!user || !passwordHash || !(await bcrypt.compare(input.password, passwordHash))) {
      return Response.json({ error: "Email or password is incorrect" }, { status: 401 });
    }
    if (!user.emailVerified) {
      return Response.json({ error: "Verify your email before signing in", code: "EMAIL_NOT_VERIFIED", email: user.email }, { status: 403 });
    }

    await createSession(user.id);
    return Response.json({
      message: "Signed in successfully",
      user: { id: user.id, fullName: user.fullName ?? user.name ?? "", email: user.email, mobileNumber: user.mobileNumber ?? null, role: user.role, mobileVerified: user.mobileVerified },
    });
  } catch (error) {
    if (error instanceof z.ZodError) return Response.json({ error: "Enter a valid email and password" }, { status: 400 });
    return authErrorResponse(error);
  }
}
