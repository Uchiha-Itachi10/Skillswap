/**
 * Seed script – populates MongoDB with 100+ mock records
 * Run: node seed/seedDB.js
 */

require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Skill = require("../models/Skill");
const Transaction = require("../models/Transaction");

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/skillswap";

// ─── Raw Data ────────────────────────────────────────────────────────────────

const usersData = [
  { name: "Alice Chen", email: "alice@example.com", bio: "Full-stack developer who loves teaching React and Node.js.", location: { city: "San Francisco", state: "CA", country: "US" }, skillsWanted: ["UI/UX Design", "Photography"], rating: 4.8, reviewCount: 12 },
  { name: "Bob Martinez", email: "bob@example.com", bio: "Graphic designer with 8 years of experience in branding.", location: { city: "Austin", state: "TX", country: "US" }, skillsWanted: ["JavaScript", "Python"], rating: 4.5, reviewCount: 9 },
  { name: "Carol Nguyen", email: "carol@example.com", bio: "Professional photographer specializing in portraits and events.", location: { city: "Seattle", state: "WA", country: "US" }, skillsWanted: ["Video Editing", "Marketing"], rating: 4.9, reviewCount: 15 },
  { name: "David Kim", email: "david@example.com", bio: "Data scientist at a fintech startup. Passionate about ML.", location: { city: "New York", state: "NY", country: "US" }, skillsWanted: ["Public Speaking", "Writing"], rating: 4.6, reviewCount: 7 },
  { name: "Elena Petrov", email: "elena@example.com", bio: "Yoga instructor and wellness coach for 5 years.", location: { city: "Denver", state: "CO", country: "US" }, skillsWanted: ["Cooking", "Finance"], rating: 4.7, reviewCount: 20 },
  { name: "Frank Osei", email: "frank@example.com", bio: "Digital marketing specialist. SEO & content strategy expert.", location: { city: "Chicago", state: "IL", country: "US" }, skillsWanted: ["Web Development", "Data Analysis"], rating: 4.3, reviewCount: 6 },
  { name: "Grace Liu", email: "grace@example.com", bio: "Piano teacher with a Master's in Music Performance.", location: { city: "Boston", state: "MA", country: "US" }, skillsWanted: ["Guitar", "Singing"], rating: 4.9, reviewCount: 25 },
  { name: "Hiro Tanaka", email: "hiro@example.com", bio: "Japanese chef & cooking instructor. Sushi and ramen specialist.", location: { city: "Los Angeles", state: "CA", country: "US" }, skillsWanted: ["Italian Cooking", "Baking"], rating: 4.8, reviewCount: 18 },
  { name: "Isabel Santos", email: "isabel@example.com", bio: "Bilingual writer & translator (English/Spanish).", location: { city: "Miami", state: "FL", country: "US" }, skillsWanted: ["French", "Mandarin"], rating: 4.4, reviewCount: 8 },
  { name: "Jake Thompson", email: "jake@example.com", bio: "Personal trainer and nutrition consultant.", location: { city: "Portland", state: "OR", country: "US" }, skillsWanted: ["Yoga", "Meditation"], rating: 4.6, reviewCount: 11 },
  { name: "Karen Wright", email: "karen@example.com", bio: "Financial planner helping people achieve their money goals.", location: { city: "Charlotte", state: "NC", country: "US" }, skillsWanted: ["Real Estate", "Tax Planning"], rating: 4.5, reviewCount: 14 },
  { name: "Leo Rossi", email: "leo@example.com", bio: "Mobile app developer specializing in React Native and Flutter.", location: { city: "San Diego", state: "CA", country: "US" }, skillsWanted: ["Backend Dev", "DevOps"], rating: 4.7, reviewCount: 10 },
  { name: "Maya Patel", email: "maya@example.com", bio: "UX researcher and interaction designer at a design studio.", location: { city: "Atlanta", state: "GA", country: "US" }, skillsWanted: ["Frontend Dev", "Data Viz"], rating: 4.8, reviewCount: 13 },
  { name: "Nathan Brooks", email: "nathan@example.com", bio: "Professional videographer & YouTube content creator.", location: { city: "Nashville", state: "TN", country: "US" }, skillsWanted: ["Animation", "Sound Design"], rating: 4.2, reviewCount: 5 },
  { name: "Olivia Strand", email: "olivia@example.com", bio: "Creative writing MFA graduate. Fiction and copywriting.", location: { city: "Minneapolis", state: "MN", country: "US" }, skillsWanted: ["Illustration", "Podcasting"], rating: 4.6, reviewCount: 9 },
  { name: "Priya Sharma", email: "priya@example.com", bio: "Cybersecurity analyst and ethical hacking instructor.", location: { city: "Dallas", state: "TX", country: "US" }, skillsWanted: ["Cloud Architecture", "Blockchain"], rating: 4.9, reviewCount: 16 },
  { name: "Quinn Murphy", email: "quinn@example.com", bio: "Acoustic guitar teacher. Folk, blues, and fingerstyle.", location: { city: "Philadelphia", state: "PA", country: "US" }, skillsWanted: ["Piano", "Music Production"], rating: 4.4, reviewCount: 7 },
  { name: "Rosa Fernandez", email: "rosa@example.com", bio: "Spanish & Portuguese language tutor with DELE certification.", location: { city: "Phoenix", state: "AZ", country: "US" }, skillsWanted: ["Japanese", "Korean"], rating: 4.7, reviewCount: 22 },
  { name: "Sam Wilson", email: "sam@example.com", bio: "Certified public accountant and QuickBooks expert.", location: { city: "Houston", state: "TX", country: "US" }, skillsWanted: ["Excel Advanced", "Power BI"], rating: 4.3, reviewCount: 8 },
  { name: "Tanya Volkov", email: "tanya@example.com", bio: "Watercolor artist and illustration instructor.", location: { city: "Raleigh", state: "NC", country: "US" }, skillsWanted: ["Digital Art", "3D Modeling"], rating: 4.8, reviewCount: 19 },
];

