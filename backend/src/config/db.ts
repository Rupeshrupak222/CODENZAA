import dns from "dns";
import mongoose from "mongoose";
import { ensureAdminUser } from "../utils/ensureAdmin.js";

dns.setDefaultResultOrder("ipv4first");
try {
  dns.setServers(["8.8.8.8", "8.8.4.4", "1.1.1.1"]);
} catch {
  // Ignore if DNS servers cannot be overridden
}

export const connectDB = async (): Promise<void> => {
  const uri = process.env.MONGODB_URI;
  if (uri) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
      console.log("MongoDB Atlas connected successfully");
      await ensureAdminUser();
      console.log("Admin account ready (admin@codenza.com)");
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
    console.log("Admin account ready (admin@codenza.com)");
  } catch (err: any) {
    console.error("Failed to connect to MongoDB:", err);
    throw err;
  }
};
