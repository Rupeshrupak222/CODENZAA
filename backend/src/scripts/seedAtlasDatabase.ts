import "dotenv/config";
import dns from "dns";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

dns.setServers(["8.8.8.8", "8.8.4.4", "1.1.1.1"]);
import { User } from "../models/User.js";
import { SiteSettings } from "../models/SiteSettings.js";
import { Course } from "../models/Course.js";
import { Internship } from "../models/Internship.js";
import { DomainTask } from "../models/DomainTask.js";

const ADMIN_EMAIL = "admin@codenza.com";
const ADMIN_PASSWORD = "Admin@123456";
const ADMIN_NAME = "Codenza Admin";

async function seedAtlasDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("❌ MONGODB_URI missing in backend/.env");
    process.exit(1);
  }

  console.log("Connecting to MongoDB Atlas...");
  await mongoose.connect(uri);
  console.log("✅ Successfully connected to MongoDB Atlas cluster0.rqhcvix.mongodb.net/codenza");

  // 1. Seed/Update Admin User
  const hashed = await bcrypt.hash(ADMIN_PASSWORD, 12);
  let adminUser = await User.findOne({ email: ADMIN_EMAIL });
  if (adminUser) {
    adminUser.password = hashed;
    adminUser.role = "admin";
    adminUser.isVerified = true;
    adminUser.name = ADMIN_NAME;
    adminUser.status = "active";
    await adminUser.save();
    console.log("✅ Admin collection ready: " + ADMIN_EMAIL);
  } else {
    await User.create({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      password: hashed,
      role: "admin",
      isVerified: true,
      registrationPaymentStatus: "verified",
      taskPaymentStatus: "verified",
      skills: ["Full Stack", "AI", "Cloud", "Node.js"],
      profileCompletion: 100,
      emailVerified: true,
      approvedByAdmin: true,
      status: "active",
    });
    console.log("✅ Admin created in MongoDB Atlas: " + ADMIN_EMAIL);
  }

  // 2. Seed Default Site Settings
  let settings = await SiteSettings.findOne();
  if (!settings) {
    await SiteSettings.create({
      internshipTotalFee: 999,
      registrationFeePercent: 0,
      taskFeePercent: 100,
      currency: "INR",
      companyName: "Codenza",
      supportEmail: "rupeshrupak609@gmail.com",
      supportPhone: "+91 8292244709",
      address: "Jaipur, Rajasthan, India",
      razorpayEnabled: false,
      upiId: "",
      upiPayeeName: "Codenza",
      paymentInstructions: "Pay via UPI, then submit your transaction ID for admin verification.",
    });
    console.log("✅ SiteSettings collection initialized on MongoDB Atlas");
  } else {
    settings.companyName = "Codenza";
    settings.supportEmail = "rupeshrupak609@gmail.com";
    settings.supportPhone = "+91 8292244709";
    settings.upiPayeeName = "Codenza";
    await settings.save();
    console.log("✅ SiteSettings collection updated on MongoDB Atlas");
  }

  // 3. Seed Courses
  const sampleCourses = [
    {
      title: "Full-Stack Web Development Mastery",
      description: "Master React, Next.js, Node.js, Express, and MongoDB with hands-on projects.",
      category: "Full Stack",
      duration: "3 Months",
      level: "Intermediate",
      price: 999,
      topics: ["React 19", "Next.js", "Node.js", "Express", "MongoDB Atlas", "TailwindCSS"],
    },
    {
      title: "Artificial Intelligence & Machine Learning",
      description: "Learn Python, TensorFlow, PyTorch, Large Language Models, and RAG systems.",
      category: "AI & ML",
      duration: "3 Months",
      level: "Advanced",
      price: 1499,
      topics: ["Python", "Machine Learning", "Neural Networks", "LLMs", "LangChain", "Prompt Engineering"],
    },
    {
      title: "Cyber Security & Ethical Hacking",
      description: "Comprehensive hands-on training in network security, penetration testing, and vulnerability assessment.",
      category: "Cyber Security",
      duration: "2 Months",
      level: "Beginner to Pro",
      price: 1199,
      topics: ["Network Security", "Metasploit", "OWASP Top 10", "Penetration Testing", "Digital Forensics"],
    },
  ];

  for (const c of sampleCourses) {
    await Course.findOneAndUpdate({ title: c.title }, c, { upsert: true, new: true });
  }
  console.log("✅ Courses collection populated on MongoDB Atlas");

  // 4. Seed Internship Domains
  const sampleInternships = [
    {
      title: "Full Stack Web Development Internship",
      company: "Codenza",
      domain: "Web Development",
      location: "Jaipur, India (Remote)",
      duration: "2 Months",
      stipend: 0,
      isRemote: true,
      description: "Build live production web applications, REST APIs, and database schemas with mentor support.",
      requirements: ["React/Next.js", "Node.js & MongoDB", "Git & GitHub"],
      skills: ["React", "Node.js", "MongoDB", "TypeScript"],
      status: "open",
      postedBy: adminUser._id,
    },
    {
      title: "AI & Machine Learning Engineering Internship",
      company: "Codenza",
      domain: "AI & Data Science",
      location: "Jaipur, India (Remote)",
      duration: "2 Months",
      stipend: 0,
      isRemote: true,
      description: "Work on real AI models, data pipelines, NLP tasks, and cloud deployment.",
      requirements: ["Python", "Machine Learning Basics", "REST APIs"],
      skills: ["Python", "TensorFlow", "PyTorch", "FastAPI"],
      status: "open",
      postedBy: adminUser._id,
    },
    {
      title: "React Native & Flutter Mobile Development Internship",
      company: "Codenza",
      domain: "Mobile Development",
      location: "Jaipur, India (Remote)",
      duration: "2 Months",
      stipend: 0,
      isRemote: true,
      description: "Create cross-platform Android and iOS applications with real-time backend integration.",
      requirements: ["React Native / Flutter", "Mobile UI Design", "REST APIs"],
      skills: ["React Native", "Flutter", "Dart", "Firebase"],
      status: "open",
      postedBy: adminUser._id,
    },
  ];

  for (const item of sampleInternships) {
    await Internship.findOneAndUpdate({ domain: item.domain }, item, { upsert: true, new: true });
  }
  console.log("✅ Internships collection populated on MongoDB Atlas");

  // 5. Seed Domain Tasks
  const sampleTasks = [
    {
      domainId: "web-dev",
      weekNumber: "Week 1",
      title: "Responsive Portfolio & E-Commerce Web Application",
      description: "Build a modern full-stack web application using React/Next.js and Node.js with MongoDB authentication and product management.",
      sortOrder: 1,
      isActive: true,
    },
    {
      domainId: "ai-ds",
      weekNumber: "Week 1",
      title: "AI-Powered Text Summarizer & Sentiment Analyzer",
      description: "Develop a Python API or Web interface that processes user text using NLP models and returns sentiment and summaries.",
      sortOrder: 1,
      isActive: true,
    },
  ];

  for (const t of sampleTasks) {
    await DomainTask.findOneAndUpdate({ domainId: t.domainId, weekNumber: t.weekNumber }, t, { upsert: true, new: true });
  }
  console.log("✅ DomainTasks collection populated on MongoDB Atlas");

  console.log("\n🎉 All database collections/tables are created and active on MongoDB Atlas!");
  console.log("URI: mongodb+srv://rrupa2289_db_user:***@cluster0.rqhcvix.mongodb.net/codenza");
  console.log("\nAdmin Login Credentials:");
  console.log("Email:    " + ADMIN_EMAIL);
  console.log("Password: " + ADMIN_PASSWORD);

  await mongoose.disconnect();
  process.exit(0);
}

seedAtlasDatabase().catch((err) => {
  console.error("❌ Seed failed:", err.message);
  process.exit(1);
});
