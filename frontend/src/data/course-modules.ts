export interface CourseModule {
  title: string;
  topics: string[];
}

export const COURSE_MODULES: Record<string, CourseModule[]> = {
  "data-analytics": [
    { title: "Introduction to Data Analytics", topics: ["What is Data Analytics?", "Tools & Technologies Overview", "Setting Up Python & Jupyter", "Data Types & Variables"] },
    { title: "Python for Data Analysis", topics: ["Python Basics & Data Types", "Control Flow & Functions", "List Comprehensions", "File Handling & I/O"] },
    { title: "SQL for Data Querying", topics: ["SQL Basics: SELECT, WHERE, ORDER BY", "Joins: INNER, LEFT, RIGHT, FULL", "Aggregate Functions & GROUP BY", "Subqueries & CTEs"] },
    { title: "Pandas & NumPy", topics: ["NumPy Arrays & Operations", "Pandas DataFrames & Series", "Data Cleaning & Manipulation", "Merging & Reshaping Data"] },
    { title: "Data Visualization", topics: ["Matplotlib Basics", "Seaborn Statistical Plots", "Interactive Charts with Plotly", "Storytelling with Data"] },
    { title: "Power BI Dashboards", topics: ["Power BI Desktop Setup", "Data Import & Transformation", "DAX Formulas Basics", "Interactive Dashboard Design"] },
    { title: "Excel for Business Analytics", topics: ["Advanced Formulas & VLOOKUP", "Pivot Tables & Charts", "Data Validation & Conditional Formatting", "Macros Introduction"] },
    { title: "Capstone Project", topics: ["Real-World Dataset Analysis", "End-to-End Data Pipeline", "Dashboard Presentation", "Certification & Portfolio"] },
  ],

  "data-science": [
    { title: "Python Programming Fundamentals", topics: ["Python Syntax & Data Types", "Functions, Classes & OOP", "Libraries: NumPy, Pandas", "Jupyter Notebook Workflow"] },
    { title: "Statistics & Probability", topics: ["Descriptive Statistics", "Probability Distributions", "Hypothesis Testing", "Correlation & Regression Basics"] },
    { title: "Data Wrangling & EDA", topics: ["Data Cleaning Techniques", "Exploratory Data Analysis", "Feature Engineering", "Handling Missing Data & Outliers"] },
    { title: "Machine Learning - Supervised", topics: ["Linear & Logistic Regression", "Decision Trees & Random Forest", "SVM & K-Nearest Neighbors", "Model Evaluation Metrics"] },
    { title: "Machine Learning - Unsupervised", topics: ["K-Means Clustering", "Hierarchical Clustering", "PCA & Dimensionality Reduction", "Association Rules"] },
    { title: "Deep Learning & Neural Networks", topics: ["Neural Network Architecture", "TensorFlow & Keras Basics", "CNNs for Image Data", "RNNs for Sequence Data"] },
    { title: "NLP & Generative AI", topics: ["Text Preprocessing & Tokenization", "Sentiment Analysis", "Transformers & Attention", "Building with OpenAI/Gemini APIs"] },
    { title: "Capstone & Deployment", topics: ["End-to-End ML Pipeline", "Model Deployment with Flask/FastAPI", "MLOps Basics", "Final Project Presentation"] },
  ],

  "digital-marketing-ai": [
    { title: "Digital Marketing Fundamentals", topics: ["Digital Marketing Landscape", "Customer Journey & Funnels", "Brand Building Online", "Content Strategy Basics"] },
    { title: "SEO & Google Analytics", topics: ["On-Page & Off-Page SEO", "Keyword Research & Tools", "Google Analytics 4 Setup", "Search Console & Reporting"] },
    { title: "Social Media Marketing", topics: ["Instagram & Facebook Strategy", "LinkedIn & Twitter Marketing", "Content Calendar Planning", "Community Management"] },
    { title: "PPC & Google Ads", topics: ["Google Ads Account Setup", "Search & Display Campaigns", "Keyword Bidding Strategies", "Ad Copywriting & A/B Testing"] },
    { title: "Email & WhatsApp Marketing", topics: ["Email Campaign Design", "Automation & Sequences", "WhatsApp Business API", "Lead Nurturing Flows"] },
    { title: "AI Tools for Marketing", topics: ["ChatGPT for Content Creation", "AI Image & Video Tools", "Automated Social Posting", "AI-Powered Analytics"] },
    { title: "WordPress & Landing Pages", topics: ["WordPress Site Setup", "Landing Page Design", "Conversion Rate Optimization", "A/B Testing Tools"] },
    { title: "Capstone Campaign Project", topics: ["Live Campaign Planning", "Budget Allocation & Execution", "Reporting & ROI Analysis", "Client Presentation"] },
  ],

  "mern-stack": [
    { title: "Web Development Fundamentals", topics: ["HTML5 Semantic Structure", "CSS3, Flexbox & Grid", "JavaScript ES6+ Essentials", "Git & GitHub Workflow"] },
    { title: "React.js Frontend", topics: ["Components & JSX", "State, Props & Hooks", "React Router & Navigation", "Context API & State Management"] },
    { title: "Advanced React & Redux", topics: ["Redux Toolkit Setup", "Async Thunks & RTK Query", "Custom Hooks & Patterns", "Performance Optimization"] },
    { title: "Node.js & Express Backend", topics: ["Node.js Runtime & Modules", "Express Server Setup", "Middleware & Routing", "Error Handling & Validation"] },
    { title: "MongoDB & Database Design", topics: ["MongoDB CRUD Operations", "Mongoose ODM & Schemas", "Relationships & Population", "Indexing & Aggregation"] },
    { title: "Authentication & Authorization", topics: ["JWT Token Based Auth", "Bcrypt Password Hashing", "Role-Based Access Control", "OAuth & Google Login"] },
    { title: "REST APIs & Deployment", topics: ["RESTful API Design", "File Uploads & Cloudinary", "Environment Variables & Security", "Deployment: Vercel & Render"] },
    { title: "Generative AI Integration", topics: ["OpenAI / Gemini API Setup", "AI-Powered Features in Apps", "Chatbot Implementation", "AI Content Generation"] },
    { title: "Capstone Full-Stack Project", topics: ["Project Architecture & Planning", "Frontend + Backend Integration", "Testing & Bug Fixes", "Live Deployment & Demo"] },
  ],

  "frontend-developer": [
    { title: "HTML5 & Semantic Web", topics: ["HTML Document Structure", "Forms & Input Types", "Semantic Elements & Accessibility", "SEO-Friendly Markup"] },
    { title: "CSS3 & Modern Layouts", topics: ["Selectors & Box Model", "Flexbox & CSS Grid", "Transitions & Animations", "Media Queries & Responsive Design"] },
    { title: "JavaScript Fundamentals", topics: ["Variables, Types & Operators", "Functions & Scope", "DOM Manipulation", "Events & Event Handling"] },
    { title: "Advanced JavaScript", topics: ["ES6+ Features & Modules", "Promises & Async/Await", "Fetch API & HTTP Requests", "Error Handling & Debugging"] },
    { title: "React.js Fundamentals", topics: ["Create React App / Vite Setup", "Components & Props", "useState & useEffect Hooks", "Conditional Rendering & Lists"] },
    { title: "Tailwind CSS & UI Libraries", topics: ["Tailwind CSS Setup & Utilities", "Component Design Patterns", "Shadcn UI & Headless UI", "Dark Mode & Theming"] },
    { title: "Capstone Frontend Project", topics: ["Project Planning & Wireframes", "Responsive Implementation", "API Integration", "Deployment on Vercel/Netlify"] },
  ],

  "python-language": [
    { title: "Python Basics", topics: ["Installation & IDE Setup", "Variables & Data Types", "Operators & Expressions", "Input/Output & Type Casting"] },
    { title: "Control Flow & Loops", topics: ["if/elif/else Statements", "for & while Loops", "break, continue & pass", "Nested Loops & Patterns"] },
    { title: "Functions & Modules", topics: ["Function Definition & Arguments", "Lambda & Higher-Order Functions", "Modules & Packages", "pip & Virtual Environments"] },
    { title: "Data Structures", topics: ["Lists & Tuples", "Dictionaries & Sets", "List Comprehensions", "String Methods & Formatting"] },
    { title: "Object-Oriented Programming", topics: ["Classes & Objects", "Inheritance & Polymorphism", "Encapsulation & Abstraction", "Magic/Dunder Methods"] },
    { title: "File Handling & Exceptions", topics: ["Reading & Writing Files", "CSV & JSON Handling", "Try/Except Error Handling", "Custom Exceptions"] },
    { title: "Libraries & Final Project", topics: ["NumPy Basics", "Pandas DataFrames", "Matplotlib Visualization", "Mini Project: Data Analysis Script"] },
  ],

  "dsa-cpp": [
    { title: "C++ Basics & STL", topics: ["C++ Syntax & I/O", "Arrays & Strings", "Vectors & Pairs", "STL: Maps, Sets, Queues"] },
    { title: "Recursion & Backtracking", topics: ["Recursion Fundamentals", "Subsets & Permutations", "N-Queens Problem", "Rat in a Maze"] },
    { title: "Linked Lists", topics: ["Singly Linked List", "Doubly Linked List", "Reversal & Cycle Detection", "Merge & Sort Operations"] },
    { title: "Stacks & Queues", topics: ["Stack Implementation & Problems", "Queue & Deque", "Monotonic Stack", "Sliding Window Maximum"] },
    { title: "Trees & Binary Search Trees", topics: ["Tree Traversals (BFS/DFS)", "BST Operations", "Balanced Trees (AVL)", "Lowest Common Ancestor"] },
    { title: "Graphs", topics: ["Graph Representations", "BFS & DFS Traversal", "Dijkstra & Bellman-Ford", "Topological Sort"] },
    { title: "Dynamic Programming", topics: ["Memoization & Tabulation", "Fibonacci & Knapsack", "Longest Subsequence Problems", "DP on Grids & Strings"] },
    { title: "Interview Preparation", topics: ["Pattern Recognition", "Time & Space Complexity", "Top 50 Interview Problems", "Mock Interview Practice"] },
  ],

  "performance-marketing": [
    { title: "Performance Marketing Fundamentals", topics: ["What is Performance Marketing?", "Key Metrics: CPC, CPA, ROAS", "Marketing Funnel & Attribution", "Tools & Platforms Overview"] },
    { title: "Google Ads Mastery", topics: ["Account Setup & Structure", "Search Campaigns & Keywords", "Display & Shopping Ads", "Remarketing & Audiences"] },
    { title: "Meta Ads (Facebook & Instagram)", topics: ["Business Manager Setup", "Campaign Objectives & Budgets", "Audience Targeting & Lookalikes", "Creative Best Practices"] },
    { title: "Landing Page Optimization", topics: ["Landing Page Design Principles", "A/B Testing Frameworks", "CRO Tools: Hotjar, Unbounce", "Speed & Mobile Optimization"] },
    { title: "Analytics & Tracking", topics: ["Google Tag Manager Setup", "Conversion Tracking & Pixels", "UTM Parameters & Attribution", "Data Studio Reporting"] },
    { title: "Campaign Scaling & Automation", topics: ["Budget Scaling Strategies", "Automated Rules & Scripts", "Campaign Optimization Loops", "ROI Calculation & Forecasting"] },
  ],

  "ai-ml": [
    { title: "Mathematics for ML", topics: ["Linear Algebra Basics", "Calculus & Optimization", "Probability & Statistics", "Mathematical Notation"] },
    { title: "Python for ML", topics: ["NumPy & Pandas", "Matplotlib & Seaborn", "Scikit-Learn Introduction", "Data Preprocessing Pipelines"] },
    { title: "Supervised Learning", topics: ["Linear & Polynomial Regression", "Classification Algorithms", "Ensemble Methods", "Cross-Validation & Hypertuning"] },
    { title: "Unsupervised Learning", topics: ["Clustering Algorithms", "Dimensionality Reduction", "Anomaly Detection", "Recommendation Systems"] },
    { title: "Deep Learning", topics: ["Neural Network Fundamentals", "CNNs for Computer Vision", "RNNs & LSTMs", "Transfer Learning"] },
    { title: "NLP & Language Models", topics: ["Text Processing & Embeddings", "Sequence Models", "Attention & Transformers", "Fine-tuning LLMs"] },
    { title: "Computer Vision", topics: ["Image Classification", "Object Detection (YOLO)", "Image Segmentation", "GANs & Image Generation"] },
    { title: "MLOps & Deployment", topics: ["Model Serialization", "Flask/FastAPI Serving", "Docker & Cloud Deployment", "Monitoring & Retraining"] },
  ],
};
