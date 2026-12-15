import mongoose from "mongoose";
import { ZodError } from "zod";

export class ApiError extends Error {
  constructor(message: string, readonly statusCode: number) {
    super(message);
    this.name = "ApiError";
  }
}

export function errorResponse(error: unknown) {
  if (error instanceof ApiError) {
    return Response.json({ error: error.message }, { status: error.statusCode });
  }

  if (error instanceof ZodError) {
    return Response.json({ error: "Invalid request", details: error.issues }, { status: 400 });
  }

  if (error instanceof SyntaxError) {
    return Response.json({ error: "Request body must contain valid JSON" }, { status: 400 });
  }

  if (error instanceof Error && error.message === "MONGODB_URI is not configured.") {
    return Response.json({ error: "Database is not configured" }, { status: 503 });
  }

  if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
    return Response.json({ error: "Invalid booking data" }, { status: 400 });
  }

  if (isDuplicateKeyError(error)) {
    return Response.json({ error: "This hall and time slot has already been confirmed" }, { status: 409 });
  }

  console.error("Booking API error", error);
  return Response.json({ error: "Internal server error" }, { status: 500 });
}

export function isDuplicateKeyError(error: unknown): error is { code: number } {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}