const skillsData = [
  // Alice (0)
  { title: "React.js Fundamentals", description: "Learn React from scratch – components, hooks, state management, and real-world project building.", category: "Programming", level: "Intermediate", pricePerHour: 45, tags: ["react", "javascript", "frontend"], availability: "Evenings", deliveryMode: "Online" },
  { title: "Node.js REST API Development", description: "Build production-ready REST APIs with Express, authentication, and database integration.", category: "Programming", level: "Intermediate", pricePerHour: 50, tags: ["node", "express", "api", "backend"], availability: "Weekends", deliveryMode: "Online" },
  // Bob (1)
  { title: "Brand Identity Design", description: "Create complete brand identities including logos, color systems, and style guides.", category: "Design", level: "Advanced", pricePerHour: 60, tags: ["branding", "logo", "identity"], availability: "Weekdays", deliveryMode: "Both" },
  { title: "Adobe Illustrator Mastery", description: "Master vector graphics – from basic shapes to complex illustrations.", category: "Design", level: "Intermediate", pricePerHour: 40, tags: ["illustrator", "vector", "adobe"], availability: "Flexible", deliveryMode: "Online" },
  // Carol (2)
  { title: "Portrait Photography", description: "Master lighting, composition, and posing for stunning portrait photos.", category: "Photography", level: "Advanced", pricePerHour: 55, tags: ["portrait", "lighting", "composition"], availability: "Weekends", deliveryMode: "In-Person" },
  { title: "Lightroom Photo Editing", description: "Professional photo editing workflow using Adobe Lightroom Classic.", category: "Photography", level: "Intermediate", pricePerHour: 35, tags: ["lightroom", "editing", "post-processing"], availability: "Evenings", deliveryMode: "Online" },
  // David (3)
  { title: "Python for Data Science", description: "Learn pandas, NumPy, matplotlib, and scikit-learn for data analysis and ML.", category: "Data Science", level: "Intermediate", pricePerHour: 55, tags: ["python", "pandas", "machine-learning"], availability: "Evenings", deliveryMode: "Online" },
  { title: "SQL & Database Design", description: "Relational database design, complex queries, optimization, and PostgreSQL.", category: "Programming", level: "Intermediate", pricePerHour: 45, tags: ["sql", "postgresql", "database"], availability: "Weekdays", deliveryMode: "Online" },
  // Elena (4)
  { title: "Vinyasa Yoga for Beginners", description: "Foundational yoga practice – breath work, alignment, and basic flows.", category: "Fitness", level: "Beginner", pricePerHour: 30, tags: ["yoga", "vinyasa", "wellness"], availability: "Flexible", deliveryMode: "Both" },
  { title: "Meditation & Mindfulness", description: "Guided meditation techniques for stress reduction and mental clarity.", category: "Fitness", level: "Beginner", pricePerHour: 25, tags: ["meditation", "mindfulness", "stress"], availability: "Flexible", deliveryMode: "Online" },
  // Frank (5)
  { title: "SEO Strategy & Implementation", description: "Technical SEO, keyword research, content strategy, and link building.", category: "Marketing", level: "Advanced", pricePerHour: 65, tags: ["seo", "marketing", "content"], availability: "Weekdays", deliveryMode: "Online" },
  { title: "Social Media Marketing", description: "Build and execute social media strategies across Instagram, LinkedIn, and TikTok.", category: "Marketing", level: "Intermediate", pricePerHour: 40, tags: ["social-media", "instagram", "content"], availability: "Flexible", deliveryMode: "Online" },
  // Grace (6)
  { title: "Classical Piano Lessons", description: "From beginner to advanced classical piano. Technique, theory, and repertoire.", category: "Music", level: "Beginner", pricePerHour: 50, tags: ["piano", "classical", "music-theory"], availability: "Weekdays", deliveryMode: "Both" },
  { title: "Music Theory Fundamentals", description: "Understand scales, chords, harmony, and composition basics.", category: "Music", level: "Beginner", pricePerHour: 35, tags: ["theory", "harmony", "composition"], availability: "Evenings", deliveryMode: "Online" },
  // Hiro (7)
  { title: "Sushi Making Masterclass", description: "Learn traditional sushi techniques – rice preparation, knife skills, and nigiri/maki.", category: "Cooking", level: "Intermediate", pricePerHour: 55, tags: ["sushi", "japanese", "cooking"], availability: "Weekends", deliveryMode: "In-Person" },
  { title: "Ramen from Scratch", description: "Authentic ramen – broth, noodles, toppings, and tare from scratch.", category: "Cooking", level: "Advanced", pricePerHour: 60, tags: ["ramen", "japanese", "broth"], availability: "Weekends", deliveryMode: "In-Person" },
  // Isabel (8)
  { title: "Spanish Conversation Practice", description: "Improve fluency through structured conversation, idioms, and cultural context.", category: "Language", level: "Intermediate", pricePerHour: 30, tags: ["spanish", "conversation", "fluency"], availability: "Flexible", deliveryMode: "Online" },
  { title: "English-Spanish Translation", description: "Professional translation techniques for documents, marketing, and literature.", category: "Language", level: "Advanced", pricePerHour: 50, tags: ["translation", "spanish", "english"], availability: "Weekdays", deliveryMode: "Online" },
  // Jake (9)
  { title: "Strength Training Program Design", description: "Custom workout programming – progressive overload, periodization, and form.", category: "Fitness", level: "Intermediate", pricePerHour: 45, tags: ["strength", "workout", "programming"], availability: "Flexible", deliveryMode: "Both" },
  { title: "Nutrition & Meal Planning", description: "Science-based nutrition planning for fitness goals – macros, meal prep, and supplements.", category: "Fitness", level: "Beginner", pricePerHour: 35, tags: ["nutrition", "meal-prep", "macros"], availability: "Evenings", deliveryMode: "Online" },
  // Karen (10)
  { title: "Personal Finance Basics", description: "Budgeting, saving, investing fundamentals, and retirement planning.", category: "Finance", level: "Beginner", pricePerHour: 40, tags: ["finance", "budgeting", "investing"], availability: "Evenings", deliveryMode: "Online" },
  { title: "Investment Portfolio Strategy", description: "Asset allocation, diversification, and portfolio rebalancing strategies.", category: "Finance", level: "Advanced", pricePerHour: 70, tags: ["investing", "portfolio", "stocks"], availability: "Weekdays", deliveryMode: "Online" },
  // Leo (11)
  { title: "React Native Mobile Development", description: "Build cross-platform mobile apps with React Native and Expo.", category: "Programming", level: "Intermediate", pricePerHour: 55, tags: ["react-native", "mobile", "expo"], availability: "Evenings", deliveryMode: "Online" },
  { title: "Flutter App Development", description: "Dart and Flutter for building beautiful, natively compiled mobile apps.", category: "Programming", level: "Intermediate", pricePerHour: 50, tags: ["flutter", "dart", "mobile"], availability: "Weekends", deliveryMode: "Online" },
  // Maya (12)
  { title: "UX Research Methods", description: "User interviews, usability testing, surveys, and research synthesis.", category: "Design", level: "Advanced", pricePerHour: 60, tags: ["ux-research", "usability", "interviews"], availability: "Weekdays", deliveryMode: "Online" },
  { title: "Figma UI Design", description: "Design responsive interfaces in Figma – components, auto-layout, and prototyping.", category: "Design", level: "Intermediate", pricePerHour: 45, tags: ["figma", "ui", "prototyping"], availability: "Flexible", deliveryMode: "Online" },
  // Nathan (13)
  { title: "Video Production Basics", description: "Camera operation, lighting setups, and shot composition for video.", category: "Photography", level: "Beginner", pricePerHour: 40, tags: ["video", "camera", "production"], availability: "Weekends", deliveryMode: "In-Person" },
  { title: "YouTube Channel Growth", description: "Content strategy, thumbnails, SEO, and audience building on YouTube.", category: "Marketing", level: "Intermediate", pricePerHour: 45, tags: ["youtube", "content", "growth"], availability: "Evenings", deliveryMode: "Online" },
  // Olivia (14)
  { title: "Creative Writing Workshop", description: "Fiction writing craft – character, plot, dialogue, and revision techniques.", category: "Writing", level: "Intermediate", pricePerHour: 40, tags: ["fiction", "creative-writing", "craft"], availability: "Evenings", deliveryMode: "Online" },
  { title: "Copywriting for Brands", description: "Write compelling copy for websites, ads, emails, and social media.", category: "Writing", level: "Advanced", pricePerHour: 55, tags: ["copywriting", "marketing", "brand-voice"], availability: "Weekdays", deliveryMode: "Online" },
  // Priya (15)
  { title: "Ethical Hacking Fundamentals", description: "Penetration testing, vulnerability assessment, and security tools (Kali, Burp Suite).", category: "Programming", level: "Advanced", pricePerHour: 65, tags: ["security", "pentesting", "hacking"], availability: "Evenings", deliveryMode: "Online" },
  { title: "Network Security Basics", description: "Firewalls, VPNs, IDS/IPS, and network security architecture.", category: "Programming", level: "Intermediate", pricePerHour: 50, tags: ["network", "security", "firewall"], availability: "Weekdays", deliveryMode: "Online" },
  // Quinn (16)
  { title: "Acoustic Guitar for Beginners", description: "Learn chords, strumming patterns, and your first songs on acoustic guitar.", category: "Music", level: "Beginner", pricePerHour: 35, tags: ["guitar", "acoustic", "beginner"], availability: "Flexible", deliveryMode: "Both" },
  { title: "Fingerstyle Guitar Technique", description: "Travis picking, fingerstyle arrangements, and folk/blues patterns.", category: "Music", level: "Advanced", pricePerHour: 50, tags: ["fingerstyle", "guitar", "folk"], availability: "Evenings", deliveryMode: "Both" },
  // Rosa (17)
  { title: "Spanish for Travel", description: "Essential Spanish for travelers – ordering food, directions, and conversations.", category: "Language", level: "Beginner", pricePerHour: 25, tags: ["spanish", "travel", "beginner"], availability: "Flexible", deliveryMode: "Online" },
  { title: "Portuguese Conversation", description: "Brazilian Portuguese practice – pronunciation, slang, and daily conversation.", category: "Language", level: "Intermediate", pricePerHour: 30, tags: ["portuguese", "brazilian", "conversation"], availability: "Evenings", deliveryMode: "Online" },
  // Sam (18)
  { title: "QuickBooks for Small Business", description: "Set up and manage your business finances with QuickBooks Online.", category: "Finance", level: "Beginner", pricePerHour: 40, tags: ["quickbooks", "accounting", "business"], availability: "Weekdays", deliveryMode: "Online" },
  { title: "Tax Preparation Basics", description: "Understand deductions, credits, and filing strategies for individuals.", category: "Finance", level: "Intermediate", pricePerHour: 45, tags: ["tax", "filing", "deductions"], availability: "Evenings", deliveryMode: "Online" },
  // Tanya (19)
  { title: "Watercolor Painting Basics", description: "Learn wet-on-wet, dry brush, and layering techniques in watercolor.", category: "Design", level: "Beginner", pricePerHour: 35, tags: ["watercolor", "painting", "art"], availability: "Weekends", deliveryMode: "Both" },
  { title: "Botanical Illustration", description: "Scientific and artistic plant illustration with watercolor and ink.", category: "Design", level: "Advanced", pricePerHour: 50, isExchangeOnly: true, exchangeSkills: ["Digital Art", "Procreate"], tags: ["botanical", "illustration", "plants"], availability: "Weekends", deliveryMode: "In-Person" },
];

