import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { DomainTask } from "../models/DomainTask.js";
import { Course } from "../models/Course.js";

const domainTasks = [
  // Frontend Web Development
  { domainId: "frontend-web-development", weekNumber: "1", title: "HTML5 & Semantic Markup", description: "Build a portfolio page using HTML5 semantic tags. Submit live GitHub Pages link.", sortOrder: 1, isActive: true },
  { domainId: "frontend-web-development", weekNumber: "2", title: "CSS3 & Responsive Design", description: "Style your portfolio with CSS Grid, Flexbox, media queries. Mobile-first approach.", sortOrder: 2, isActive: true },
  { domainId: "frontend-web-development", weekNumber: "3", title: "JavaScript DOM Manipulation", description: "Add interactivity - form validation, dynamic content, event handling.", sortOrder: 3, isActive: true },
  { domainId: "frontend-web-development", weekNumber: "4", title: "React.js Fundamentals", description: "Build a todo app with React components, useState, useEffect. Deploy on Vercel.", sortOrder: 4, isActive: true },
  { domainId: "frontend-web-development", weekNumber: "5", title: "Full React Project", description: "Build complete React app with routing, API integration. Submit deployed URL.", sortOrder: 5, isActive: true },

  // Data Analytics
  { domainId: "data-analytics", weekNumber: "1", title: "Excel Advanced Functions", description: "Master VLOOKUP, INDEX-MATCH, Pivot Tables, Charts. Submit Excel workbook.", sortOrder: 1, isActive: true },
  { domainId: "data-analytics", weekNumber: "2", title: "SQL Queries & Database", description: "Write complex SQL queries - JOINs, GROUP BY, subqueries. Submit query file.", sortOrder: 2, isActive: true },
  { domainId: "data-analytics", weekNumber: "3", title: "Python Pandas for Analytics", description: "Data cleaning, transformation, aggregation with Pandas. Submit Jupyter notebook.", sortOrder: 3, isActive: true },
  { domainId: "data-analytics", weekNumber: "4", title: "Power BI Dashboard", description: "Create interactive dashboard from real dataset. Submit PBIX file and screenshots.", sortOrder: 4, isActive: true },

  // Data Science
  { domainId: "data-science", weekNumber: "1", title: "Python & Statistics Foundations", description: "Statistics concepts, probability, distributions. Submit notebook with solutions.", sortOrder: 1, isActive: true },
  { domainId: "data-science", weekNumber: "2", title: "Machine Learning Basics", description: "Implement Scikit-learn models - train, test, evaluate. Submit comparison report.", sortOrder: 2, isActive: true },
  { domainId: "data-science", weekNumber: "3", title: "Deep Learning with TensorFlow", description: "Build neural network for image classification. Submit model + accuracy metrics.", sortOrder: 3, isActive: true },
  { domainId: "data-science", weekNumber: "4", title: "NLP & Text Processing", description: "Sentiment analysis, text classification with transformers. Submit notebook.", sortOrder: 4, isActive: true },

  // Digital Marketing
  { domainId: "digital-marketing", weekNumber: "1", title: "SEO & Content Strategy", description: "Keyword research, on-page SEO audit of a website. Submit SEO report.", sortOrder: 1, isActive: true },
  { domainId: "digital-marketing", weekNumber: "2", title: "Social Media Marketing", description: "Create content calendar, design posts for 1 week. Submit Canva designs.", sortOrder: 2, isActive: true },
  { domainId: "digital-marketing", weekNumber: "3", title: "Google Ads & Analytics", description: "Setup Google Ads campaign mockup, analyze GA4 data. Submit report.", sortOrder: 3, isActive: true },
  { domainId: "digital-marketing", weekNumber: "4", title: "Email Marketing Campaign", description: "Design email sequence, A/B test subject lines. Submit campaign plan.", sortOrder: 4, isActive: true },

  // Full Stack
  { domainId: "full-stack-development", weekNumber: "1", title: "Node.js & Express Setup", description: "Build REST API with Express, middleware, error handling. Submit GitHub repo.", sortOrder: 1, isActive: true },
  { domainId: "full-stack-development", weekNumber: "2", title: "MongoDB & Mongoose", description: "Design database schema, CRUD operations, validation. Submit working API.", sortOrder: 2, isActive: true },
  { domainId: "full-stack-development", weekNumber: "3", title: "Authentication & Authorization", description: "Implement JWT auth, password hashing, protected routes.", sortOrder: 3, isActive: true },
  { domainId: "full-stack-development", weekNumber: "4", title: "React Frontend Integration", description: "Connect React frontend to your API. State management with Zustand.", sortOrder: 4, isActive: true },
  { domainId: "full-stack-development", weekNumber: "5", title: "Full Stack Deployment", description: "Deploy MERN app on Vercel + Render. Submit live URL.", sortOrder: 5, isActive: true },

  // Cyber Security
  { domainId: "cyber-security", weekNumber: "1", title: "Network Security Fundamentals", description: "Learn OSI model, TCP/IP, firewalls, VPNs. Submit theory report.", sortOrder: 1, isActive: true },
  { domainId: "cyber-security", weekNumber: "2", title: "Linux & Command Line", description: "Linux administration, permissions, bash scripting. Submit script file.", sortOrder: 2, isActive: true },
  { domainId: "cyber-security", weekNumber: "3", title: "Web Application Security", description: "OWASP Top 10, XSS, SQL injection labs. Submit vulnerability report.", sortOrder: 3, isActive: true },
  { domainId: "cyber-security", weekNumber: "4", title: "Ethical Hacking Tools", description: "Use Nmap, Wireshark, Burp Suite for pentesting. Submit findings.", sortOrder: 4, isActive: true },
];

