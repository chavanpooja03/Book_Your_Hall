import { z } from "zod";
import { paymentMethods, paymentTypes } from "@/models/Payment";

export const paymentRecordSchema = z.object({
  bookingId: z.string().regex(/^[a-f\d]{24}$/i, "bookingId must be a MongoDB ObjectId"),
  paymentMethod: z.enum(paymentMethods),
  amount: z.coerce.number().finite().positive(),
  paymentType: z.enum(paymentTypes),
  transactionReference: z.string().trim().max(120).optional(),
  paymentDate: z.string().trim().min(1).refine((value) => !Number.isNaN(new Date(value).getTime()), "paymentDate must be a valid date"),
  notes: z.string().trim().max(2000).optional(),
  paymentProof: z.string().trim().max(2048).optional(),
});
