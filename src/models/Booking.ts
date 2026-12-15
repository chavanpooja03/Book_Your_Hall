import mongoose, { Schema, type InferSchemaType, type Model, type Types } from "mongoose";

export const bookingStatuses = ["REQUESTED", "CONFIRMED", "REJECTED", "CANCELLED"] as const;
export type BookingStatus = (typeof bookingStatuses)[number];
export const bookingTimeSlots = ["full", "morning", "evening"] as const;
export const paymentStatuses = ["UNPAID", "PARTIALLY_PAID", "PAID"] as const;

const customerDetailsSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    mobileNumber: { type: String, required: true, trim: true, maxlength: 32 },
  },
  { _id: false },
);

const eventDetailsSchema = new Schema(
  {
    eventType: { type: String, required: true, trim: true, maxlength: 120 },
    eventTitle: { type: String, trim: true, maxlength: 120 },
    requestedServices: { type: [String], default: [] },
    guestCount: { type: Number, required: true, min: 1, max: 100000, validate: Number.isInteger },
    additionalNotes: { type: String, trim: true, maxlength: 2000 },
  },
  { _id: false },
);

const bookingDetailsSchema = new Schema(
  {
    bookingDate: { type: Date, required: true, validate: (date: Date) => !Number.isNaN(date.getTime()) },
    timeSlot: { type: String, enum: ["full", "morning", "evening"], required: true },
    startTime: { type: String, required: true, trim: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    endTime: { type: String, required: true, trim: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    totalHours: {
      type: Number,
      required: true,
      min: 0.25,
      max: 24,
      validate: Number.isFinite,
    },
  },
  { _id: false },
);

const pricingSchema = new Schema(
  {
    // Keep historical price points valid so existing bookings remain payable as recorded.
    totalAmount: { type: Number, required: true, enum: [25000, 50000, 60000, 100000] },
    advancePercentage: { type: Number, required: true, enum: [50], default: 50 },
    advanceAmount: { type: Number, required: true, min: 0 },
    remainingAmount: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const adminDetailsSchema = new Schema(
  {
    approvedBy: { type: Schema.Types.ObjectId, ref: "User" },
    approvedAt: { type: Date },
    rejectedBy: { type: Schema.Types.ObjectId, ref: "User" },
    rejectedAt: { type: Date },
    rejectionReason: { type: String, trim: true, maxlength: 2000 },
    adminRemarks: { type: String, trim: true, maxlength: 2000 },
  },
  { _id: false },
);

const bookingStatusHistorySchema = new Schema(
  {
    status: { type: String, enum: bookingStatuses, required: true },
    changedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    changedAt: { type: Date, required: true, default: Date.now },
    remarks: { type: String, trim: true, maxlength: 2000 },
  },
  { _id: false },
);

const paymentAuditHistorySchema = new Schema({
  paymentId: { type: Schema.Types.ObjectId, ref: "Payment", required: true },
  amount: { type: Number, required: true, min: 0.01 },
  paymentMethod: { type: String, enum: ["CASH", "UPI", "BANK_TRANSFER", "OTHER"], required: true },
  paymentType: { type: String, enum: ["ADVANCE", "BALANCE", "FULL"], required: true },
  transactionReference: { type: String, trim: true, maxlength: 120 },
  paymentDate: { type: Date, required: true },
  paymentProof: { type: String, trim: true, maxlength: 2048 },
  notes: { type: String, trim: true, maxlength: 2000 },
  recordedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  recordedAt: { type: Date, required: true, default: Date.now },
});

const bookingSchema = new Schema(
  {
    bookingNumber: { type: String, required: true, trim: true, unique: true, index: true, maxlength: 40 },
    venueName: { type: String, trim: true, maxlength: 120 },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    customerDetails: { type: customerDetailsSchema, required: true },
    eventDetails: { type: eventDetailsSchema, required: true },
    bookingDetails: { type: bookingDetailsSchema, required: true },
    pricing: { type: pricingSchema, required: true },
    totalPaid: { type: Number, min: 0, default: 0, required: true },
    balanceAmount: { type: Number, min: 0, default: 0, required: true },
    paymentStatus: { type: String, enum: paymentStatuses, default: "UNPAID", required: true },
    paymentAuditHistory: { type: [paymentAuditHistorySchema], default: [] },
    status: { type: String, enum: bookingStatuses, default: "REQUESTED", required: true },
    adminDetails: { type: adminDetailsSchema, default: () => ({}) },
    bookingStatusHistory: { type: [bookingStatusHistorySchema], default: [] },
  },
  { timestamps: true },
);

bookingSchema.pre("validate", function validateBookingRules() {
  const totalHours = this.bookingDetails?.totalHours;
  const totalAmount = this.pricing?.totalAmount;
  const advanceAmount = this.pricing?.advanceAmount;
  const remainingAmount = this.pricing?.remainingAmount;

  if (totalHours != null && totalAmount != null) {
    const expectedAmount = this.bookingDetails?.timeSlot === "full" ? 50000 : 25000;
    const historicalAmount = totalHours <= 6 ? 60000 : 100000;
    if (totalAmount !== expectedAmount && totalAmount !== historicalAmount) {
      this.invalidate("pricing.totalAmount", `totalAmount must be ${expectedAmount} for ${totalHours} booking hours`);
    }
  }
  if (totalAmount != null && advanceAmount != null && advanceAmount !== totalAmount * 0.5) {
    this.invalidate("pricing.advanceAmount", "advanceAmount must equal 50% of totalAmount");
  }
  if (totalAmount != null && advanceAmount != null && remainingAmount != null && remainingAmount !== totalAmount - advanceAmount) {
    this.invalidate("pricing.remainingAmount", "remainingAmount must equal totalAmount minus advanceAmount");
  }

  const startTime = this.bookingDetails?.startTime;
  const endTime = this.bookingDetails?.endTime;
  if (startTime && endTime && /^\d{2}:\d{2}$/.test(startTime) && /^\d{2}:\d{2}$/.test(endTime)) {
    const toMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
    if (toMinutes(endTime) <= toMinutes(startTime)) {
      this.invalidate("bookingDetails.endTime", "endTime must be later than startTime on the booking date");
    }
  }

  if (this.status === "REQUESTED" && this.isNew && this.bookingStatusHistory.length === 0 && this.userId) {
    this.bookingStatusHistory.push({ status: "REQUESTED", changedBy: this.userId as Types.ObjectId, changedAt: new Date() });
  }
});

bookingSchema.index({ userId:  1, createdAt: -1 });
bookingSchema.index({ status: 1, "bookingDetails.bookingDate": 1 });
bookingSchema.index({ "bookingDetails.bookingDate": 1, status: 1 });
bookingSchema.index(
  { userId: 1, "bookingDetails.bookingDate": 1, "bookingDetails.timeSlot": 1 },
  {
    unique: true,
    name: "one_request_per_user_date_slot",
    partialFilterExpression: { "bookingDetails.timeSlot": { $type: "string" } },
  },
);

export type BookingDocument = InferSchemaType<typeof bookingSchema>;
export type BookingCustomerDetails = BookingDocument["customerDetails"];
export type BookingEventDetails = BookingDocument["eventDetails"];
export type BookingScheduleDetails = BookingDocument["bookingDetails"];
export type BookingPricing = BookingDocument["pricing"];
export type BookingAdminDetails = BookingDocument["adminDetails"];
export type BookingStatusHistoryEntry = BookingDocument["bookingStatusHistory"][number];

export const Booking: Model<BookingDocument> =
  (mongoose.models.Booking as Model<BookingDocument> | undefined) ??
  mongoose.model<BookingDocument>("Booking", bookingSchema);