// Add lessons to existing courses
const courseLessons: Record<string, { title: string; videoUrl?: string; notes?: string; duration: number; order: number }[]> = {
  "Full-Stack Web Development Mastery": [
    { title: "Introduction to Web Development", notes: "Overview of frontend, backend, full stack development career paths.", duration: 30, order: 1 },
    { title: "HTML5 Deep Dive", videoUrl: "https://www.youtube.com/watch?v=UB1O30fR-EE", duration: 45, order: 2 },
    { title: "CSS3 Flexbox & Grid", videoUrl: "https://www.youtube.com/watch?v=JJSoEo8JSnc", duration: 60, order: 3 },
    { title: "JavaScript ES6+ Essentials", videoUrl: "https://www.youtube.com/watch?v=hdI2bqOjy3c", duration: 90, order: 4 },
    { title: "React.js Components & Hooks", notes: "Learn functional components, useState, useEffect, custom hooks.", duration: 75, order: 5 },
    { title: "Node.js & Express Backend", notes: "RESTful API design, middleware, routing, error handling.", duration: 60, order: 6 },
    { title: "MongoDB & Mongoose ORM", notes: "Schema design, CRUD operations, indexing, population.", duration: 50, order: 7 },
    { title: "Authentication with JWT", notes: "Secure auth flow, refresh tokens, protected routes.", duration: 45, order: 8 },
    { title: "Deployment & DevOps Basics", notes: "Deploy on Vercel, Render. CI/CD basics, environment variables.", duration: 40, order: 9 },
  ],
  "Artificial Intelligence & Machine Learning": [
    { title: "AI/ML Introduction & History", notes: "Types of AI, ML vs DL, real-world use cases.", duration: 30, order: 1 },
    { title: "Python for ML", videoUrl: "https://www.youtube.com/watch?v=rfscVS0vtbw", duration: 60, order: 2 },
    { title: "NumPy & Pandas Mastery", notes: "Array operations, DataFrame manipulation, data wrangling.", duration: 50, order: 3 },
    { title: "Data Visualization", notes: "Matplotlib, Seaborn, Plotly for EDA and presentations.", duration: 40, order: 4 },
    { title: "Supervised Learning Algorithms", notes: "Linear/Logistic Regression, SVM, Decision Trees, Random Forest.", duration: 75, order: 5 },
    { title: "Model Evaluation & Tuning", notes: "Cross-validation, Grid Search, precision/recall/F1.", duration: 45, order: 6 },
    { title: "Neural Networks with TensorFlow", notes: "Perceptrons, backpropagation, Keras Sequential API.", duration: 60, order: 7 },
    { title: "Computer Vision with CNNs", notes: "Image classification, transfer learning, data augmentation.", duration: 55, order: 8 },
  ],
  "Cyber Security & Ethical Hacking": [
    { title: "Cybersecurity Landscape", notes: "Threats, vulnerabilities, attack vectors, defense strategies.", duration: 30, order: 1 },
    { title: "Linux Fundamentals for Security", notes: "File system, permissions, shell scripting, networking commands.", duration: 45, order: 2 },
    { title: "Network Security & Protocols", notes: "TCP/IP stack, firewalls, IDS/IPS, VPN technologies.", duration: 50, order: 3 },
    { title: "Web Application Security", notes: "OWASP Top 10, XSS, CSRF, SQL Injection, secure coding.", duration: 60, order: 4 },
    { title: "Cryptography Essentials", notes: "Symmetric/asymmetric encryption, hashing, digital signatures.", duration: 40, order: 5 },
    { title: "Penetration Testing Tools", notes: "Nmap, Wireshark, Burp Suite, Metasploit basics.", duration: 55, order: 6 },
    { title: "Incident Response & Forensics", notes: "IR procedures, log analysis, malware analysis basics.", duration: 45, order: 7 },
  ],
};

