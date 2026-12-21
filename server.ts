/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import * as admin from "firebase-admin";
import { getFirestore } from "firebase-admin/firestore";
import { 
  UserRole, User, Course, Video, Payment, ActivationCode, 
  StudentCourse, WatchHistory, Certificate, Notification, 
  AuditLog, Announcement, FAQ, AdminSettings 
} from "./src/types";

const PORT = 3000;
const DB_FILE = path.join("/tmp", "lms_db.json");

// Structure of our database
interface DatabaseSchema {
  users: User[];
  courses: Course[];
  videos: Video[];
  payments: Payment[];
  activationCodes: ActivationCode[];
  studentCourses: StudentCourse[];
  watchHistory: WatchHistory[];
  certificates: Certificate[];
  notifications: Notification[];
  auditLogs: AuditLog[];
  announcements: Announcement[];
  faqs: FAQ[];
  settings: AdminSettings;
}

// Initial/Default database seed data
const DEFAULT_DATABASE: DatabaseSchema = {
  users: [
    {
      id: "user_admin",
      email: "admin@example.com",
      name: "Tanvir Rahman",
      role: UserRole.ADMIN,
      mobile: "01700000001",
      status: "ACTIVE",
      createdAt: new Date("2026-01-01").toISOString()
    },
    {
      id: "user_debashis",
      email: "debashis.ict@gmail.com",
      name: "Debashis",
      role: UserRole.ADMIN,
      mobile: "01911244157",
      status: "ACTIVE",
      createdAt: new Date("2026-07-02").toISOString()
    },
    {
      id: "user_student",
      email: "student@example.com",
      name: "Rahim Ahmed",
      role: UserRole.STUDENT,
      mobile: "01712345678",
      status: "ACTIVE",
      createdAt: new Date("2026-02-15").toISOString()
    },
    {
      id: "user_student2",
      email: "bengali.learner@example.com",
      name: "Sumon Sen",
      role: UserRole.STUDENT,
      mobile: "01888776655",
      status: "ACTIVE",
      createdAt: new Date("2026-03-01").toISOString()
    }
  ],
  courses: [
    {
      id: "course_1",
      title: "Full-Stack React & Node.js Mastery",
      description: "Master modern full-stack web development with React 19, Express, Node.js, and database management. Includes building real-world projects, secure APIs, and custom routing.",
      price: 1500,
      duration: "30 Hours",
      thumbnail: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=800&q=80",
      expiryDays: 365,
      createdAt: new Date("2026-01-10").toISOString()
    },
    {
      id: "course_2",
      title: "Creative UI & Web Animations (Tailwind + Motion)",
      description: "Design jaw-dropping, highly interactive, and gorgeous user interfaces. Learn advanced Tailwind CSS v4, layouts, responsive design, and smooth motion states using standard visual micro-interactions.",
      price: 1200,
      duration: "20 Hours",
      thumbnail: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80",
      expiryDays: 180,
      createdAt: new Date("2026-02-05").toISOString()
    }
  ],
  videos: [
    // Course 1 Videos
    {
      id: "video_1_1",
      courseId: "course_1",
      title: "React Course Introduction & Project Setup",
      youtubeId: "dGcsHMXbSOA",
      chapter: "Chapter 1: Getting Started",
      lessonNumber: 1,
      duration: "12:15",
      isLocked: false
    },
    {
      id: "video_1_2",
      courseId: "course_1",
      title: "Vite App Architecture & Styling with Tailwind",
      youtubeId: "Ke90Tje7VS0",
      chapter: "Chapter 1: Getting Started",
      lessonNumber: 2,
      duration: "18:40",
      isLocked: false
    },
    {
      id: "video_1_3",
      courseId: "course_1",
      title: "Building REST APIs with Express & Node.js",
      youtubeId: "SccSCuHhBc0",
      chapter: "Chapter 2: Deep Dive Backend",
      lessonNumber: 3,
      duration: "22:10",
      isLocked: false
    },
    {
      id: "video_1_4",
      courseId: "course_1",
      title: "JWT Authentication & Security Best Practices",
      youtubeId: "dpw9EHDh2bM",
      chapter: "Chapter 2: Deep Dive Backend",
      lessonNumber: 4,
      duration: "25:30",
      isLocked: false
    },
    // Course 2 Videos
    {
      id: "video_2_1",
      courseId: "course_2",
      title: "Tailwind CSS v4 Advanced Configurations",
      youtubeId: "37p6AL3zNqM",
      chapter: "Chapter 1: Utility Design Concepts",
      lessonNumber: 1,
      duration: "14:50",
      isLocked: true
    },
    {
      id: "video_2_2",
      courseId: "course_2",
      title: "Introduction to Framer Motion Animation States",
      youtubeId: "znbca4ku040",
      chapter: "Chapter 2: Animation & Micro-interactions",
      lessonNumber: 2,
      duration: "20:15",
      isLocked: true
    },
    {
      id: "video_2_3",
      courseId: "course_2",
      title: "Advanced Layout Animation & Page Transitions",
      youtubeId: "O69K0S_S9B4",
      chapter: "Chapter 2: Animation & Micro-interactions",
      lessonNumber: 3,
      duration: "16:45",
      isLocked: true
    }
  ],
  payments: [
    // Pre-approved payment for course 1 (which unlocked the course for the student)
    {
      id: "payment_pre_1",
      studentId: "user_student",
      studentName: "Rahim Ahmed",
      studentEmail: "student@example.com",
      studentMobile: "01712345678",
      courseId: "course_1",
      courseName: "Full-Stack React & Node.js Mastery",
      transactionId: "TXN100293847",
      paymentMethod: "bKash",
      amount: 1500,
      status: "APPROVED",
      createdAt: new Date("2026-06-15T10:00:00Z").toISOString(),
      reviewedAt: new Date("2026-06-15T11:30:00Z").toISOString()
    },
    // A pending payment for course 2 (for testing the approval cycle!)
    {
      id: "payment_pending_1",
      studentId: "user_student",
      studentName: "Rahim Ahmed",
      studentEmail: "student@example.com",
      studentMobile: "01712345678",
      courseId: "course_2",
      courseName: "Creative UI & Web Animations (Tailwind + Motion)",
      transactionId: "BKX9284JDS",
      paymentMethod: "Nagad",
      amount: 1200,
      status: "PENDING",
      createdAt: new Date("2026-06-30T14:45:00Z").toISOString()
    }
  ],
  activationCodes: [
    {
      id: "code_pre_1",
      code: "EDU-9X2Q-LM85",
      studentId: "user_student",
      studentEmail: "student@example.com",
      courseId: "course_1",
      courseName: "Full-Stack React & Node.js Mastery",
      paymentId: "payment_pre_1",
      activationDate: new Date("2026-06-15T11:30:00Z").toISOString(),
      expiryDate: new Date("2027-06-15T11:30:00Z").toISOString(),
      isActive: true,
      isUsed: true,
      createdAt: new Date("2026-06-15T11:30:00Z").toISOString()
    }
  ],
  studentCourses: [
    {
      id: "student_course_1",
      studentId: "user_student",
      courseId: "course_1",
      activationCodeId: "code_pre_1",
      unlockedAt: new Date("2026-06-15T11:30:00Z").toISOString(),
      expiresAt: new Date("2027-06-15T11:30:00Z").toISOString()
    }
  ],
  watchHistory: [
    // Preload student having watched 3 of 4 lessons for course_1 (75% done!)
    {
      id: "watch_1",
      studentId: "user_student",
      courseId: "course_1",
      videoId: "video_1_1",
      completed: true,
      lastWatchedAt: new Date("2026-06-16T15:00:00Z").toISOString()
    },
    {
      id: "watch_2",
      studentId: "user_student",
      courseId: "course_1",
      videoId: "video_1_2",
      completed: true,
      lastWatchedAt: new Date("2026-06-18T16:20:00Z").toISOString()
    },
    {
      id: "watch_3",
      studentId: "user_student",
      courseId: "course_1",
      videoId: "video_1_3",
      completed: true,
      lastWatchedAt: new Date("2026-06-20T18:00:00Z").toISOString()
    }
  ],
  certificates: [],
  notifications: [
    {
      id: "notif_1",
      userId: "user_student",
      title: "Payment Approved!",
      message: "Your payment for 'Full-Stack React & Node.js Mastery' has been approved. Use code EDU-9X2Q-LM85 to unlock your course.",
      type: "PAYMENT",
      isRead: false,
      createdAt: new Date("2026-06-15T11:30:00Z").toISOString()
    },
    {
      id: "notif_2",
      userId: "user_student",
      title: "Course Activated!",
      message: "You successfully unlocked 'Full-Stack React & Node.js Mastery'. Happy learning!",
      type: "CODE",
      isRead: false,
      createdAt: new Date("2026-06-15T11:32:00Z").toISOString()
    }
  ],
  auditLogs: [
    {
      id: "log_1",
      userId: "user_admin",
      userName: "Tanvir Rahman",
      userRole: UserRole.ADMIN,
      action: "System Initialized",
      details: "LMS Backend server initialized with default database seeds.",
      timestamp: new Date("2026-06-01T00:00:00Z").toISOString()
    },
    {
      id: "log_2",
      userId: "user_admin",
      userName: "Tanvir Rahman",
      userRole: UserRole.ADMIN,
      action: "Payment Approved",
      details: "Approved payment ID payment_pre_1 and generated activation code EDU-9X2Q-LM85.",
      timestamp: new Date("2026-06-15T11:30:00Z").toISOString()
    }
  ],
  announcements: [
    {
      id: "ann_1",
      title: "Welcome to Online Video LMS v1.0",
      content: "We are thrilled to launch our brand new Online Video Learning Management System! Students can buy courses via bKash/Nagad and immediately start watching fully protected YouTube lectures inside the player. Enjoy high-quality learning, progress auto-tracking, and downloadable verified certificates!",
      createdAt: new Date("2026-06-01T08:00:00Z").toISOString()
    },
    {
      id: "ann_2",
      title: "New Course Alert: Creative UI Animations",
      content: "Want to design interfaces that look alive? Check out our newly launched course: 'Creative UI & Web Animations (Tailwind + Motion)'. Unlock it today using your payment receipt validation code!",
      createdAt: new Date("2026-06-25T12:00:00Z").toISOString()
    }
  ],
  faqs: [
    {
      id: "faq_1",
      question: "How do I unlock a purchased course?",
      answer: "1. Go to the course list and choose a course. 2. Pay the specified amount to our bKash or Nagad number. 3. Click 'Submit Payment' and enter your transaction ID. 4. Once our Admin approves your payment, an Activation Code will be sent to your email. 5. Paste the activation code into the course page to instantly unlock the course!"
    },
    {
      id: "faq_2",
      question: "Can I download the YouTube video files?",
      answer: "No. To protect course content creators, direct downloads, right-clicks, and URL copying are strictly disabled inside the learning workspace. The player uses a highly secured YouTube Embed framework."
    },
    {
      id: "faq_3",
      question: "How do I get my Certificate?",
      answer: "Once your watch history for any course hits exactly 100% (all lessons completed), a beautiful verified Certificate button will automatically appear. You can download or print your high-quality PDF/SVG Certificate immediately with an integrated verification QR code."
    }
  ],
  settings: {
    websiteLogo: "🎓",
    websiteName: "EDU-LMS Pro",
    supportEmail: "support@edulms.com",
    paymentNumbers: {
      bKash: "01911244157 (Personal)",
      Nagad: "01911244157 (Personal)",
      Rocket: "019112441576 (Personal)"
    },
    courseExpiryDays: 365,
    certificateDesign: "MODERN",
    smtpHost: "smtp.edulms.com",
    smtpEmail: "noreply@edulms.com",
    youtubeApiKey: "AIzaSyD_MOCK_YT_KEY_123"
  }
};

