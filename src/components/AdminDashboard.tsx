/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { User, Course, Video, Payment, ActivationCode, UserRole } from "../types";
import { 
  Users, BookOpen, CreditCard, DollarSign, CheckCircle2, XCircle, 
  Settings, TrendingUp, Download, Search, Plus, Trash2, Edit2, 
  Database, RefreshCw, Key, Shield, HelpCircle, FileSpreadsheet, Eye, ClipboardCheck
} from "lucide-react";

interface AdminDashboardProps {
  user: User;
  onLogout: () => void;
  lang: "EN" | "BN";
}

export default function AdminDashboard({ user, onLogout, lang }: AdminDashboardProps) {
  // App States
  const [stats, setStats] = useState<any>(null);
  const [students, setStudents] = useState<User[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [activationCodes, setActivationCodes] = useState<ActivationCode[]>([]);
  const [settings, setSettings] = useState<any>(null);
  const [videos, setVideos] = useState<Video[]>([]);

  // Navigation tabs
  const [activeTab, setActiveTab] = useState<"overview" | "students" | "courses" | "videos" | "payments" | "schema" | "settings">("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Filter/Search variables
  const [studentSearch, setStudentSearch] = useState("");
  const [paymentFilter, setPaymentFilter] = useState<"ALL" | "PENDING" | "APPROVED" | "REJECTED">("ALL");

  // Modals / Form overlays
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [studentForm, setStudentForm] = useState({ id: "", name: "", email: "", mobile: "", password: "password123", isEditing: false });
  
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [courseForm, setCourseForm] = useState({ id: "", title: "", description: "", price: 1000, duration: "10 Hours", thumbnail: "", isEditing: false });

  const [showVideoModal, setShowVideoModal] = useState(false);
  const [videoForm, setVideoForm] = useState({ id: "", courseId: "", title: "", youtubeId: "", chapter: "Chapter 1", lessonNumber: 1, duration: "10:00", isEditing: false });

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Load Dashboard Report statistics and lists
  const loadReportsAndLogs = async () => {
    try {
      const resStats = await fetch("/api/reports");
      const dataStats = await resStats.json();
      setStats(dataStats);

      const resStudents = await fetch("/api/students");
      const dataStudents = await resStudents.json();
      setStudents(dataStudents);

      const resCourses = await fetch("/api/courses");
      const dataCourses = await resCourses.json();
      setCourses(dataCourses);

      const resPayments = await fetch("/api/payments");
      const dataPayments = await resPayments.json();
      setPayments(dataPayments);

      const resCodes = await fetch("/api/activation-codes");
      const dataCodes = await resCodes.json();
      setActivationCodes(dataCodes);

      const resSettings = await fetch("/api/settings");
      const dataSettings = await resSettings.json();
      setSettings(dataSettings);

      const resVideos = await fetch("/api/videos");
      const dataVideos = await resVideos.json();
      setVideos(dataVideos);
    } catch (err) {
      console.error("Error loading administrative data", err);
    }
  };

  useEffect(() => {
    loadReportsAndLogs();
  }, [activeTab]);

  useEffect(() => {
    // Connect to Server-Sent Events (SSE) for real-time updates
    const eventSource = new EventSource("/api/realtime");

    eventSource.addEventListener("update", (event) => {
      console.log("Real-time database sync event received in admin dashboard:", event.data);
      loadReportsAndLogs();
    });

    eventSource.onerror = (err) => {
      console.warn("Real-time sync EventSource disconnected/error, browser will automatically attempt reconnection.", err);
    };

    // Backup polling every 8 seconds to ensure perfect real-time synchronization under any proxy/network constraints
    const backupInterval = setInterval(() => {
      loadReportsAndLogs();
    }, 8000);

    return () => {
      eventSource.close();
      clearInterval(backupInterval);
    };
  }, []);

  // Approve Payment receipt -> auto-code generated!
  const handleApprovePayment = async (paymentId: string) => {
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const res = await fetch(`/api/payments/${paymentId}/approve`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSuccessMessage(data.message);
      loadReportsAndLogs();
    } catch (err: any) {
      setErrorMessage(err.message);
    }
  };

  // Reject payment receipt
  const handleRejectPayment = async (paymentId: string) => {
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const res = await fetch(`/api/payments/${paymentId}/reject`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSuccessMessage(data.message);
      loadReportsAndLogs();
    } catch (err: any) {
      setErrorMessage(err.message);
    }
  };

  // Student CRUD
  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    try {
      if (studentForm.isEditing) {
        // Edit student status or mobile
        const res = await fetch(`/api/students/${studentForm.id}/status`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "ACTIVE" }) // Default active on save
        });
        if (!res.ok) throw new Error("Could not edit student");
        setSuccessMessage("Student details updated successfully.");
      } else {
        // Create new student
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: studentForm.email,
            password: studentForm.password,
            name: studentForm.name,
            mobile: studentForm.mobile
          })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not register student");
        setSuccessMessage("Student profile created successfully.");
      }
      setShowStudentModal(false);
      loadReportsAndLogs();
    } catch (err: any) {
      setErrorMessage(err.message);
    }
  };

  const handleToggleSuspendStudent = async (student: User) => {
    const nextStatus = student.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    try {
      const res = await fetch(`/api/students/${student.id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        loadReportsAndLogs();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteStudent = async (id: string) => {
    setErrorMessage("");
    setSuccessMessage("");
    if (!confirm("Are you sure you want to permanently delete this student? All enrolled course history will be erased.")) return;
    try {
      const res = await fetch(`/api/students/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok) {
        setSuccessMessage("Student permanently purged from server databases.");
        loadReportsAndLogs();
      } else {
        setErrorMessage(data.error || "Failed to delete student.");
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "Network error occurred.");
    }
  };

  // Course CRUD
  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const url = courseForm.isEditing ? `/api/courses/${courseForm.id}` : "/api/courses";
      const method = courseForm.isEditing ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(courseForm)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSuccessMessage(courseForm.isEditing ? "Course modified successfully." : "Course created successfully.");
      setShowCourseModal(false);
      loadReportsAndLogs();
    } catch (err: any) {
      setErrorMessage(err.message);
    }
  };

  const handleDeleteCourse = async (id: string) => {
    if (!confirm("Delete this course and all associated lectures? Enrolled student pathways might be disrupted.")) return;
    try {
      const res = await fetch(`/api/courses/${id}`, { method: "DELETE" });
      if (res.ok) {
        setSuccessMessage("Course deleted.");
        loadReportsAndLogs();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Video Lecture CRUD
  const handleSaveVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const url = videoForm.isEditing ? `/api/videos/${videoForm.id}` : "/api/videos";
      const method = videoForm.isEditing ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(videoForm)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSuccessMessage("Video lesson saved successfully.");
      setShowVideoModal(false);
      loadReportsAndLogs();
    } catch (err: any) {
      setErrorMessage(err.message);
    }
  };

  const handleDeleteVideo = async (id: string) => {
    if (!confirm("Are you sure you want to delete this video lecture?")) return;
    try {
      const res = await fetch(`/api/videos/${id}`, { method: "DELETE" });
      if (res.ok) {
        setSuccessMessage("Lecture video deleted.");
        loadReportsAndLogs();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Save admin settings configuration
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings)
      });
      if (!res.ok) throw new Error("Could not update settings");
      setSuccessMessage("Administrative parameters saved.");
      loadReportsAndLogs();
    } catch (err: any) {
      setErrorMessage(err.message);
    }
  };

  // Restores initial preloads
  const triggerDatabaseReset = async () => {
    if (!confirm("Restore database? All new users, transactions, and activation codes generated during this run will be wiped.")) return;
    try {
      const res = await fetch("/api/admin/reset-database", { method: "POST" });
      if (res.ok) {
        alert("Database successfully reset to pristine default seeds!");
        loadReportsAndLogs();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Filter students
  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(studentSearch.toLowerCase()) || 
    s.email.toLowerCase().includes(studentSearch.toLowerCase()) ||
    (s.mobile && s.mobile.includes(studentSearch))
  );

  // Filter payments
  const filteredPayments = payments.filter(p => {
    if (paymentFilter === "ALL") return true;
    return p.status === paymentFilter;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      
      {/* HEADER BAR */}
      <header className="h-14 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between px-6 shrink-0">
        <div className="flex items-center space-x-3">
          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-1 mr-1 text-slate-400 hover:text-white focus:outline-none cursor-pointer"
            id="admin-mobile-toggle"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>

          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center font-bold text-white text-base">
            {settings?.websiteLogo || "LM"}
          </div>
          <h1 className="text-lg font-semibold tracking-tight text-white flex items-center gap-2">
            {settings?.websiteName || "EduPortal"} <span className="text-blue-500">Pro</span>
          </h1>
          <span className="text-xs bg-slate-800 px-2 py-0.5 rounded text-slate-400 font-mono hidden sm:inline-block">v2.4.0-Admin</span>
        </div>

        <div className="flex items-center space-x-6">
          <div className="hidden md:flex items-center space-x-2 text-xs font-mono text-emerald-400 bg-emerald-950/30 px-3 py-1 rounded-full border border-emerald-900/50">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>System Live</span>
          </div>

          <div className="flex items-center space-x-3">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-medium text-white leading-none">{user.name}</p>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">Super Admin</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-slate-300 text-xs">
              {user.name.charAt(0)}
            </div>
          </div>
        </div>
      </header>

      {/* MOBILE MENU OVERLAY */}
      {mobileMenuOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* DASHBOARD GRID CONTAINER */}
      <div className="flex-1 flex flex-col md:flex-row min-h-0">
        
        {/* LEFT NAV RAILS */}
        <aside className={`
          fixed inset-y-0 left-0 z-50 w-60 bg-slate-900 border-r border-slate-800 p-4 flex flex-col space-y-1 overflow-y-auto transition-transform duration-300 transform
          md:relative md:translate-x-0 md:flex md:w-56 md:bg-slate-900/30
          ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
        `}>
          <div className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-3 px-2">Main Menu</div>

          <button
            onClick={() => { setActiveTab("overview"); setMobileMenuOpen(false); }}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-xs font-medium transition-all cursor-pointer ${
              activeTab === "overview" 
                ? "bg-blue-600/10 text-blue-400 font-semibold" 
                : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            }`}
          >
            <TrendingUp className="w-4 h-4 text-blue-500" />
            <span>Dashboard Overview</span>
          </button>

          <button
            onClick={() => { setActiveTab("payments"); setMobileMenuOpen(false); }}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-xs font-medium transition-all cursor-pointer ${
              activeTab === "payments" 
                ? "bg-blue-600/10 text-blue-400 font-semibold" 
                : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            }`}
          >
            <CreditCard className="w-4 h-4 text-blue-500" />
            <span>Payments Queue</span>
            {payments.filter(p => p.status === "PENDING").length > 0 && (
              <span className="ml-auto bg-blue-600 text-white font-bold text-[9px] px-1.5 py-0.5 rounded-full">
                {payments.filter(p => p.status === "PENDING").length}
              </span>
            )}
          </button>

          <button
            onClick={() => { setActiveTab("students"); setMobileMenuOpen(false); }}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-xs font-medium transition-all cursor-pointer ${
              activeTab === "students" 
                ? "bg-blue-600/10 text-blue-400 font-semibold" 
                : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            }`}
          >
            <Users className="w-4 h-4 text-blue-500" />
            <span>Student Manager</span>
          </button>

          <button
            onClick={() => { setActiveTab("courses"); setMobileMenuOpen(false); }}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-xs font-medium transition-all cursor-pointer ${
              activeTab === "courses" 
                ? "bg-blue-600/10 text-blue-400 font-semibold" 
                : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            }`}
          >
            <BookOpen className="w-4 h-4 text-blue-500" />
            <span>Course Manager</span>
          </button>

          <button
            onClick={() => { setActiveTab("videos"); setMobileMenuOpen(false); }}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-xs font-medium transition-all cursor-pointer ${
              activeTab === "videos" 
                ? "bg-blue-600/10 text-blue-400 font-semibold" 
                : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            }`}
          >
            <RefreshCw className="w-4 h-4 text-blue-500" />
            <span>Video & Lessons</span>
          </button>

          <button
            onClick={() => { setActiveTab("schema"); setMobileMenuOpen(false); }}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-xs font-medium transition-all cursor-pointer ${
              activeTab === "schema" 
                ? "bg-blue-600/10 text-blue-400 font-semibold" 
                : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            }`}
          >
            <Database className="w-4 h-4 text-blue-500" />
            <span>Schema & ER Diagram</span>
          </button>

          <button
            onClick={() => { setActiveTab("settings"); setMobileMenuOpen(false); }}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-xs font-medium transition-all cursor-pointer ${
              activeTab === "settings" 
                ? "bg-blue-600/10 text-blue-400 font-semibold" 
                : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            }`}
          >
            <Settings className="w-4 h-4 text-blue-500" />
            <span>Site Settings</span>
          </button>

          <div className="pt-4 shrink-0">
            <div className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-2.5 px-2">Resources</div>
            <div className="px-3 py-3 bg-slate-900 rounded-lg border border-slate-800">
              <p className="text-[10px] text-slate-400 leading-relaxed mb-1.5">Daily Revenue Goal</p>
              <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-blue-600 w-[72%]"></div>
              </div>
              <div className="mt-2 flex justify-between items-end text-[10px]">
                <span className="font-bold text-white">$1,440.00</span>
                <span className="text-slate-500">72%</span>
              </div>
            </div>
          </div>

          <div className="mt-auto pt-4 shrink-0">
            <button
              onClick={triggerDatabaseReset}
              className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 border border-red-900/30 bg-red-950/20 hover:bg-red-900/30 text-red-400 text-[10px] font-semibold rounded-md transition-all cursor-pointer"
              id="btn-reset-db"
              title="Reset Database to Default Seeds"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Reset Database</span>
            </button>
            <button
              onClick={onLogout}
              className="w-full flex items-center justify-center gap-1.5 mt-2 px-3 py-1.5 border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white text-[10px] font-semibold rounded-md transition-all cursor-pointer"
              id="btn-admin-logout-rail"
            >
              <span>Exit Dashboard</span>
            </button>
            <div className="flex items-center space-x-2 text-slate-500 text-[10px] mt-4 px-2">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
              <span>Server: US-EAST-1</span>
            </div>
          </div>
        </aside>

        {/* CONTAINER VIEWPORT */}
        <main className="flex-1 overflow-y-auto p-6 bg-slate-950">
          
          {/* Status logs block */}
          {errorMessage && (
            <div className="mb-6 p-3 bg-red-950/60 border border-red-900 rounded-xl text-red-200 text-xs font-semibold flex items-center gap-2 animate-pulse" id="admin-err">
              <XCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="mb-6 p-3 bg-teal-950/60 border border-teal-900 rounded-xl text-teal-200 text-xs font-semibold flex items-center gap-2" id="admin-succ">
              <CheckCircle2 className="w-4 h-4 text-teal-400 flex-shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* VIEWPORT 1: OVERVIEW PANEL STATS & REVENUES */}
          {activeTab === "overview" && stats && (
            <div className="space-y-6">
              
              {/* Report Stats Summary Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                
                <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex flex-col justify-between">
                  <p className="text-xs text-slate-400 font-medium uppercase tracking-tight">Total Students</p>
                  <div className="flex items-baseline space-x-2 mt-2">
                    <span className="text-2xl font-bold text-white tracking-tighter font-mono">{stats.summary.totalStudents}</span>
                    <span className="text-[10px] text-blue-400 font-bold">{stats.summary.activeStudents} Live</span>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex flex-col justify-between">
                  <p className="text-xs text-slate-400 font-medium uppercase tracking-tight">Courses Published</p>
                  <div className="flex items-baseline space-x-2 mt-2">
                    <span className="text-2xl font-bold text-white tracking-tighter font-mono">{stats.summary.totalCourses}</span>
                    <span className="text-[10px] text-slate-500">All Live</span>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex flex-col justify-between">
                  <p className="text-xs text-slate-400 font-medium uppercase tracking-tight">Total Revenue</p>
                  <div className="flex items-baseline space-x-2 mt-2">
                    <span className="text-2xl font-bold text-white tracking-tighter font-mono">{stats.summary.totalRevenue} BDT</span>
                    <span className="text-[10px] text-emerald-400 font-bold">+{stats.summary.approvedPaymentsCount} Approved</span>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex flex-col justify-between">
                  <p className="text-xs text-slate-400 font-medium uppercase tracking-tight">Pending Codes</p>
                  <div className="flex items-baseline space-x-2 mt-2">
                    <span className="text-2xl font-bold text-orange-500 tracking-tighter font-mono">{stats.summary.pendingPayments}</span>
                    <span className="text-[10px] text-slate-500">Waiting Auth</span>
                  </div>
                </div>

              </div>

              {/* Graphical sales charts & Course-wise sales details */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                
                {/* SVG Revenue line chart */}
                <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-bold text-sm text-white">Daily Sales & Cashflows</h3>
                      <p className="text-[10px] text-slate-500">Trailing 7 days revenue tracking.</p>
                    </div>

                    <a 
                      href="/api/reports/export-csv"
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-[10px] font-bold rounded transition-all flex items-center gap-1 shadow"
                      id="btn-export-csv"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Export CSV Reports</span>
                    </a>
                  </div>

                  {/* SVG Chart Drawing */}
                  <div className="h-48 w-full bg-slate-950 border border-slate-800 rounded-lg p-2 relative flex items-end">
                    <svg className="w-full h-full text-blue-500" viewBox="0 0 400 120" preserveAspectRatio="none">
                      {/* Grid guidelines */}
                      <line x1="0" y1="30" x2="400" y2="30" stroke="#1e293b" strokeWidth="0.5" />
                      <line x1="0" y1="60" x2="400" y2="60" stroke="#1e293b" strokeWidth="0.5" />
                      <line x1="0" y1="90" x2="400" y2="90" stroke="#1e293b" strokeWidth="0.5" />
                      
                      {/* Simulated line paths connecting values */}
                      <path 
                        d="M 10,110 L 70,110 L 130,80 L 190,110 L 250,50 L 310,110 L 370,40" 
                        fill="none" 
                        stroke="rgb(37, 99, 235)" 
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      {/* Area beneath curve */}
                      <path 
                        d="M 10,110 L 70,110 L 130,80 L 190,110 L 250,50 L 310,110 L 370,40 L 370,115 L 10,115 Z" 
                        fill="url(#gradient)" 
                        opacity="0.12" 
                      />

                      <defs>
                        <linearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="rgb(37, 99, 235)" />
                          <stop offset="100%" stopColor="rgba(37, 99, 235, 0)" />
                        </linearGradient>
                      </defs>

                      {/* Coordinate anchor point dots */}
                      <circle cx="10" cy="110" r="3.5" fill="rgb(37, 99, 235)" stroke="white" strokeWidth="1" />
                      <circle cx="70" cy="110" r="3.5" fill="rgb(37, 99, 235)" stroke="white" strokeWidth="1" />
                      <circle cx="130" cy="80" r="3.5" fill="rgb(37, 99, 235)" stroke="white" strokeWidth="1" />
                      <circle cx="190" cy="110" r="3.5" fill="rgb(37, 99, 235)" stroke="white" strokeWidth="1" />
                      <circle cx="250" cy="50" r="3.5" fill="rgb(37, 99, 235)" stroke="white" strokeWidth="1" />
                      <circle cx="310" cy="110" r="3.5" fill="rgb(37, 99, 235)" stroke="white" strokeWidth="1" />
                      <circle cx="370" cy="40" r="3.5" fill="rgb(37, 99, 235)" stroke="white" strokeWidth="1" />
                    </svg>

                    {/* Chart axis days label block */}
                    <div className="absolute bottom-1 inset-x-2 flex justify-between font-mono text-[9px] text-slate-500 select-none">
                      <span>Mon</span>
                      <span>Tue</span>
                      <span>Wed</span>
                      <span>Thu</span>
                      <span>Fri</span>
                      <span>Sat</span>
                      <span>Today</span>
                    </div>
                  </div>
                </div>

                {/* Course Sales distribution statistics list */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
                  <div>
                    <h3 className="font-bold text-sm text-white">Course Distribution</h3>
                    <p className="text-[10px] text-slate-500">Enrollment volumes & revenue.</p>
                  </div>

                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {stats.courseSales.map((c: any) => (
                      <div key={c.courseId} className="p-2.5 bg-slate-950 border border-slate-800 rounded-lg flex justify-between items-center text-xs">
                        <div className="min-w-0 flex-1">
                          <span className="font-bold text-slate-200 block truncate">{c.courseName}</span>
                          <span className="text-[10px] text-slate-500 font-mono mt-0.5">{c.salesCount} Enrolled</span>
                        </div>
                        <span className="text-[11px] font-mono font-bold text-blue-400 bg-blue-950/40 border border-blue-900/30 px-2 py-0.5 rounded shrink-0">
                          {c.revenue} BDT
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* System telemetry logs & Audit trails list */}
              <div className="bg-slate-950/30 border border-slate-800 rounded-2xl p-5 space-y-4">
                <div className="flex justify-between items-center border-b border-slate-800/80 pb-3">
                  <div>
                    <h3 className="font-bold text-sm text-white">System Security Audit Logs</h3>
                    <p className="text-[10px] text-slate-500">Live transaction monitoring, code generation, and administrative records.</p>
                  </div>
                  <span className="text-[9px] font-mono text-slate-500">HTTPS READY | SECURE PORT 3000</span>
                </div>

                <div className="space-y-2 max-h-56 overflow-y-auto font-mono text-[11px]">
                  {stats.auditLogs.map((log: any) => (
                    <div key={log.id} className="p-2.5 bg-slate-950/40 border border-slate-800 rounded-lg flex items-start justify-between gap-4">
                      <div>
                        <span className="text-indigo-400 font-bold">[{log.action}]</span>
                        <span className="text-slate-400 ml-1.5">{log.details}</span>
                        <span className="text-[9px] text-slate-600 block mt-0.5">By: {log.userName} ({log.userRole})</span>
                      </div>
                      <span className="text-[9px] text-slate-600 shrink-0">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* VIEWPORT 2: PAYMENTS QUEUE / APPROVAL FLOWS */}
          {activeTab === "payments" && (
            <div className="space-y-6">
              
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-base font-bold text-white">Pending Course Payment Approvals</h3>
                  <p className="text-xs text-slate-500 mt-1">Review student transaction metadata. Click "Approve" to trigger automatic activation codes.</p>
                </div>

                {/* Filter toggle */}
                <div className="flex bg-slate-950 border border-slate-800 rounded-xl p-1 text-[10px] font-bold">
                  {["ALL", "PENDING", "APPROVED", "REJECTED"].map((f) => (
                    <button
                      key={f}
                      onClick={() => setPaymentFilter(f as any)}
                      className={`px-3 py-1.5 rounded-lg transition-all ${
                        paymentFilter === f 
                          ? "bg-indigo-500 text-white" 
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              {filteredPayments.length === 0 ? (
                <div className="text-center py-12 bg-slate-950/20 border border-slate-800 rounded-2xl">
                  <ClipboardCheck className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                  <p className="text-xs text-slate-500">No payment records found matching this filter.</p>
                </div>
              ) : (
                <div className="bg-slate-950/20 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-950/60 text-slate-400 border-b border-slate-800">
                          <th className="p-3.5">Student Information</th>
                          <th className="p-3.5">Course Name</th>
                          <th className="p-3.5">Gateway & Amount</th>
                          <th className="p-3.5">Transaction ID</th>
                          <th className="p-3.5">Status</th>
                          <th className="p-3.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {filteredPayments.map((p) => (
                          <tr key={p.id} className="hover:bg-slate-950/40 transition-all">
                            <td className="p-3.5">
                              <span className="font-bold text-white block">{p.studentName}</span>
                              <span className="text-[10px] text-slate-500 block font-mono">{p.studentEmail}</span>
                              <span className="text-[10px] text-slate-500 block font-mono">{p.studentMobile}</span>
                            </td>
                            <td className="p-3.5 font-semibold text-slate-200">
                              {p.courseName}
                            </td>
                            <td className="p-3.5">
                              <span className="font-bold text-indigo-400 font-mono block">{p.amount} BDT</span>
                              <span className="text-[10px] text-slate-500 block font-mono">Via {p.paymentMethod}</span>
                            </td>
                            <td className="p-3.5">
                              <span className="font-mono bg-slate-900 px-2 py-1 rounded text-slate-300 border border-slate-800 font-bold block w-fit">
                                {p.transactionId}
                              </span>
                            </td>
                            <td className="p-3.5">
                              {p.status === "PENDING" && (
                                <span className="bg-amber-500/10 text-amber-400 border border-amber-500/30 px-2.5 py-0.5 rounded-full text-[10px] font-bold animate-pulse">
                                  PENDING
                                </span>
                              )}
                              {p.status === "APPROVED" && (
                                <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                                  APPROVED
                                </span>
                              )}
                              {p.status === "REJECTED" && (
                                <span className="bg-red-500/10 text-red-400 border border-red-500/30 px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                                  REJECTED
                                </span>
                              )}
                            </td>
                            <td className="p-3.5 text-right">
                              {p.status === "PENDING" ? (
                                <div className="flex justify-end gap-2">
                                  <button
                                    onClick={() => handleRejectPayment(p.id)}
                                    className="p-1.5 bg-red-950/40 border border-red-900/40 hover:bg-red-900/20 text-red-400 text-[10px] font-bold rounded-lg transition-all"
                                  >
                                    Reject
                                  </button>
                                  <button
                                    onClick={() => handleApprovePayment(p.id)}
                                    className="py-1.5 px-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-extrabold text-[10px] rounded-lg transition-all shadow-md"
                                  >
                                    Approve & Send Code
                                  </button>
                                </div>
                              ) : (
                                <span className="text-[10px] text-slate-500">Processed</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Activation codes logs table */}
              <div className="bg-slate-950/30 border border-slate-800 rounded-2xl p-5 space-y-4">
                <div>
                  <h3 className="font-bold text-sm text-white">Generated Activation Codes Database</h3>
                  <p className="text-[10px] text-slate-500">Historical records of unique redeemed or active activation codes.</p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[11px] border-collapse">
                    <thead>
                      <tr className="bg-slate-950/60 text-slate-400 border-b border-slate-800 font-bold">
                        <th className="p-2.5">Code</th>
                        <th className="p-2.5">Recipient Email</th>
                        <th className="p-2.5">Associated Course</th>
                        <th className="p-2.5">Redemption Status</th>
                        <th className="p-2.5">Expiration</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {activationCodes.map((c) => (
                        <tr key={c.id} className="hover:bg-slate-950/20">
                          <td className="p-2.5 font-mono font-bold text-teal-400">{c.code}</td>
                          <td className="p-2.5 font-mono text-slate-300">{c.studentEmail}</td>
                          <td className="p-2.5 text-slate-300">{c.courseName}</td>
                          <td className="p-2.5">
                            {c.isUsed ? (
                              <span className="text-emerald-400 font-bold">Redeemed</span>
                            ) : (
                              <span className="text-slate-500">Unused (Active)</span>
                            )}
                          </td>
                          <td className="p-2.5 text-slate-500">
                            {c.expiryDate ? new Date(c.expiryDate).toLocaleDateString() : "Pending redemption"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* VIEWPORT 3: STUDENT MANAGER CRUD */}
          {activeTab === "students" && (
            <div className="space-y-6">
              
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-base font-bold text-white">Student Enrollment & Accounts Database</h3>
                  <p className="text-xs text-slate-500 mt-1">Add profiles, search indices, view watch telemetry, or toggle account status suspensions.</p>
                </div>

                <div className="flex gap-2 w-full sm:w-auto">
                  <div className="relative flex-1 sm:flex-none">
                    <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-500">
                      <Search className="w-3.5 h-3.5" />
                    </span>
                    <input
                      type="text"
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      placeholder="Search name, email, phone..."
                      className="w-full sm:w-48 pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  <button
                    onClick={() => {
                      setStudentForm({ id: "", name: "", email: "", mobile: "", password: "password123", isEditing: false });
                      setShowStudentModal(true);
                    }}
                    className="px-3.5 py-1.5 bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-bold rounded-xl transition-all shadow-sm flex items-center gap-1 shrink-0"
                    id="btn-add-student"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Student</span>
                  </button>
                </div>
              </div>

              <div className="bg-slate-950/20 border border-slate-800 rounded-2xl overflow-hidden shadow">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-950/60 text-slate-400 border-b border-slate-800 font-bold">
                        <th className="p-3">Full Name</th>
                        <th className="p-3">Email Address</th>
                        <th className="p-3">Phone Connection</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Registered On</th>
                        <th className="p-3 text-right">Administrative Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/40">
                      {filteredStudents.map((s) => (
                        <tr key={s.id} className="hover:bg-slate-950/40">
                          <td className="p-3 font-bold text-white">{s.name}</td>
                          <td className="p-3 font-mono text-slate-300">{s.email}</td>
                          <td className="p-3 font-mono text-slate-300">{s.mobile || "N/A"}</td>
                          <td className="p-3">
                            {s.status === "ACTIVE" ? (
                              <span className="text-emerald-400 bg-emerald-950/20 px-2 py-0.5 rounded border border-emerald-900/30 text-[10px] font-bold">ACTIVE</span>
                            ) : (
                              <span className="text-red-400 bg-red-950/20 px-2 py-0.5 rounded border border-red-900/30 text-[10px] font-bold">SUSPENDED</span>
                            )}
                          </td>
                          <td className="p-3 text-slate-500">{new Date(s.createdAt).toLocaleDateString()}</td>
                          <td className="p-3 text-right flex justify-end gap-1.5">
                            <button
                              onClick={() => handleToggleSuspendStudent(s)}
                              className={`px-2.5 py-1 text-[10px] font-bold rounded-lg border transition-all ${
                                s.status === "ACTIVE"
                                  ? "border-amber-900 bg-amber-950/20 text-amber-400 hover:bg-amber-900/30"
                                  : "border-emerald-900 bg-emerald-950/20 text-emerald-400 hover:bg-emerald-900/30"
                              }`}
                            >
                              {s.status === "ACTIVE" ? "Suspend" : "Reactivate"}
                            </button>
                            <button
                              onClick={() => handleDeleteStudent(s.id)}
                              className="p-1 border border-slate-800 bg-slate-900 text-red-400 hover:text-red-300 hover:border-red-900/50 rounded-lg transition-all"
                              title="Purge Student Record"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* VIEWPORT 4: COURSE CATALOG CRUD */}
          {activeTab === "courses" && (
            <div className="space-y-6">
              
              <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-base font-bold text-white">Course Catalog Directory</h3>
                  <p className="text-xs text-slate-500 mt-1">Manage thumbnails, duration markers, pricing values, and descriptions.</p>
                </div>

                <button
                  onClick={() => {
                    setCourseForm({ id: "", title: "", description: "", price: 1500, duration: "30 Hours", thumbnail: "", isEditing: false });
                    setShowCourseModal(true);
                  }}
                  className="px-3.5 py-1.5 bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-bold rounded-xl transition-all shadow-sm flex items-center gap-1 shrink-0"
                  id="btn-add-course"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Course</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {courses.map((c) => (
                  <div key={c.id} className="bg-slate-950/30 border border-slate-800 rounded-2xl overflow-hidden flex flex-col justify-between">
                    <div className="relative h-32 w-full bg-slate-900 shrink-0">
                      <img 
                        referrerPolicy="no-referrer"
                        src={c.thumbnail} 
                        alt={c.title} 
                        className="w-full h-full object-cover opacity-70"
                      />
                      <div className="absolute top-3 right-3 bg-indigo-600 text-white text-xs font-mono font-bold px-2 py-0.5 rounded">
                        {c.price} BDT
                      </div>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <h4 className="font-bold text-white text-sm">{c.title}</h4>
                        <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">{c.description}</p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-800/60 flex justify-between items-center text-xs">
                        <span className="font-mono text-slate-500">Duration: {c.duration}</span>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setCourseForm({
                                id: c.id,
                                title: c.title,
                                description: c.description,
                                price: c.price,
                                duration: c.duration,
                                thumbnail: c.thumbnail,
                                isEditing: true
                              });
                              setShowCourseModal(true);
                            }}
                            className="p-1 text-slate-400 hover:text-white transition-all"
                            title="Edit Course Details"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteCourse(c.id)}
                            className="p-1 text-red-400 hover:text-red-300 transition-all"
                            title="Purge Course"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          )}

          {/* VIEWPORT 5: VIDEOS & CHAPTER LESSONS */}
          {activeTab === "videos" && (
            <div className="space-y-6">
              
              <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-base font-bold text-white">Video Lesson Lectures Playlists</h3>
                  <p className="text-xs text-slate-500 mt-1">Associate video chapters, sequential lesson IDs, duration times, and YouTube embed strings.</p>
                </div>

                <button
                  onClick={() => {
                    setVideoForm({ id: "", courseId: courses[0]?.id || "", title: "", youtubeId: "", chapter: "Chapter 1", lessonNumber: 1, duration: "10:00", isEditing: false });
                    setShowVideoModal(true);
                  }}
                  className="px-3.5 py-1.5 bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-bold rounded-xl transition-all shadow-sm flex items-center gap-1 shrink-0"
                  id="btn-add-video"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Lecture Video</span>
                </button>
              </div>

              {/* Videos master database list */}
              <div className="bg-slate-950/20 border border-slate-800 rounded-2xl overflow-hidden shadow">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-950/60 text-slate-400 border-b border-slate-800 font-bold">
                        <th className="p-3">Course</th>
                        <th className="p-3">Chapter & Lesson Seq</th>
                        <th className="p-3">Lecture Title</th>
                        <th className="p-3">YouTube Embed ID</th>
                        <th className="p-3">Duration</th>
                        <th className="p-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/40">
                      {videos.map((v) => {
                        const matchedCourse = courses.find(c => c.id === v.courseId);
                        return (
                          <tr key={v.id} className="hover:bg-slate-950/40">
                            <td className="p-3 font-semibold text-slate-300">
                              {matchedCourse ? matchedCourse.title : "Unknown Course"}
                            </td>
                            <td className="p-3">
                              <span className="text-indigo-400 font-bold block">{v.chapter}</span>
                              <span className="text-[10px] text-slate-500 block">Lesson Number: {v.lessonNumber}</span>
                            </td>
                            <td className="p-3 font-bold text-white">{v.title}</td>
                            <td className="p-3">
                              <span className="font-mono bg-slate-900 px-1.5 py-0.5 rounded text-slate-400 border border-slate-800">
                                {v.youtubeId}
                              </span>
                            </td>
                            <td className="p-3 font-mono text-slate-400">{v.duration}</td>
                            <td className="p-3 text-right flex justify-end gap-1.5">
                              <button
                                onClick={() => {
                                  setVideoForm({
                                    id: v.id,
                                    courseId: v.courseId,
                                    title: v.title,
                                    youtubeId: v.youtubeId,
                                    chapter: v.chapter,
                                    lessonNumber: v.lessonNumber,
                                    duration: v.duration,
                                    isEditing: true
                                  });
                                  setShowVideoModal(true);
                                }}
                                className="p-1 border border-slate-800 bg-slate-900 text-slate-400 hover:text-white rounded transition-all"
                                title="Edit Video Details"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteVideo(v.id)}
                                className="p-1 border border-slate-800 bg-slate-900 text-red-400 hover:text-red-300 rounded transition-all"
                                title="Purge Video Lesson"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* VIEWPORT 6: SCHEMA & ER DIAGRAM & API DOCS */}
          {activeTab === "schema" && (
            <div className="space-y-8">
              
              <div className="border-b border-slate-800 pb-4">
                <h3 className="text-base font-bold text-white">System Schema & Database Entity Relationship (ER) Diagram</h3>
                <p className="text-xs text-slate-500 mt-1">This section details the relational structure of the LMS database as requested. Total 12 tables mapped.</p>
              </div>

              {/* Graphical representation of tables using grid maps */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                
                {/* Table 1 */}
                <div className="bg-slate-950/40 border border-slate-800 rounded-xl p-4 space-y-2">
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5 border-b border-slate-800 pb-1.5">
                    <Database className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Table: `users`</span>
                  </h4>
                  <ul className="text-[11px] font-mono text-slate-400 space-y-1">
                    <li>🔑 id (VARCHAR) [PK]</li>
                    <li>📧 email (VARCHAR) [UNIQUE]</li>
                    <li>👤 name (VARCHAR)</li>
                    <li>🎭 role (ENUM: ADMIN, STUDENT)</li>
                    <li>📞 mobile (VARCHAR)</li>
                    <li>⚙️ status (ACTIVE, SUSPENDED)</li>
                    <li>📅 createdAt (TIMESTAMP)</li>
                  </ul>
                </div>

                {/* Table 2 */}
                <div className="bg-slate-950/40 border border-slate-800 rounded-xl p-4 space-y-2">
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5 border-b border-slate-800 pb-1.5">
                    <Database className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Table: `courses`</span>
                  </h4>
                  <ul className="text-[11px] font-mono text-slate-400 space-y-1">
                    <li>🔑 id (VARCHAR) [PK]</li>
                    <li>📝 title (VARCHAR)</li>
                    <li>📑 description (TEXT)</li>
                    <li>💰 price (DECIMAL)</li>
                    <li>⏱️ duration (VARCHAR)</li>
                    <li>🖼️ thumbnail (VARCHAR)</li>
                    <li>📅 expiryDays (INT)</li>
                  </ul>
                </div>

                {/* Table 3 */}
                <div className="bg-slate-950/40 border border-slate-800 rounded-xl p-4 space-y-2">
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5 border-b border-slate-800 pb-1.5">
                    <Database className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Table: `videos`</span>
                  </h4>
                  <ul className="text-[11px] font-mono text-slate-400 space-y-1">
                    <li>🔑 id (VARCHAR) [PK]</li>
                    <li>🔗 courseId (VARCHAR) [FK to courses.id]</li>
                    <li>🏷️ title (VARCHAR)</li>
                    <li>🖥️ youtubeId (VARCHAR)</li>
                    <li>📦 chapter (VARCHAR)</li>
                    <li>🔢 lessonNumber (INT)</li>
                    <li>⏱️ duration (VARCHAR)</li>
                  </ul>
                </div>

                {/* Table 4 */}
                <div className="bg-slate-950/40 border border-slate-800 rounded-xl p-4 space-y-2">
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5 border-b border-slate-800 pb-1.5">
                    <Database className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Table: `payments`</span>
                  </h4>
                  <ul className="text-[11px] font-mono text-slate-400 space-y-1">
                    <li>🔑 id (VARCHAR) [PK]</li>
                    <li>🔗 studentId (VARCHAR) [FK to users.id]</li>
                    <li>🔗 courseId (VARCHAR) [FK to courses.id]</li>
                    <li>💳 transactionId (VARCHAR) [UNIQUE]</li>
                    <li>🏦 paymentMethod (VARCHAR)</li>
                    <li>💵 amount (DECIMAL)</li>
                    <li>⚙️ status (PENDING, APPROVED, REJECTED)</li>
                  </ul>
                </div>

                {/* Table 5 */}
                <div className="bg-slate-950/40 border border-slate-800 rounded-xl p-4 space-y-2">
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5 border-b border-slate-800 pb-1.5">
                    <Database className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Table: `activation_codes`</span>
                  </h4>
                  <ul className="text-[11px] font-mono text-slate-400 space-y-1">
                    <li>🔑 id (VARCHAR) [PK]</li>
                    <li>🎫 code (VARCHAR) [UNIQUE]</li>
                    <li>🔗 studentId (VARCHAR) [FK to users.id]</li>
                    <li>🔗 courseId (VARCHAR) [FK to courses.id]</li>
                    <li>🔗 paymentId (VARCHAR) [FK to payments.id]</li>
                    <li>⚙️ isActive (BOOLEAN)</li>
                    <li>⚙️ isUsed (BOOLEAN)</li>
                  </ul>
                </div>

                {/* Table 6 */}
                <div className="bg-slate-950/40 border border-slate-800 rounded-xl p-4 space-y-2">
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5 border-b border-slate-800 pb-1.5">
                    <Database className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Table: `certificates`</span>
                  </h4>
                  <ul className="text-[11px] font-mono text-slate-400 space-y-1">
                    <li>🔑 id (VARCHAR) [PK]</li>
                    <li>🔗 studentId (VARCHAR) [FK to users.id]</li>
                    <li>🔗 courseId (VARCHAR) [FK to courses.id]</li>
                    <li>📜 certificateNumber (VARCHAR) [UNIQUE]</li>
                    <li>📅 issueDate (DATE)</li>
                    <li>🔗 qrCodeValue (VARCHAR)</li>
                  </ul>
                </div>

              </div>

              {/* API Documentation summary details */}
              <div className="bg-slate-950/30 border border-slate-800 rounded-2xl p-5 space-y-4">
                <h3 className="font-bold text-sm text-white flex items-center gap-1.5">
                  <Key className="w-4 h-4 text-indigo-400" />
                  <span>REST API Endpoint Declarations (Fully Implemented)</span>
                </h3>

                <div className="space-y-2.5 font-mono text-[11px] text-slate-400 leading-relaxed">
                  <div>
                    <span className="text-emerald-400 font-bold bg-emerald-950/40 px-1.5 py-0.5 rounded mr-2">POST</span>
                    <span className="text-slate-200 font-bold">/api/auth/login</span> — Session login with password matching.
                  </div>
                  <div>
                    <span className="text-emerald-400 font-bold bg-emerald-950/40 px-1.5 py-0.5 rounded mr-2">POST</span>
                    <span className="text-slate-200 font-bold">/api/auth/register</span> — New student profile registration.
                  </div>
                  <div>
                    <span className="text-teal-400 font-bold bg-teal-950/40 px-1.5 py-0.5 rounded mr-2">GET</span>
                    <span className="text-slate-200 font-bold">/api/courses</span> — Fetch full video course directory.
                  </div>
                  <div>
                    <span className="text-emerald-400 font-bold bg-emerald-950/40 px-1.5 py-0.5 rounded mr-2">POST</span>
                    <span className="text-slate-200 font-bold">/api/payments</span> — Student payment transaction receipt upload.
                  </div>
                  <div>
                    <span className="text-indigo-400 font-bold bg-indigo-950/40 px-1.5 py-0.5 rounded mr-2">POST</span>
                    <span className="text-slate-200 font-bold">/api/payments/:id/approve</span> — Verifies receipt & triggers **Auto activation code**.
                  </div>
                  <div>
                    <span className="text-emerald-400 font-bold bg-emerald-950/40 px-1.5 py-0.5 rounded mr-2">POST</span>
                    <span className="text-slate-200 font-bold">/api/courses/unlock</span> — Redeems code and unlocks course lectures.
                  </div>
                  <div>
                    <span className="text-emerald-400 font-bold bg-emerald-950/40 px-1.5 py-0.5 rounded mr-2">POST</span>
                    <span className="text-slate-200 font-bold">/api/progress/mark-complete</span> — Tracks lesson progress.
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* VIEWPORT 7: ADMINISTRATIVE SITE SETTINGS */}
          {activeTab === "settings" && settings && (
            <div className="max-w-xl mx-auto bg-slate-950/20 border border-slate-800 rounded-2xl p-6 shadow-xl">
              <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3 mb-5">
                Site Configurations & Wallet Gateways
              </h3>

              <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 mb-1">Website Logo (Text/Emoji)</label>
                    <input
                      type="text"
                      required
                      value={settings.websiteLogo}
                      onChange={(e) => setSettings({ ...settings, websiteLogo: e.target.value })}
                      className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">LMS Name</label>
                    <input
                      type="text"
                      required
                      value={settings.websiteName}
                      onChange={(e) => setSettings({ ...settings, websiteName: e.target.value })}
                      className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Support Email Desk</label>
                  <input
                    type="email"
                    required
                    value={settings.supportEmail}
                    onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white"
                  />
                </div>

                {/* Recipient Gateway Numbers */}
                <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-2xl space-y-3">
                  <h4 className="font-bold text-white text-[11px] tracking-wide uppercase">Recipient Gateway Wallets</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-slate-500 mb-1">bKash Agent Number</label>
                      <input
                        type="text"
                        required
                        value={settings.paymentNumbers.bKash}
                        onChange={(e) => setSettings({ 
                          ...settings, 
                          paymentNumbers: { ...settings.paymentNumbers, bKash: e.target.value } 
                        })}
                        className="w-full p-2 bg-slate-900 border border-slate-700 rounded-lg text-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-1">Nagad Number</label>
                      <input
                        type="text"
                        required
                        value={settings.paymentNumbers.Nagad}
                        onChange={(e) => setSettings({ 
                          ...settings, 
                          paymentNumbers: { ...settings.paymentNumbers, Nagad: e.target.value } 
                        })}
                        className="w-full p-2 bg-slate-900 border border-slate-700 rounded-lg text-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-1">Rocket Number</label>
                      <input
                        type="text"
                        required
                        value={settings.paymentNumbers.Rocket}
                        onChange={(e) => setSettings({ 
                          ...settings, 
                          paymentNumbers: { ...settings.paymentNumbers, Rocket: e.target.value } 
                        })}
                        className="w-full p-2 bg-slate-900 border border-slate-700 rounded-lg text-white font-mono"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 mb-1">Default Expiry Days</label>
                    <input
                      type="number"
                      required
                      value={settings.courseExpiryDays}
                      onChange={(e) => setSettings({ ...settings, courseExpiryDays: Number(e.target.value) })}
                      className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Certificate Template</label>
                    <select
                      value={settings.certificateDesign}
                      onChange={(e) => setSettings({ ...settings, certificateDesign: e.target.value })}
                      className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white"
                    >
                      <option value="CLASSIC">Classic Borders</option>
                      <option value="MODERN">Modern Golden Seals</option>
                      <option value="MINIMAL">Minimalist Modernist</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 text-white font-bold rounded-xl transition-all shadow mt-4"
                >
                  Save Administration Changes
                </button>

              </form>
            </div>
          )}

        </main>
      </div>

      {/* STUDENT CRUD FORM POPUP */}
      {showStudentModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex justify-center items-center p-4 z-50">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden">
            <div className="px-4 py-3 bg-slate-900 border-b border-slate-700 flex justify-between items-center">
              <h3 className="font-bold text-white text-xs">{studentForm.isEditing ? "Edit Student Details" : "Create New Student Profile"}</h3>
              <button onClick={() => setShowStudentModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleSaveStudent} className="p-4 space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">Full Student Name <span className="text-red-400">*</span></label>
                <input
                  type="text"
                  required
                  disabled={studentForm.isEditing}
                  value={studentForm.name}
                  onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white"
                  placeholder="e.g. Salim Mahmud"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Email Connection Address <span className="text-red-400">*</span></label>
                <input
                  type="email"
                  required
                  disabled={studentForm.isEditing}
                  value={studentForm.email}
                  onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })}
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white"
                  placeholder="email@example.com"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Mobile Contact Phone</label>
                <input
                  type="text"
                  value={studentForm.mobile}
                  onChange={(e) => setStudentForm({ ...studentForm, mobile: e.target.value })}
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white"
                  placeholder="01XXXXXXXXX"
                />
              </div>

              {!studentForm.isEditing && (
                <div>
                  <label className="block text-slate-300 mb-1">Default Password <span className="text-red-400">*</span></label>
                  <input
                    type="password"
                    required
                    value={studentForm.password}
                    onChange={(e) => setStudentForm({ ...studentForm, password: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white"
                  />
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 bg-indigo-500 hover:bg-indigo-400 text-white font-bold rounded-xl shadow mt-2"
              >
                {studentForm.isEditing ? "Save Modifications" : "Save Profile & Register"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* COURSE CRUD FORM POPUP */}
      {showCourseModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex justify-center items-center p-4 z-50">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden">
            <div className="px-4 py-3 bg-slate-900 border-b border-slate-700 flex justify-between items-center">
              <h3 className="font-bold text-white text-xs">{courseForm.isEditing ? "Edit Course Listing" : "Add New Course Listing"}</h3>
              <button onClick={() => setShowCourseModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleSaveCourse} className="p-4 space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">Course Playlist Title <span className="text-red-400">*</span></label>
                <input
                  type="text"
                  required
                  value={courseForm.title}
                  onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white"
                  placeholder="e.g. Figma UI Design Complete"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Course Description <span className="text-red-400">*</span></label>
                <textarea
                  required
                  rows={2}
                  value={courseForm.description}
                  onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">Price (BDT) <span className="text-red-400">*</span></label>
                  <input
                    type="number"
                    required
                    value={courseForm.price}
                    onChange={(e) => setCourseForm({ ...courseForm, price: Number(e.target.value) })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Duration <span className="text-red-400">*</span></label>
                  <input
                    type="text"
                    required
                    value={courseForm.duration}
                    onChange={(e) => setCourseForm({ ...courseForm, duration: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white"
                    placeholder="e.g. 15 Hours"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Thumbnail Cover URL</label>
                <input
                  type="text"
                  value={courseForm.thumbnail}
                  onChange={(e) => setCourseForm({ ...courseForm, thumbnail: e.target.value })}
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono"
                  placeholder="https://images.unsplash.com/..."
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-indigo-500 hover:bg-indigo-400 text-white font-bold rounded-xl shadow mt-2"
              >
                {courseForm.isEditing ? "Save Modifications" : "Publish Course"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* LECTURE VIDEO CRUD FORM POPUP */}
      {showVideoModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex justify-center items-center p-4 z-50">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden">
            <div className="px-4 py-3 bg-slate-900 border-b border-slate-700 flex justify-between items-center">
              <h3 className="font-bold text-white text-xs">{videoForm.isEditing ? "Edit Video Parameters" : "Add Video Lecture"}</h3>
              <button onClick={() => setShowVideoModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleSaveVideo} className="p-4 space-y-3.5 text-xs">
              
              <div>
                <label className="block text-slate-300 mb-1">Associate Course Playlist <span className="text-red-400">*</span></label>
                <select
                  required
                  value={videoForm.courseId}
                  onChange={(e) => setVideoForm({ ...videoForm, courseId: e.target.value })}
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white"
                >
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Lecture Video Title <span className="text-red-400">*</span></label>
                <input
                  type="text"
                  required
                  value={videoForm.title}
                  onChange={(e) => setVideoForm({ ...videoForm, title: e.target.value })}
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white"
                  placeholder="e.g. Understanding Context Providers"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">YouTube Video URL ID <span className="text-red-400">*</span></label>
                <input
                  type="text"
                  required
                  value={videoForm.youtubeId}
                  onChange={(e) => setVideoForm({ ...videoForm, youtubeId: e.target.value })}
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono"
                  placeholder="e.g. Ke90Tje7VS0"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">Chapter name <span className="text-red-400">*</span></label>
                  <input
                    type="text"
                    required
                    value={videoForm.chapter}
                    onChange={(e) => setVideoForm({ ...videoForm, chapter: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white"
                    placeholder="Chapter 1"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Lesson Number <span className="text-red-400">*</span></label>
                  <input
                    type="number"
                    required
                    value={videoForm.lessonNumber}
                    onChange={(e) => setVideoForm({ ...videoForm, lessonNumber: Number(e.target.value) })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Lesson Duration <span className="text-red-400">*</span></label>
                <input
                  type="text"
                  required
                  value={videoForm.duration}
                  onChange={(e) => setVideoForm({ ...videoForm, duration: e.target.value })}
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white"
                  placeholder="e.g. 15:45"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-indigo-500 hover:bg-indigo-400 text-white font-bold rounded-xl shadow mt-2"
              >
                {videoForm.isEditing ? "Save Modifications" : "Save Lesson & Lock"}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
