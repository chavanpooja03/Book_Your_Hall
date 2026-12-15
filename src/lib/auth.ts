import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { ApiError } from "@/lib/api-response";
import { User } from "@/models/User";

export const authCookieName = "saptpadi_session";
const sessionDurationSeconds = 60 * 60 * 24 * 7;

function signingKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("AUTH_SECRET must contain at least 32 characters.");
  return new TextEncoder().encode(secret);
}

export async function createSession(userId: string) {
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${sessionDurationSeconds}s`)
    .sign(signingKey());

  const cookieStore = await cookies();
  cookieStore.set(authCookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: sessionDurationSeconds,
  });
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.set(authCookieName, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function requireUser(request?: Request) {
  const cookieStore = request ? null : await cookies();
  const cookieToken = request
    ? request.headers.get("cookie")?.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${authCookieName}=`))?.slice(authCookieName.length + 1)
    : cookieStore?.get(authCookieName)?.value;
  const bearerToken = request?.headers.get("authorization")?.match(/^Bearer\s+(.+)$/i)?.[1];
  const token = bearerToken ?? cookieToken;
  if (!token) throw new ApiError("Authentication required", 401);

  try {
    const { payload } = await jwtVerify(token, signingKey());
    if (!payload.sub) throw new Error("Missing subject");
    const user = await User.findOne({ _id: payload.sub, emailVerified: true })
      .select("fullName name email mobileNumber phone role emailVerified mobileVerified")
      .lean();
    if (!user) throw new Error("User not found");
    return user;
  } catch {
    throw new ApiError("Invalid or expired session", 401);
  }
}

export async function requireAdmin(request?: Request) {
  const user = await requireUser(request);
  if (user.role !== "admin") throw new ApiError("Administrator access required", 403);
  return user;
}

export function authErrorResponse(error: unknown) {
  if (error instanceof ApiError) return Response.json({ error: error.message }, { status: error.statusCode });
  if (error instanceof SyntaxError) return Response.json({ error: "Request body must contain valid JSON" }, { status: 400 });
  if (error instanceof Error && error.name === "ValidationError") {
    return Response.json({ error: "Please check your account details" }, { status: 400 });
  }
  if (error instanceof Error && error.message === "MONGODB_URI is not configured.") {
    return Response.json({ error: "Database is not configured. Set MONGODB_URI in .env.local." }, { status: 503 });
  }
  if (error instanceof Error && error.name === "MongooseServerSelectionError") {
    console.error("MongoDB Atlas connection failed", error.message);
    return Response.json(
      { error: "Cannot reach MongoDB Atlas. Check the cluster IP access list, cluster status, and connection string." },
      { status: 503 },
    );
  }
  if (error instanceof Error && error.message.startsWith("AUTH_SECRET")) {
    return Response.json({ error: "Authentication is not configured" }, { status: 503 });
  }
  console.error("Authentication API error", error);
  return Response.json({ error: "Internal server error" }, { status: 500 });
}