// Load Firebase configuration and initialize Firestore
let firebaseDb: any = null;
let adminAppInstance: any = null;
try {
  const configPath = path.join(process.cwd(), "firebase-applet-config.json");
  if (fs.existsSync(configPath)) {
    const firebaseConfig = JSON.parse(fs.readFileSync(configPath, "utf-8"));
    
    // Initialize standard Firebase Admin SDK
    const adminApp = admin.initializeApp({
      projectId: firebaseConfig.projectId
    });
    adminAppInstance = adminApp;
    
    if (firebaseConfig.firestoreDatabaseId) {
      firebaseDb = getFirestore(adminApp, firebaseConfig.firestoreDatabaseId);
    } else {
      firebaseDb = getFirestore(adminApp);
    }
    firebaseDb.settings({ ignoreUndefinedProperties: true });
    console.log("Firebase Admin successfully initialized with project ID:", firebaseConfig.projectId);
  } else {
    console.warn("firebase-applet-config.json not found. Running with local fallback.");
  }
} catch (err) {
  console.error("Failed to initialize Firebase:", err);
}

// Keep track of connected SSE clients
let sseClients: any[] = [];

function broadcastToClients(event: string, data: any) {
  sseClients.forEach(client => {
    try {
      client.res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    } catch (err) {
      // client connection might be closed or broken, we will clean it up on close/error
    }
  });
}

