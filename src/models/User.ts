import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const userSchema = new Schema(
  {
    // `name` and `phone` remain for existing booking customer records.
    name: { type: String, trim: true, maxlength: 120 },
    fullName: { type: String, trim: true, maxlength: 120 },
    email: { type: String, trim: true, lowercase: true, maxlength: 254 },
    phone: { type: String, trim: true, maxlength: 32, sparse: true, unique: true },
    mobileNumber: { type: String, trim: true, maxlength: 32 },
    password: { type: String, select: false },
    emailVerified: { type: Boolean, default: false, required: true },
    mobileVerified: { type: Boolean, default: false, required: true },
    role: { type: String, enum: ["user", "admin"], default: "user", required: true },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_document, returned) => {
        const safeUser = returned as Record<string, unknown>;
        delete safeUser.password;
        delete safeUser.__v;
        return safeUser;
      },
    },
  },
);

userSchema.index({ email: 1 }, { unique: true, sparse: true });

export type UserDocument = InferSchemaType<typeof userSchema>;
export const User: Model<UserDocument> =
  (mongoose.models.User as Model<UserDocument> | undefined) ??
  mongoose.model<UserDocument>("User", userSchema);
