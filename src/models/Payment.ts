import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

export const paymentMethods = ["CASH", "UPI", "BANK_TRANSFER", "OTHER"] as const;
export const paymentTypes = ["ADVANCE", "BALANCE", "FULL"] as const;

const paymentSchema = new Schema(
  {
    bookingId: { type: Schema.Types.ObjectId, ref: "Booking", required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    recordedBy: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    paymentMethod: { type: String, enum: paymentMethods, required: true },
    amount: { type: Number, required: true, min: 0.01 },
    paymentType: { type: String, enum: paymentTypes, required: true },
    transactionReference: { type: String, trim: true, maxlength: 120 },
    paymentDate: { type: Date, required: true },
    notes: { type: String, trim: true, maxlength: 2000 },
    paymentProof: { type: String, trim: true, maxlength: 2048 },
  },
  { timestamps: true },
);

paymentSchema.index({ bookingId: 1, paymentDate: -1, createdAt: -1 });

export type PaymentDocument = InferSchemaType<typeof paymentSchema>;
export const Payment: Model<PaymentDocument> =
  (mongoose.models.Payment as Model<PaymentDocument> | undefined) ??
  mongoose.model<PaymentDocument>("Payment", paymentSchema);