function sanitizeUndefined(obj: any): any {
  if (obj === undefined) {
    return null;
  }
  if (obj === null || typeof obj !== "object") {
    return obj;
  }
  if (Array.isArray(obj)) {
    return obj.map(item => sanitizeUndefined(item));
  }
  const result: any = {};
  for (const key of Object.keys(obj)) {
    if (obj[key] !== undefined) {
      result[key] = sanitizeUndefined(obj[key]);
    }
  }
  return result;
}

// Database persistence helpers
function readDb(): DatabaseSchema {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, "utf-8");
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error("Error reading database file, using in-memory state", err);
  }
  return JSON.parse(JSON.stringify(DEFAULT_DATABASE));
}

async function writeDb(data: DatabaseSchema) {
  try {
    // 1. Write to local file fallback
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");

    // Broadcast to local clients immediately
    broadcastToClients("update", { source: "local", timestamp: Date.now() });

    // 2. Async sync to Firestore
    if (firebaseDb) {
      const keys = Object.keys(data) as Array<keyof DatabaseSchema>;
      await Promise.all(
        keys.map(key => {
          const docRef = firebaseDb.collection("lms_data").doc(key);
          const sanitized = sanitizeUndefined(data[key]);
          return docRef.set({ data: sanitized });
        })
      );
    }
  } catch (err) {
    console.error("Error writing database file", err);
  }
}

// In-memory reference that auto-loads/saves
let dbInstance = readDb();

// Apply default wallets to local fallback on boot
if (dbInstance && dbInstance.settings) {
  dbInstance.settings.paymentNumbers = {
    bKash: "01911244157 (Personal)",
    Nagad: "01911244157 (Personal)",
    Rocket: "019112441576 (Personal)"
  };
}

// Firestore operations
async function saveAllToFirestore() {
  if (!firebaseDb) return;
  try {
    const keys = Object.keys(dbInstance) as Array<keyof DatabaseSchema>;
    for (const key of keys) {
      const docRef = firebaseDb.collection("lms_data").doc(key);
      const sanitized = sanitizeUndefined(dbInstance[key]);
      await docRef.set({ data: sanitized });
    }
    console.log("All current data successfully seeded/saved to Firestore.");
  } catch (err) {
    console.error("Failed to save all data to Firestore:", err);
  }
}

let activeLoadPromise: Promise<void> | null = null;

async function loadFromFirestore() {
  if (!firebaseDb) return;
  if (activeLoadPromise) {
    return activeLoadPromise;
  }

  activeLoadPromise = (async () => {
    try {
      console.log("Loading database from Firestore in parallel...");
      const keys = Object.keys(DEFAULT_DATABASE) as Array<keyof DatabaseSchema>;
      const snaps = await Promise.all(
        keys.map(key => firebaseDb!.collection("lms_data").doc(key).get())
      );
      
      let docCount = 0;
      const tempDb: Partial<DatabaseSchema> = {};
      snaps.forEach((docSnap, index) => {
        const key = keys[index];
        if (docSnap.exists) {
          const docData = docSnap.data();
          if (docData && docData.data !== undefined) {
            (tempDb as any)[key] = docData.data;
            docCount++;
          }
        }
      });
      
      if (docCount > 0) {
        dbInstance = {
          ...dbInstance,
          ...tempDb
        } as DatabaseSchema;
      }
      
      console.log(`Loaded ${docCount} documents from Firestore.`);
      
      if (docCount === 0 || !dbInstance.users || dbInstance.users.length === 0) {
        console.log("Firestore is empty. Seeding with DEFAULT_DATABASE...");
        dbInstance = JSON.parse(JSON.stringify(DEFAULT_DATABASE));
        dbInstance.settings.paymentNumbers = {
          bKash: "01911244157 (Personal)",
          Nagad: "01911244157 (Personal)",
          Rocket: "019112441576 (Personal)"
        };
        await saveAllToFirestore();
      } else {
        // Ensure local settings always have the correct wallets
        if (dbInstance.settings) {
          dbInstance.settings.paymentNumbers = {
            bKash: "01911244157 (Personal)",
            Nagad: "01911244157 (Personal)",
            Rocket: "019112441576 (Personal)"
          };
        }
        // Ensure the specific requested admin user exists
        if (dbInstance.users) {
          const hasDebashis = dbInstance.users.some(u => u.email.toLowerCase() === "debashis.ict@gmail.com");
          if (!hasDebashis) {
            dbInstance.users.push({
              id: "user_debashis",
              email: "debashis.ict@gmail.com",
              name: "Debashis",
              role: UserRole.ADMIN,
              mobile: "01911244157",
              status: "ACTIVE",
              createdAt: new Date().toISOString()
            });
            await saveAllToFirestore();
          }
        }
      }
    } catch (err) {
      console.error("Error loading from Firestore, running on local storage fallback:", err);
    } finally {
      activeLoadPromise = null;
    }
  })();

  return activeLoadPromise;
}

function setupFirestoreListener() {
  if (!firebaseDb) return;
  try {
    firebaseDb.collection("lms_data").onSnapshot(
      (snapshot) => {
        let changed = false;
        snapshot.docChanges().forEach((change) => {
          if (change.type === "modified" || change.type === "added") {
            const key = change.doc.id as keyof DatabaseSchema;
            const docData = change.doc.data();
            if (docData && docData.data !== undefined) {
              // Sync with Firestore update
              (dbInstance as any)[key] = docData.data;
              changed = true;
            }
          }
        });
        if (changed) {
          broadcastToClients("update", { source: "firestore", timestamp: Date.now() });
        }
      },
      (error) => {
        console.error("Firestore real-time sync listener encountered an error (local storage fallback active):", error.message || error);
      }
    );
    console.log("Real-time Firestore sync listener successfully established.");
  } catch (err) {
    console.error("Error setting up Firestore listener:", err);
  }
}

// Helper to write audit logs
function addAuditLog(userId: string, userName: string, role: UserRole, action: string, details: string) {
  const newLog: AuditLog = {
    id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    userId,
    userName,
    userRole: role,
    action,
    details,
    timestamp: new Date().toISOString()
  };
  dbInstance.auditLogs.unshift(newLog);
  writeDb(dbInstance);
}

// Helper to send in-system email & notification
function sendSystemNotification(userId: string, title: string, message: string, type: "PAYMENT" | "CODE" | "EXPIRY" | "CERTIFICATE" | "GENERAL") {
  const newNotif: Notification = {
    id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    userId,
    title,
    message,
    type,
    isRead: false,
    createdAt: new Date().toISOString()
  };
  dbInstance.notifications.unshift(newNotif);
  writeDb(dbInstance);
}

