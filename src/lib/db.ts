import mongoose from "mongoose";
import { Booking } from "@/models/Booking";
import { Hall } from "@/models/Hall";
import { User } from "@/models/User";
import { EmailVerification } from "@/models/EmailVerification";
import { Payment } from "@/models/Payment";

type MongooseCache = {
  connection: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  indexesPromise: Promise<void> | null;
};

const globalWithMongoose = globalThis as typeof globalThis & {
  mongooseCache?: MongooseCache;
};

const cache = (globalWithMongoose.mongooseCache ??= {
  connection: null,
  promise: null,
  indexesPromise: null,
});

export async function connectToDatabase() {
  if (!cache.connection) {
    if (!cache.promise) {
      const mongoUri = process.env.MONGODB_URI;
      if (!mongoUri) throw new Error("MONGODB_URI is not configured.");
      cache.promise = mongoose.connect(mongoUri, { bufferCommands: false });
    }

    try {
      cache.connection = await cache.promise;
    } catch (error) {
      cache.promise = null;
      throw error;
    }
  }

  if (!cache.indexesPromise) {
    cache.indexesPromise = Promise.all([User.init(), Hall.init(), Booking.init(), EmailVerification.init(), Payment.init()]).then(() => undefined);
  }

  try {
    await cache.indexesPromise;
  } catch (error) {
    cache.indexesPromise = null;
    throw error;
  }

  return cache.connection;
}
