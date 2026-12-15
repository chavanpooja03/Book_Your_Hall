import "server-only";
import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { ApiError } from "@/lib/api-response";
import { EmailVerification } from "@/models/EmailVerification";

const otpLifetimeMs = 5 * 60 * 1000;
const otpCooldownMs = 60 * 1000;
const sendWindowMs = 60 * 60 * 1000;
const maxSendsPerWindow = 5;
const maxVerificationAttempts = 5;
const recordRetentionMs = 24 * 60 * 60 * 1000;

function hashOtp(userId: string, code: string) {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("AUTH_SECRET must contain at least 32 characters.");
  return createHmac("sha256", secret).update(`${userId}:${code}`).digest("hex");
}

function isDuplicateKey(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}

async function sendResendEmail(email: string, subject: string, text: string, html: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) throw new ApiError("Email delivery is not configured. Set RESEND_API_KEY and EMAIL_FROM.", 503);

  let response: Response;
  try {
    response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [email],
        subject,
        text,
        html,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new ApiError("Could not reach the email service. Please try again later.", 503);
  }

  if (!response.ok) {
    console.error("Email provider rejected email", response.status);
    throw new ApiError("Resend rejected the email. Check the API key and verified sender address.", 503);
  }
}

async function deliverOtp(email: string, code: string) {
  await sendResendEmail(
    email,
    "Your Saptpadi verification code",
    `Your Saptpadi email verification code is ${code}. It expires in 5 minutes. If you did not request it, you can ignore this email.`,
    `<p>Your Saptpadi email verification code is:</p><p style="font-size:28px;font-weight:bold;letter-spacing:8px">${code}</p><p>This code expires in 5 minutes. If you did not request it, you can ignore this email.</p>`,
  );
}

export async function sendTestEmail(email: string) {
  await sendResendEmail(
    email,
    "Saptpadi Resend test email",
    "This test confirms that the Next.js backend can send email through Resend.",
    "<p>This test confirms that the Next.js backend can send email through Resend.</p>",
  );
}

export async function sendVerificationOtp(userId: string, email: string) {
  const now = new Date();
  const code = randomInt(0, 1_000_000).toString().padStart(6, "0");
  const otpHash = hashOtp(userId, code);
  const existing = await EmailVerification.findOne({ userId });

  if (!existing) {
    try {
      await EmailVerification.create({
        userId,
        otpHash,
        expiresAt: new Date(now.getTime() + otpLifetimeMs),
        attempts: 0,
        lastSentAt: now,
        windowStartedAt: now,
        sendCount: 1,
        purgeAt: new Date(now.getTime() + recordRetentionMs),
      });
    } catch (error) {
      if (isDuplicateKey(error)) throw new ApiError("A verification code was just requested. Please wait before trying again.", 429);
      throw error;
    }
  } else {
    const lastSentAt = existing.get("lastSentAt") as Date;
    const windowStartedAt = existing.get("windowStartedAt") as Date;
    const sendCount = existing.get("sendCount") as number;
    const cooldownEndsAt = lastSentAt.getTime() + otpCooldownMs;
    if (now.getTime() < cooldownEndsAt) {
      const waitSeconds = Math.ceil((cooldownEndsAt - now.getTime()) / 1000);
      throw new ApiError(`Please wait ${waitSeconds} seconds before requesting another code.`, 429);
    }

    const windowExpired = now.getTime() - windowStartedAt.getTime() >= sendWindowMs;
    if (!windowExpired && sendCount >= maxSendsPerWindow) {
      throw new ApiError("Too many verification codes requested. Try again in an hour.", 429);
    }

    const updated = await EmailVerification.findOneAndUpdate(
      { _id: existing._id, lastSentAt, sendCount },
      {
        $set: {
          otpHash,
          expiresAt: new Date(now.getTime() + otpLifetimeMs),
          attempts: 0,
          lastSentAt: now,
          windowStartedAt: windowExpired ? now : windowStartedAt,
          sendCount: windowExpired ? 1 : sendCount + 1,
          purgeAt: new Date(now.getTime() + recordRetentionMs),
        },
      },
      { new: true },
    );
    if (!updated) throw new ApiError("A verification code was just requested. Please wait before trying again.", 429);
  }

  await deliverOtp(email, code);
}

export async function verifyOtp(userId: string, code: string) {
  const now = new Date();
  const verification = await EmailVerification.findOne({ userId });
  if (!verification) throw new ApiError("Verification code expired or not found. Request a new code.", 410);

  const expiresAt = verification.get("expiresAt") as Date;
  const attempts = verification.get("attempts") as number;
  if (expiresAt.getTime() <= now.getTime()) throw new ApiError("Verification code expired. Request a new code.", 410);
  if (attempts >= maxVerificationAttempts) throw new ApiError("Too many incorrect attempts. Request a new code.", 429);

  const attempt = await EmailVerification.findOneAndUpdate(
    { _id: verification._id, expiresAt: { $gt: now }, attempts: { $lt: maxVerificationAttempts } },
    { $inc: { attempts: 1 } },
    { new: true },
  ).select("+otpHash");
  if (!attempt) throw new ApiError("Too many attempts or the code has expired. Request a new code.", 429);

  const storedHash = attempt.get("otpHash") as string;
  const submittedHash = hashOtp(userId, code);
  const storedHashBytes = Buffer.from(storedHash, "hex");
  const submittedHashBytes = Buffer.from(submittedHash, "hex");
  const matches = storedHashBytes.length === submittedHashBytes.length && timingSafeEqual(storedHashBytes, submittedHashBytes);
  if (!matches) throw new ApiError("Incorrect verification code. Please try again.", 400);

  const consumed = await EmailVerification.deleteOne({ _id: attempt._id, otpHash: storedHash });
  if (consumed.deletedCount !== 1) throw new ApiError("This verification code has already been used. Request a new code.", 410);
}