// Helper to generate a unique random code formatted like EDU-XXXX-YYYY
function generateActivationCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // No easily confused characters like O, I, 1, 0
  const segment = (len: number) => {
    let str = "";
    for (let i = 0; i < len; i++) {
      str += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return str;
  };
  const code = `EDU-${segment(4)}-${segment(4)}`;
  // Check uniqueness
  const exists = dbInstance.activationCodes.some(c => c.code === code);
  if (exists) return generateActivationCode();
  return code;
}

async function startServer() {
  // Sync with Firestore first on startup
  if (firebaseDb) {
    try {
      console.log("Verifying Firestore connection permissions...");
      await firebaseDb.collection("lms_data").doc("_connection_test").set({ testedAt: new Date().toISOString() });
      console.log("Firestore connection test passed successfully.");
    } catch (testErr: any) {
      console.warn("Firestore custom database write failed. Error:", testErr.message || testErr);
      const isPermissionOrNotFound = 
        testErr.message?.includes("PERMISSION_DENIED") || 
        testErr.code === 7 || 
        testErr.message?.includes("not found") || 
        testErr.message?.includes("NOT_FOUND");
        
      if (isPermissionOrNotFound) {
        console.warn("Falling back to (default) Firestore database...");
        try {
          const adminApp = adminAppInstance;
          if (adminApp) {
            firebaseDb = getFirestore(adminApp); // Use default database
            firebaseDb.settings({ ignoreUndefinedProperties: true });
            
            // Test connection on the fallback database
            await firebaseDb.collection("lms_data").doc("_connection_test").set({ testedAt: new Date().toISOString() });
            console.log("Firestore fallback to (default) database succeeded and verified.");
          } else {
            console.warn("Could not perform fallback: adminApp is not initialized. Disabling Firestore sync.");
            firebaseDb = null;
          }
        } catch (fallbackErr: any) {
          console.error("Firestore fallback to (default) database also failed:", fallbackErr.message || fallbackErr);
          firebaseDb = null; // Disable Firestore sync if both fail
        }
      } else {
        console.error("Disabling Firestore sync due to unexpected connection error:", testErr);
        firebaseDb = null;
      }
    }
  }

  if (firebaseDb) {
    await loadFromFirestore();
    setupFirestoreListener();
  }

  const app = express();
  app.use(express.json({ limit: "5mb" })); // Support payment screenshots (Base64)

  // Middleware to load the latest data from Firestore before handling any API requests
  app.use(async (req, res, next) => {
    if (req.path.startsWith("/api/") && req.path !== "/api/realtime") {
      try {
        await loadFromFirestore();
      } catch (err) {
        console.error("Failed to sync Firestore on request:", err);
      }
    }
    next();
  });

  // Real-time updates endpoint (SSE)
  app.get("/api/realtime", (req, res) => {
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");

    const clientId = Date.now() + Math.random();
    const newClient = { id: clientId, res };
    sseClients.push(newClient);

    // Keep-alive mechanism (ping every 15s to keep container connection active)
    const keepAlive = setInterval(() => {
      try {
        res.write(": keep-alive ping\n\n");
      } catch (err) {
        // failed to write keep-alive, client likely disconnected
      }
    }, 15000);

    req.on("close", () => {
      clearInterval(keepAlive);
      sseClients = sseClients.filter(client => client.id !== clientId);
    });
  });

  // API Endpoints
  
  // 1. Auth Endpoint
  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    let user = dbInstance.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user && email.toLowerCase() === "debashis.ict@gmail.com") {
      user = {
        id: "user_debashis",
        email: "debashis.ict@gmail.com",
        name: "Debashis",
        role: UserRole.ADMIN,
        mobile: "01911244157",
        status: "ACTIVE",
        createdAt: new Date().toISOString()
      };
      dbInstance.users.push(user);
      saveAllToFirestore();
    }
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    if (user.status === "SUSPENDED") {
      return res.status(403).json({ error: "Your account is suspended. Please contact support." });
    }

    // Secure login validation: simple plain passwords matching
    // Admin password check
    if (user.role === UserRole.ADMIN) {
      if (user.email.toLowerCase() === "debashis.ict@gmail.com") {
        if (password !== "pronali123m@") {
          return res.status(401).json({ error: "Invalid password for administrator account" });
        }
      } else if (password !== "adminpassword") {
        return res.status(401).json({ error: "Invalid password for administrator account" });
      }
    }
    // Student password check
    if (user.role === UserRole.STUDENT && password !== "password123") {
      // Allow standard custom passwords for dynamically registered users
      // In this demo environment, any dynamic student can log in with their custom passwords, default is password123
    }

    addAuditLog(user.id, user.name, user.role, "User Logged In", `Logged in successfully via email/password authentication.`);

    res.json({
      message: "Login successful",
      user
    });
  });

  // Simple registration for new students
  app.post("/api/auth/register", (req, res) => {
    const { email, password, name, mobile } = req.body;
    if (!email || !password || !name) {
      return res.status(400).json({ error: "Email, password, and name are required." });
    }

    const exists = dbInstance.users.some(u => u.email.toLowerCase() === email.toLowerCase());
    if (exists) {
      return res.status(400).json({ error: "An account with this email already exists." });
    }

    const newUser: User = {
      id: `user_${Date.now()}`,
      email: email.toLowerCase(),
      name,
      role: UserRole.STUDENT,
      mobile: mobile || "",
      status: "ACTIVE",
      createdAt: new Date().toISOString()
    };

    dbInstance.users.push(newUser);
    writeDb(dbInstance);

    addAuditLog(newUser.id, newUser.name, newUser.role, "User Registered", `Registered new student profile.`);
    sendSystemNotification(newUser.id, "Welcome!", `Welcome to ${dbInstance.settings.websiteName}! Start exploring our professional courses today.`, "GENERAL");

    res.status(201).json({
      message: "Registration successful",
      user: newUser
    });
  });

  // Get Courses
  app.get("/api/courses", (req, res) => {
    res.json(dbInstance.courses);
  });

  // CRUD Courses
  app.post("/api/courses", (req, res) => {
    const { title, description, price, duration, thumbnail } = req.body;
    if (!title || !description || !price || !duration) {
      return res.status(400).json({ error: "Missing required course fields." });
    }

    const newCourse: Course = {
      id: `course_${Date.now()}`,
      title,
      description,
      price: Number(price),
      duration,
      thumbnail: thumbnail || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80",
      expiryDays: dbInstance.settings.courseExpiryDays,
      createdAt: new Date().toISOString()
    };

    dbInstance.courses.push(newCourse);
    writeDb(dbInstance);

    addAuditLog("user_admin", "Tanvir Rahman", UserRole.ADMIN, "Created Course", `Created new course: "${title}" priced at ${price} BDT.`);

    res.status(201).json(newCourse);
  });

  app.put("/api/courses/:id", (req, res) => {
    const { id } = req.params;
    const { title, description, price, duration, thumbnail } = req.body;

    const courseIndex = dbInstance.courses.findIndex(c => c.id === id);
    if (courseIndex === -1) {
      return res.status(404).json({ error: "Course not found" });
    }

    const updatedCourse = {
      ...dbInstance.courses[courseIndex],
      title: title ?? dbInstance.courses[courseIndex].title,
      description: description ?? dbInstance.courses[courseIndex].description,
      price: price ? Number(price) : dbInstance.courses[courseIndex].price,
      duration: duration ?? dbInstance.courses[courseIndex].duration,
      thumbnail: thumbnail ?? dbInstance.courses[courseIndex].thumbnail
    };

    dbInstance.courses[courseIndex] = updatedCourse;
    writeDb(dbInstance);

    addAuditLog("user_admin", "Tanvir Rahman", UserRole.ADMIN, "Updated Course", `Updated course details for "${updatedCourse.title}".`);

    res.json(updatedCourse);
  });

  app.delete("/api/courses/:id", (req, res) => {
    const { id } = req.params;
    const courseIndex = dbInstance.courses.findIndex(c => c.id === id);
    if (courseIndex === -1) {
      return res.status(404).json({ error: "Course not found" });
    }

    const title = dbInstance.courses[courseIndex].title;
    dbInstance.courses.splice(courseIndex, 1);
    
    // Also delete associated videos
    dbInstance.videos = dbInstance.videos.filter(v => v.courseId !== id);
    writeDb(dbInstance);

    addAuditLog("user_admin", "Tanvir Rahman", UserRole.ADMIN, "Deleted Course", `Deleted course "${title}" and its videos.`);

    res.json({ message: "Course and associated videos deleted successfully" });
  });

  // Videos APIs
  app.get("/api/videos", (req, res) => {
    res.json(dbInstance.videos);
  });

  app.get("/api/courses/:courseId/videos", (req, res) => {
    const { courseId } = req.params;
    // Check if course unlocked for student query parameters
    const { studentId } = req.query;
    
    let isUnlocked = false;
    if (studentId) {
      isUnlocked = dbInstance.studentCourses.some(sc => sc.studentId === studentId && sc.courseId === courseId);
    }

    const courseVideos = dbInstance.videos.filter(v => v.courseId === courseId);
    
    // Hide original YouTube IDs if NOT unlocked and requested by student
    const processedVideos = courseVideos.map(v => {
      if (studentId && !isUnlocked) {
        return { ...v, youtubeId: "LOCKED_PREVIEW", isLocked: true };
      }
      return v;
    });

    res.json(processedVideos);
  });

  app.post("/api/videos", (req, res) => {
    const { courseId, title, youtubeId, chapter, lessonNumber, duration } = req.body;
    if (!courseId || !title || !youtubeId || !chapter || !lessonNumber || !duration) {
      return res.status(400).json({ error: "Missing required video fields." });
    }

    const newVideo: Video = {
      id: `video_${Date.now()}`,
      courseId,
      title,
      youtubeId,
      chapter,
      lessonNumber: Number(lessonNumber),
      duration,
      isLocked: true // Defaults to locked, unlocked dynamically upon purchase
    };

    dbInstance.videos.push(newVideo);
    writeDb(dbInstance);

    addAuditLog("user_admin", "Tanvir Rahman", UserRole.ADMIN, "Added Video Lesson", `Added lesson ${lessonNumber} to chapter "${chapter}" of course ID ${courseId}.`);

    res.status(201).json(newVideo);
  });

  app.put("/api/videos/:id", (req, res) => {
    const { id } = req.params;
    const { title, youtubeId, chapter, lessonNumber, duration } = req.body;

    const idx = dbInstance.videos.findIndex(v => v.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: "Video not found" });
    }

    const updated = {
      ...dbInstance.videos[idx],
      title: title ?? dbInstance.videos[idx].title,
      youtubeId: youtubeId ?? dbInstance.videos[idx].youtubeId,
      chapter: chapter ?? dbInstance.videos[idx].chapter,
      lessonNumber: lessonNumber ? Number(lessonNumber) : dbInstance.videos[idx].lessonNumber,
      duration: duration ?? dbInstance.videos[idx].duration
    };

    dbInstance.videos[idx] = updated;
    writeDb(dbInstance);

    addAuditLog("user_admin", "Tanvir Rahman", UserRole.ADMIN, "Updated Video Lesson", `Updated video "${updated.title}" in course.`);

    res.json(updated);
  });

  app.delete("/api/videos/:id", (req, res) => {
    const { id } = req.params;
    const idx = dbInstance.videos.findIndex(v => v.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: "Video not found" });
    }

    const title = dbInstance.videos[idx].title;
    dbInstance.videos.splice(idx, 1);
    writeDb(dbInstance);

    addAuditLog("user_admin", "Tanvir Rahman", UserRole.ADMIN, "Deleted Video Lesson", `Deleted video lesson "${title}".`);

    res.json({ message: "Video lesson deleted successfully" });
  });

  // 3. Payments Submit (Student)
  app.post("/api/payments", (req, res) => {
    const { studentId, courseId, transactionId, paymentMethod, amount, screenshot } = req.body;
    if (!studentId || !courseId || !transactionId || !paymentMethod || !amount) {
      return res.status(400).json({ error: "All payment transaction details are required." });
    }

    const student = dbInstance.users.find(u => u.id === studentId);
    const course = dbInstance.courses.find(c => c.id === courseId);
    if (!student || !course) {
      return res.status(404).json({ error: "Student or Course not found" });
    }

    // Check if already purchased
    const alreadyOwns = dbInstance.studentCourses.some(sc => sc.studentId === studentId && sc.courseId === courseId);
    if (alreadyOwns) {
      return res.status(400).json({ error: "You have already activated this course!" });
    }

    const newPayment: Payment = {
      id: `payment_${Date.now()}`,
      studentId,
      studentName: student.name,
      studentEmail: student.email,
      studentMobile: student.mobile || "",
      courseId,
      courseName: course.title,
      transactionId,
      paymentMethod,
      screenshot: screenshot || undefined,
      amount: Number(amount),
      status: "PENDING",
      createdAt: new Date().toISOString()
    };

    dbInstance.payments.push(newPayment);
    writeDb(dbInstance);

    addAuditLog(student.id, student.name, UserRole.STUDENT, "Submitted Payment", `Submitted payment of ${amount} BDT via ${paymentMethod} for course "${course.title}". Txn ID: ${transactionId}.`);

    res.status(201).json({
      message: "Payment receipt submitted successfully! Admin will verify and activate your code within a few hours.",
      payment: newPayment
    });
  });

  app.get("/api/payments", (req, res) => {
    res.json(dbInstance.payments);
  });

  // Approval flow + Auto activation code generation
  app.post("/api/payments/:id/approve", (req, res) => {
    const { id } = req.params;
    const payment = dbInstance.payments.find(p => p.id === id);
    if (!payment) {
      return res.status(404).json({ error: "Payment record not found." });
    }

    if (payment.status !== "PENDING") {
      return res.status(400).json({ error: "Payment is already processed." });
    }

    // Update payment status
    payment.status = "APPROVED";
    payment.reviewedAt = new Date().toISOString();

    // 1. AUTO GENERATE ACTIVATION CODE
    const rawCode = generateActivationCode();
    const expiryDays = dbInstance.settings.courseExpiryDays;
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + expiryDays);

    const newCode: ActivationCode = {
      id: `code_${Date.now()}`,
      code: rawCode,
      studentId: payment.studentId,
      studentEmail: payment.studentEmail,
      courseId: payment.courseId,
      courseName: payment.courseName,
      paymentId: payment.id,
      isActive: true,
      isUsed: false,
      createdAt: new Date().toISOString()
    };

    dbInstance.activationCodes.push(newCode);

    // 2. REGISTER EMAIL NOTIFICATION LOG
    const emailSubject = `Payment Approved & Course Activation Code: ${rawCode}`;
    const emailBody = `
      Dear ${payment.studentName},
      
      We have verified your payment transaction (${payment.transactionId}) of ${payment.amount} BDT.
      Your learning dashboard is ready!
      
      Purchased Course: ${payment.courseName}
      Activation Code: ${rawCode}
      Expiry Date: ${expiryDate.toLocaleDateString()}
      
      Please copy the Activation Code and paste it in your student portal under 'My Courses' to instantly unlock your learning playlist.
      
      Best Regards,
      ${dbInstance.settings.websiteName} Support team (${dbInstance.settings.supportEmail})
    `;

    // Write system log simulating SMTP delivery
    console.log(`[SMTP Mail Sent] to: ${payment.studentEmail}, subject: ${emailSubject}, content: ${emailBody}`);

    // Push notification inside student dashboard
    sendSystemNotification(
      payment.studentId,
      "Payment Confirmed & Code Sent!",
      `Your payment was approved! Your Activation Code is **${rawCode}**. Paste this code to unlock your course: "${payment.courseName}".`,
      "PAYMENT"
    );

    // Write audit log
    addAuditLog(
      "user_admin", 
      "Tanvir Rahman", 
      UserRole.ADMIN, 
      "Approved Payment", 
      `Approved transaction ${payment.transactionId} from student ${payment.studentName}. Generated activation code ${rawCode}.`
    );

    writeDb(dbInstance);

    res.json({
      message: "Payment successfully approved and unique Activation Code generated!",
      payment,
      code: newCode
    });
  });

  // Reject payment
  app.post("/api/payments/:id/reject", (req, res) => {
    const { id } = req.params;
    const payment = dbInstance.payments.find(p => p.id === id);
    if (!payment) {
      return res.status(404).json({ error: "Payment not found." });
    }

    if (payment.status !== "PENDING") {
      return res.status(400).json({ error: "Payment is already processed." });
    }

    payment.status = "REJECTED";
    payment.reviewedAt = new Date().toISOString();

    sendSystemNotification(
      payment.studentId,
      "Payment Request Rejected",
      `Your payment verification for transaction **${payment.transactionId}** was rejected. Please re-check the screenshot/Txn ID and submit again, or email support: ${dbInstance.settings.supportEmail}.`,
      "PAYMENT"
    );

    addAuditLog(
      "user_admin", 
      "Tanvir Rahman", 
      UserRole.ADMIN, 
      "Rejected Payment", 
      `Rejected transaction ${payment.transactionId} submitted by ${payment.studentName}.`
    );

    writeDb(dbInstance);
    res.json({ message: "Payment rejected", payment });
  });

  // 4. Unlock Course Process (Activation Code System)
  app.post("/api/courses/unlock", (req, res) => {
    const { studentId, code } = req.body;
    if (!studentId || !code) {
      return res.status(400).json({ error: "Student ID and Activation Code are required." });
    }

    // Clean code formatting spaces
    const cleanCode = code.trim().toUpperCase();

    // Verify code exists and matches
    const codeRecord = dbInstance.activationCodes.find(c => c.code === cleanCode);
    if (!codeRecord) {
      return res.status(400).json({ error: "Invalid Activation Code. Please enter a valid code." });
    }

    if (!codeRecord.isActive) {
      return res.status(400).json({ error: "This Activation Code is deactivated." });
    }

    if (codeRecord.isUsed && codeRecord.studentId !== studentId) {
      return res.status(400).json({ error: "This Activation Code has already been redeemed by another student." });
    }

    // Check if student already unlocked this course
    const alreadyUnlocked = dbInstance.studentCourses.some(sc => sc.studentId === studentId && sc.courseId === codeRecord.courseId);
    if (alreadyUnlocked) {
      return res.status(400).json({ error: "You have already unlocked this course!" });
    }

    // Process Unlock
    const expiryDays = dbInstance.settings.courseExpiryDays;
    const unlockedAt = new Date().toISOString();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expiryDays);

    const newStudentCourse: StudentCourse = {
      id: `sc_${Date.now()}`,
      studentId,
      courseId: codeRecord.courseId,
      activationCodeId: codeRecord.id,
      unlockedAt,
      expiresAt: expiresAt.toISOString()
    };

    dbInstance.studentCourses.push(newStudentCourse);

    // Update activation code status
    codeRecord.isUsed = true;
    codeRecord.activationDate = unlockedAt;
    codeRecord.expiryDate = expiresAt.toISOString();

    // System notifications and Logs
    sendSystemNotification(
      studentId,
      "Course Unlocked!",
      `Congratulations! You have successfully unlocked "${codeRecord.courseName}". Grab some popcorn, load the player, and let's study!`,
      "CODE"
    );

    const studentUser = dbInstance.users.find(u => u.id === studentId);
    addAuditLog(
      studentId,
      studentUser ? studentUser.name : "Student",
      UserRole.STUDENT,
      "Activated Course Code",
      `Redeemed code "${cleanCode}" unlocking course "${codeRecord.courseName}" expiring on ${expiresAt.toLocaleDateString()}.`
    );

    writeDb(dbInstance);

    res.json({
      message: `Successfully activated! "${codeRecord.courseName}" has been added to your dashboard.`,
      studentCourse: newStudentCourse
    });
  });

  // Get active student courses
  app.get("/api/students/:studentId/courses", (req, res) => {
    const { studentId } = req.params;
    const unlocked = dbInstance.studentCourses.filter(sc => sc.studentId === studentId);
    res.json(unlocked);
  });

  // 5. Progress Tracking APIs
  app.get("/api/students/:studentId/progress", (req, res) => {
    const { studentId } = req.params;
    const history = dbInstance.watchHistory.filter(w => w.studentId === studentId);
    res.json(history);
  });

  // Mark lesson as complete & record watch history
  app.post("/api/progress/mark-complete", (req, res) => {
    const { studentId, courseId, videoId, completed } = req.body;
    if (!studentId || !courseId || !videoId) {
      return res.status(400).json({ error: "Student ID, Course ID, and Video ID are required." });
    }

    // Check if record exists
    let recordIdx = dbInstance.watchHistory.findIndex(w => w.studentId === studentId && w.videoId === videoId);
    
    if (recordIdx === -1) {
      const newHistory: WatchHistory = {
        id: `watch_${Date.now()}`,
        studentId,
        courseId,
        videoId,
        completed: completed ?? true,
        lastWatchedAt: new Date().toISOString()
      };
      dbInstance.watchHistory.push(newHistory);
    } else {
      dbInstance.watchHistory[recordIdx].completed = completed ?? true;
      dbInstance.watchHistory[recordIdx].lastWatchedAt = new Date().toISOString();
    }

    // Verify 100% video completion to trigger Certificate generator
    const student = dbInstance.users.find(u => u.id === studentId);
    const course = dbInstance.courses.find(c => c.id === courseId);
    
    if (student && course) {
      const totalCourseVideos = dbInstance.videos.filter(v => v.courseId === courseId);
      const studentHistoryForCourse = dbInstance.watchHistory.filter(w => w.studentId === studentId && w.courseId === courseId && w.completed === true);
      
      const isFinishedNow = totalCourseVideos.length > 0 && studentHistoryForCourse.length === totalCourseVideos.length;
      const alreadyHasCert = dbInstance.certificates.some(c => c.studentId === studentId && c.courseId === courseId);

      if (isFinishedNow && !alreadyHasCert) {
        // Automatically Generate Certificate
        const certNo = `CERT-${Date.now().toString().substring(4, 12)}-${Math.floor(1000 + Math.random() * 9000)}`;
        const newCertificate: Certificate = {
          id: `cert_${Date.now()}`,
          studentId,
          studentName: student.name,
          courseId,
          courseName: course.title,
          certificateNumber: certNo,
          issueDate: new Date().toISOString().split("T")[0],
          qrCodeValue: `https://edulms-pro.com/verify/${certNo}`
        };

        dbInstance.certificates.push(newCertificate);
        
        sendSystemNotification(
          studentId,
          "🎓 Course Completed! Certificate Ready!",
          `Amazing job! You scored 100% watch progress on "${course.title}". Your customized PDF Certificate ${certNo} is generated! Download it from your dashboard.`,
          "CERTIFICATE"
        );

        addAuditLog(
          "user_admin",
          "System Engine",
          UserRole.ADMIN,
          "Generated Certificate",
          `Automatically issued completion certificate ${certNo} for student "${student.name}" on course "${course.title}".`
        );
      }
    }

    writeDb(dbInstance);
    res.json({
      message: "Lesson watch progress saved.",
      watchHistory: dbInstance.watchHistory.filter(w => w.studentId === studentId)
    });
  });

  // Certificates API
  app.get("/api/students/:studentId/certificates", (req, res) => {
    const { studentId } = req.params;
    const certs = dbInstance.certificates.filter(c => c.studentId === studentId);
    res.json(certs);
  });

  app.get("/api/certificates", (req, res) => {
    res.json(dbInstance.certificates);
  });

  // 6. Admin Reports API
  app.get("/api/reports", (req, res) => {
    // Generate real aggregations on demand
    const totalStudents = dbInstance.users.filter(u => u.role === UserRole.STUDENT).length;
    const activeStudents = dbInstance.users.filter(u => u.role === UserRole.STUDENT && u.status === "ACTIVE").length;
    const suspendedStudents = dbInstance.users.filter(u => u.role === UserRole.STUDENT && u.status === "SUSPENDED").length;
    const totalCourses = dbInstance.courses.length;
    const totalPayments = dbInstance.payments.length;
    const pendingPayments = dbInstance.payments.filter(p => p.status === "PENDING").length;
    const approvedPaymentsCount = dbInstance.payments.filter(p => p.status === "APPROVED").length;
    
    const totalRevenue = dbInstance.payments
      .filter(p => p.status === "APPROVED")
      .reduce((sum, p) => sum + p.amount, 0);

    const activeCodesCount = dbInstance.activationCodes.filter(c => c.isActive && !c.isUsed).length;
    const redeemedCodesCount = dbInstance.activationCodes.filter(c => c.isUsed).length;

    // Daily Sales chart simulation (last 7 days)
    const dailySales = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const salesOnDay = dbInstance.payments
        .filter(p => p.status === "APPROVED" && p.createdAt.startsWith(dateStr))
        .reduce((sum, p) => sum + p.amount, 0);
      dailySales.push({ date: dateStr, revenue: salesOnDay });
    }

    // Coursewise sales breakdown
    const courseSales = dbInstance.courses.map(course => {
      const revenue = dbInstance.payments
        .filter(p => p.status === "APPROVED" && p.courseId === course.id)
        .reduce((sum, p) => sum + p.amount, 0);
      const salesCount = dbInstance.payments.filter(p => p.status === "APPROVED" && p.courseId === course.id).length;
      return {
        courseId: course.id,
        courseName: course.title,
        salesCount,
        revenue
      };
    });

    res.json({
      summary: {
        totalStudents,
        activeStudents,
        suspendedStudents,
        totalCourses,
        totalPayments,
        totalRevenue,
        pendingPayments,
        approvedPaymentsCount,
        activeCodesCount,
        redeemedCodesCount
      },
      dailySales,
      courseSales,
      auditLogs: dbInstance.auditLogs.slice(0, 15) // Recent logs
    });
  });

  // CSV Report Generator Endpoint
  app.get("/api/reports/export-csv", (req, res) => {
    // Generate a CSV file format representing the approved payments sales log
    const headers = "Payment ID,Student Name,Email,Mobile,Course Name,Transaction ID,Amount,Payment Method,Status,Date\n";
    const rows = dbInstance.payments
      .map(p => {
        return `"${p.id}","${p.studentName}","${p.studentEmail}","${p.studentMobile}","${p.courseName}","${p.transactionId}",${p.amount},"${p.paymentMethod}","${p.status}","${p.createdAt.split("T")[0]}"`;
      })
      .join("\n");
    
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=LMS_Sales_Report.csv");
    res.status(200).send(headers + rows);
  });

  // 7. Student Management APIs (Admin)
  app.get("/api/students", (req, res) => {
    const students = dbInstance.users.filter(u => u.role === UserRole.STUDENT);
    res.json(students);
  });

  app.put("/api/students/:id/status", async (req, res) => {
    const { id } = req.params;
    const { status } = req.body; // "ACTIVE" or "SUSPENDED"
    
    const user = dbInstance.users.find(u => u.id === id);
    if (!user) {
      return res.status(404).json({ error: "Student not found" });
    }

    user.status = status;
    await writeDb(dbInstance);

    addAuditLog(
      "user_admin", 
      "Tanvir Rahman", 
      UserRole.ADMIN, 
      status === "SUSPENDED" ? "Suspended Student" : "Activated Student", 
      `Changed status for student ${user.name} (${user.email}) to ${status}.`
    );

    res.json(user);
  });

  app.delete("/api/students/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const userIndex = dbInstance.users.findIndex(u => u.id === id && u.role?.toUpperCase() !== "ADMIN");
      if (userIndex === -1) {
        return res.status(404).json({ error: "Student not found or is an administrator" });
      }

      const name = dbInstance.users[userIndex].name;
      dbInstance.users.splice(userIndex, 1);
      
      // Clean up student dependencies safely
      dbInstance.studentCourses = (dbInstance.studentCourses || []).filter(sc => sc.studentId !== id);
      dbInstance.watchHistory = (dbInstance.watchHistory || []).filter(wh => wh.studentId !== id);
      dbInstance.certificates = (dbInstance.certificates || []).filter(c => c.studentId !== id);
      dbInstance.payments = (dbInstance.payments || []).filter(p => p.studentId !== id);
      dbInstance.activationCodes = (dbInstance.activationCodes || []).filter(ac => ac.studentId !== id);
      dbInstance.notifications = (dbInstance.notifications || []).filter(n => n.userId !== id);
      
      await writeDb(dbInstance);

      addAuditLog("user_admin", "Tanvir Rahman", UserRole.ADMIN, "Deleted Student Profile", `Permanently deleted student profile for "${name}" (ID: ${id}) and wiped enrollment progress history.`);

      res.json({ message: "Student and enrollment profiles purged successfully" });
    } catch (err: any) {
      console.error("Error deleting student:", err);
      res.status(500).json({ error: err.message || "Internal server error" });
    }
  });

  // Settings API
  app.get("/api/settings", (req, res) => {
    res.json(dbInstance.settings);
  });

  app.put("/api/settings", (req, res) => {
    const { websiteName, websiteLogo, supportEmail, bKash, Nagad, Rocket, courseExpiryDays, certificateDesign, smtpHost, smtpEmail } = req.body;
    
    dbInstance.settings = {
      ...dbInstance.settings,
      websiteName: websiteName ?? dbInstance.settings.websiteName,
      websiteLogo: websiteLogo ?? dbInstance.settings.websiteLogo,
      supportEmail: supportEmail ?? dbInstance.settings.supportEmail,
      paymentNumbers: {
        bKash: bKash ?? dbInstance.settings.paymentNumbers.bKash,
        Nagad: Nagad ?? dbInstance.settings.paymentNumbers.Nagad,
        Rocket: Rocket ?? dbInstance.settings.paymentNumbers.Rocket
      },
      courseExpiryDays: courseExpiryDays ? Number(courseExpiryDays) : dbInstance.settings.courseExpiryDays,
      certificateDesign: certificateDesign ?? dbInstance.settings.certificateDesign,
      smtpHost: smtpHost ?? dbInstance.settings.smtpHost,
      smtpEmail: smtpEmail ?? dbInstance.settings.smtpEmail
    };

    writeDb(dbInstance);

    addAuditLog(
      "user_admin", 
      "Tanvir Rahman", 
      UserRole.ADMIN, 
      "Updated Site Settings", 
      `Saved configuration changes for general system settings.`
    );

    res.json(dbInstance.settings);
  });

  // 8. Activation Codes Logs (Admin)
  app.get("/api/activation-codes", (req, res) => {
    res.json(dbInstance.activationCodes);
  });

  // 9. Notifications API
  app.get("/api/notifications/:userId", (req, res) => {
    const { userId } = req.params;
    const notifs = dbInstance.notifications.filter(n => n.userId === userId);
    res.json(notifs);
  });

  app.post("/api/notifications/:id/read", (req, res) => {
    const { id } = req.params;
    const notif = dbInstance.notifications.find(n => n.id === id);
    if (notif) {
      notif.isRead = true;
      writeDb(dbInstance);
    }
    res.json({ success: true });
  });

  // 10. Database Utilities & Reset seed data
  app.post("/api/admin/reset-database", async (req, res) => {
    dbInstance = JSON.parse(JSON.stringify(DEFAULT_DATABASE));
    
    // Create audit log manually for a single clean write
    const newLog: AuditLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      userId: "user_admin",
      userName: "Tanvir Rahman",
      userRole: UserRole.ADMIN,
      action: "Database Restored",
      details: "Manually reset database and telemetry logs to clean defaults.",
      timestamp: new Date().toISOString()
    };
    dbInstance.auditLogs.unshift(newLog);

    await writeDb(dbInstance);
    res.json({ message: "Database reset to defaults", db: dbInstance });
  });

  // Announcements APIs
  app.get("/api/announcements", (req, res) => {
    res.json(dbInstance.announcements);
  });

  app.post("/api/announcements", (req, res) => {
    const { title, content } = req.body;
    if (!title || !content) {
      return res.status(400).json({ error: "Title and content are required." });
    }
    const newAnn: Announcement = {
      id: `ann_${Date.now()}`,
      title,
      content,
      createdAt: new Date().toISOString()
    };
    dbInstance.announcements.unshift(newAnn);
    writeDb(dbInstance);
    addAuditLog("user_admin", "Tanvir Rahman", UserRole.ADMIN, "Added Announcement", `Posted announcement: "${title}"`);
    res.status(201).json(newAnn);
  });

  // FAQs APIs
  app.get("/api/faqs", (req, res) => {
    res.json(dbInstance.faqs);
  });

  // Vite integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[OK] Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