// Map: skillsData index → user index
const skillOwnerMap = [
  0, 0,   // Alice
  1, 1,   // Bob
  2, 2,   // Carol
  3, 3,   // David
  4, 4,   // Elena
  5, 5,   // Frank
  6, 6,   // Grace
  7, 7,   // Hiro
  8, 8,   // Isabel
  9, 9,   // Jake
  10, 10, // Karen
  11, 11, // Leo
  12, 12, // Maya
  13, 13, // Nathan
  14, 14, // Olivia
  15, 15, // Priya
  16, 16, // Quinn
  17, 17, // Rosa
  18, 18, // Sam
  19, 19, // Tanya
];

// Transactions: [requesterIdx, providerIdx, skillIdx, type, status, duration, scheduledDayOffset]
const transactionsData = [
  [3, 0, 0, "paid", "completed", 2, -30],
  [1, 0, 1, "paid", "completed", 1.5, -25],
  [5, 0, 0, "paid", "in_progress", 1, -5],
  [0, 1, 2, "exchange", "completed", 2, -20],
  [12, 1, 3, "paid", "completed", 1, -15],
  [0, 2, 4, "paid", "completed", 1.5, -18],
  [7, 2, 5, "paid", "accepted", 1, -3],
  [1, 3, 6, "paid", "completed", 2, -22],
  [5, 3, 7, "paid", "in_progress", 1.5, -7],
  [0, 4, 8, "exchange", "completed", 1, -28],
  [9, 4, 9, "paid", "completed", 1, -12],
  [3, 5, 10, "paid", "completed", 1.5, -19],
  [14, 5, 11, "paid", "pending", 1, -1],
  [16, 6, 12, "paid", "completed", 1, -14],
  [8, 6, 13, "exchange", "completed", 1.5, -10],
  [4, 7, 14, "paid", "completed", 2, -26],
  [0, 7, 15, "paid", "accepted", 1.5, -2],
  [17, 8, 16, "exchange", "completed", 1, -21],
  [5, 8, 17, "paid", "in_progress", 2, -6],
  [4, 9, 18, "paid", "completed", 1, -17],
  [3, 9, 19, "paid", "completed", 1, -13],
  [8, 10, 20, "paid", "completed", 1.5, -24],
  [15, 10, 21, "paid", "pending", 1, -1],
  [0, 11, 22, "paid", "completed", 2, -16],
  [3, 11, 23, "paid", "accepted", 1.5, -4],
  [1, 12, 24, "paid", "completed", 1, -11],
  [5, 12, 25, "exchange", "completed", 1.5, -9],
  [2, 13, 26, "paid", "completed", 1, -23],
  [7, 13, 27, "paid", "in_progress", 1, -8],
  [3, 14, 28, "paid", "completed", 2, -27],
  [12, 14, 29, "paid", "pending", 1, -2],
  [0, 15, 30, "paid", "completed", 1.5, -20],
  [11, 15, 31, "paid", "accepted", 1, -3],
  [6, 16, 32, "exchange", "completed", 1, -15],
  [9, 16, 33, "paid", "completed", 1.5, -10],
  [8, 17, 34, "paid", "completed", 1, -29],
  [14, 17, 35, "paid", "in_progress", 1, -6],
  [10, 18, 36, "paid", "completed", 1, -18],
  [15, 18, 37, "paid", "pending", 1.5, -1],
  [2, 19, 38, "paid", "completed", 2, -22],
  [6, 19, 39, "exchange", "completed", 1, -12],
];

