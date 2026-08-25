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
      await mongoose.connect(uri, { 
        serverSelectionTimeoutMS: 30000,
        connectTimeoutMS: 30000,
        socketTimeoutMS: 45000,
      });
      console.log("MongoDB Atlas connected successfully");
      await ensureAdminUser();
      console.log("Admin account ready (admin@codenza.com)");
      return;
    } catch (err: any) {
      console.error("Could not connect to MongoDB Atlas:", err.message);
      console.error("Tip: Whitelist your IP at https://cloud.mongodb.com → Network Access → Add IP");
      throw new Error(`MongoDB connection failed: ${err.message}. Check your MONGODB_URI and network.`);
    }
  }

  // No MONGODB_URI set — try memory server for local dev
  try {
    const { MongoMemoryServer } = await import("mongodb-memory-server");
    const mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();
    await mongoose.connect(mongoUri);
    console.log("MongoDB Memory Server connected");
    await ensureAdminUser();
    console.log("Admin account ready (admin@codenza.com)");
  } catch (err: any) {
    console.error("No MongoDB connection available:", err.message || err);
    throw new Error("Set MONGODB_URI in .env or install mongodb-memory-server for local dev.");
  }
};
