/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum UserRole {
  ADMIN = "ADMIN",
  STUDENT = "STUDENT"
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  mobile?: string;
  status: "ACTIVE" | "SUSPENDED";
  createdAt: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  price: number; // in BDT (or USD)
  duration: string; // e.g. "30 hours"
  thumbnail: string;
  expiryDays: number;
  createdAt: string;
}

export interface Video {
  id: string;
  courseId: string;
  title: string;
  youtubeId: string;
  chapter: string;
  lessonNumber: number;
  duration: string; // e.g. "12:30"
  isLocked: boolean;
}

export interface Payment {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentMobile: string;
  courseId: string;
  courseName: string;
  transactionId: string;
  paymentMethod: string;
  screenshot?: string; // Data URL or placeholder
  amount: number;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
  reviewedAt?: string;
}

export interface ActivationCode {
  id: string;
  code: string;
  studentId: string;
  studentEmail: string;
  courseId: string;
  courseName: string;
  paymentId: string;
  activationDate?: string;
  expiryDate?: string;
  isActive: boolean;
  isUsed: boolean;
  createdAt: string;
}

export interface StudentCourse {
  id: string;
  studentId: string;
  courseId: string;
  activationCodeId: string;
  unlockedAt: string;
  expiresAt: string;
}

export interface WatchHistory {
  id: string;
  studentId: string;
  courseId: string;
  videoId: string;
  completed: boolean;
  lastWatchedAt: string;
}

export interface Certificate {
  id: string;
  studentId: string;
  studentName: string;
  courseId: string;
  courseName: string;
  certificateNumber: string;
  issueDate: string;
  qrCodeValue: string; // Verification URL
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: "PAYMENT" | "CODE" | "EXPIRY" | "CERTIFICATE" | "GENERAL";
  isRead: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  details: string;
  timestamp: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  createdAt: string;
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
}

export interface AdminSettings {
  websiteLogo: string;
  websiteName: string;
  supportEmail: string;
  paymentNumbers: {
    bKash: string;
    Nagad: string;
    Rocket: string;
  };
  courseExpiryDays: number;
  certificateDesign: "CLASSIC" | "MODERN" | "MINIMAL";
  smtpHost: string;
  smtpEmail: string;
  youtubeApiKey: string;
}
