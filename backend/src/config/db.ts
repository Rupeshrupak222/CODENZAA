import mongoose from "mongoose";
import { ensureAdminUser } from "../utils/ensureAdmin.js";

export const connectDB = async (): Promise<void> => {
  const uri = process.env.MONGODB_URI;
  if (uri) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
      console.log("MongoDB connected to URI");
      await ensureAdminUser();
      console.log("Admin account ready (admin@plusalphaintern.com)");
      return;
    } catch (err: any) {
      console.warn("Could not connect to configured MONGODB_URI:", err.message);
      console.log("Falling back to Mongo Memory Server for local dev...");
    }
  }

  try {
    const { MongoMemoryServer } = await import("mongodb-memory-server");
    const mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();
    await mongoose.connect(mongoUri);
    console.log("MongoDB Memory Server connected");
    await ensureAdminUser();
    console.log("Admin account ready (admin@plusalphaintern.com)");
  } catch (err: any) {
    console.error("Failed to connect to MongoDB:", err);
    throw err;
  }
};