// ─── Seed Function ───────────────────────────────────────────────────────────

const seedDB = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB");

    // Clear existing data
    await User.deleteMany({});
    await Skill.deleteMany({});
    await Transaction.deleteMany({});
    console.log("Cleared existing data");

    // Hash a default password for all seed users
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash("password123", salt);

    // Create users
    const userDocs = usersData.map((u) => ({
      ...u,
      password: hashedPassword,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(u.name)}`,
    }));

    const users = await User.insertMany(userDocs);
    console.log(`Seeded ${users.length} users`);

    // Create skills with owner references
    const skillDocs = skillsData.map((s, i) => ({
      ...s,
      owner: users[skillOwnerMap[i]]._id,
    }));

    const skills = await Skill.insertMany(skillDocs);
    console.log(`Seeded ${skills.length} skills`);

    // Update users' skillsOffered
    for (let i = 0; i < skills.length; i++) {
      const ownerIdx = skillOwnerMap[i];
      await User.findByIdAndUpdate(users[ownerIdx]._id, {
        $push: { skillsOffered: skills[i]._id },
      });
    }
    console.log("Linked skills to users");

    // Create transactions
    const now = new Date();
    const txDocs = transactionsData.map(
      ([reqIdx, provIdx, skillIdx, type, status, duration, dayOffset]) => {
        const skill = skills[skillIdx];
        const amount =
          type === "paid" ? Math.round(skill.pricePerHour * duration * 100) : 0;
        const scheduledDate = new Date(now);
        scheduledDate.setDate(scheduledDate.getDate() + dayOffset);

        const tx = {
          requester: users[reqIdx]._id,
          provider: users[provIdx]._id,
          skill: skill._id,
          type,
          status,
          duration,
          amount,
          scheduledDate,
          paymentStatus: type === "paid" ? (status === "completed" ? "succeeded" : "pending") : "not_required",
        };

        // Add ratings for completed transactions
        if (status === "completed") {
          tx.rating = {
            fromRequester: Math.floor(Math.random() * 2) + 4, // 4 or 5
            fromProvider: Math.floor(Math.random() * 2) + 4,
          };
          tx.review = {
            fromRequester: "Great session! Learned a lot.",
            fromProvider: "Wonderful student, very engaged.",
          };
        }

        if (type === "exchange") {
          tx.exchangeSkillOffered = usersData[reqIdx].skillsWanted[0] || "General Skills";
        }

        return tx;
      }
    );

    const transactions = await Transaction.insertMany(txDocs);
    console.log(`Seeded ${transactions.length} transactions`);

    const totalRecords = users.length + skills.length + transactions.length;
    console.log(`\n✅ Seeding complete! Total records: ${totalRecords}`);
    console.log(`   Users:        ${users.length}`);
    console.log(`   Skills:       ${skills.length}`);
    console.log(`   Transactions: ${transactions.length}`);

    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error("Seeding error:", err);
    await mongoose.connection.close();
    process.exit(1);
  }
};

seedDB();