async function seed() {
  await connectDB();
  console.log("\n=== Seeding Domain Tasks ===");

  // Clear existing tasks (optional - remove if you want to keep existing)
  await DomainTask.deleteMany({});
  console.log("Cleared existing domain tasks");

  // Also re-add the ai-ml tasks
  const aiMlTasks = [
    { domainId: "ai-ml", weekNumber: "1", title: "Introduction to AI & ML Concepts", description: "Learn fundamentals of Artificial Intelligence, types of ML, real-world applications. Submit a 1-page summary.", sortOrder: 1, isActive: true },
    { domainId: "ai-ml", weekNumber: "2", title: "Python for Data Science", description: "Setup Python environment, NumPy, Pandas basics. Submit Jupyter notebook with 10 exercises.", sortOrder: 2, isActive: true },
    { domainId: "ai-ml", weekNumber: "3", title: "Data Preprocessing & EDA", description: "Clean datasets, handle missing values, Exploratory Data Analysis. Submit cleaned dataset + EDA report.", sortOrder: 3, isActive: true },
    { domainId: "ai-ml", weekNumber: "4", title: "Supervised Learning - Regression", description: "Implement Linear & Polynomial Regression on real dataset. Submit model code + accuracy report.", sortOrder: 4, isActive: true },
    { domainId: "ai-ml", weekNumber: "5", title: "Supervised Learning - Classification", description: "Build classifiers (Logistic Regression, Decision Tree, SVM). Submit comparison report.", sortOrder: 5, isActive: true },
    { domainId: "ai-ml", weekNumber: "6", title: "Final Project - End-to-End ML Pipeline", description: "Complete ML project: data collection, preprocessing, model training, evaluation, deployment plan.", sortOrder: 6, isActive: true },
  ];

  const allTasks = [...aiMlTasks, ...domainTasks];
  await DomainTask.insertMany(allTasks);
  console.log(`Inserted ${allTasks.length} domain tasks`);

  // Update courses with lessons
  console.log("\n=== Updating Course Lessons ===");
  for (const [title, lessons] of Object.entries(courseLessons)) {
    const result = await Course.updateOne(
      { title },
      { $set: { lessons } }
    );
    if (result.matchedCount > 0) {
      console.log(`Updated "${title}" with ${lessons.length} lessons`);
    } else {
      console.log(`Course "${title}" not found - skipped`);
    }
  }

  console.log("\n✅ Seed complete!");
  process.exit(0);
}

seed().catch((e) => { console.error(e); process.exit(1); });
