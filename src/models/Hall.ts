import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const hallSchema = new Schema(
  {
    hallName: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, trim: true, maxlength: 4000 },
    capacity: { type: Number, min: 1 },
    facilities: { type: [String], default: [] },
    images: { type: [String], default: [] },
    isActive: { type: Boolean, default: true, required: true },
  },
  { timestamps: true },
);

hallSchema.index({ isActive: 1, hallName: 1 });

export type HallDocument = InferSchemaType<typeof hallSchema>;
export const Hall: Model<HallDocument> =
  (mongoose.models.Hall as Model<HallDocument> | undefined) ??
  mongoose.model<HallDocument>("Hall", hallSchema);
