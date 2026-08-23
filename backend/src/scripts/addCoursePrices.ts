/**
 * Script to add prices to existing courses.
 * Run: npx tsx src/scripts/addCoursePrices.ts
 *
 * Registration = FREE for all courses
 * After registration, Task/Course fee = ₹99 for all courses
 */
import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

import { Course } from "../models/Course.js";

const MONGO_URI = process.env.MONGODB_URI || process.env.MONGO_URI || "";

async function main() {
  if (!MONGO_URI) {
    console.error("❌ MONGODB_URI not set in .env");
    process.exit(1);
  }

  await mongoose.connect(MONGO_URI);
  console.log("✅ Connected to MongoDB");

  const courses = await Course.find({});
  console.log(`📚 Found ${courses.length} courses`);

  if (courses.length === 0) {
    console.log("No courses to update.");
    await mongoose.disconnect();
    return;
  }

  // All courses: Registration FREE, Course fee ₹99
  const coursePrice = 99;

  let updated = 0;
  for (const course of courses) {
    course.price = coursePrice;
    course.isFree = false; // Not free — ₹99 payment required after registration
    await course.save();
    updated++;
    console.log(`  💰 ${course.title} → Registration: FREE, Course Fee: ₹${coursePrice}`);
  }

  console.log(`\n✅ Updated ${updated} courses.`);
  console.log("🎯 All courses: Registration FREE + ₹99 course fee after registration.");
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
