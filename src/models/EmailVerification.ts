import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const emailVerificationSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    otpHash: { type: String, required: true, select: false },
    expiresAt: { type: Date, required: true },
    attempts: { type: Number, required: true, default: 0 },
    lastSentAt: { type: Date, required: true },
    windowStartedAt: { type: Date, required: true },
    sendCount: { type: Number, required: true, default: 1 },
    purgeAt: { type: Date, required: true },
  },
  { timestamps: true },
);

emailVerificationSchema.index({ purgeAt: 1 }, { expireAfterSeconds: 0 });

export type EmailVerificationDocument = InferSchemaType<typeof emailVerificationSchema>;
export const EmailVerification: Model<EmailVerificationDocument> =
  (mongoose.models.EmailVerification as Model<EmailVerificationDocument> | undefined) ??
  mongoose.model<EmailVerificationDocument>("EmailVerification", emailVerificationSchema);
