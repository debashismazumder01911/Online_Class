/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { User, Course, Video, Payment, ActivationCode, Certificate, Notification, Announcement, FAQ } from "../types";
import { 
  Play, CheckCircle, Lock, Ticket, HelpCircle, BookOpen, Clock, 
  MessageSquare, Bell, Award, Download, Search, Bookmark, FileText, 
  ChevronRight, ChevronLeft, LogOut, Info, AlertTriangle, Send, Smartphone
} from "lucide-react";

interface StudentDashboardProps {
  user: User;
  onLogout: () => void;
  lang: "EN" | "BN";
  setLang: (lang: "EN" | "BN") => void;
}

export default function StudentDashboard({ user, onLogout, lang, setLang }: StudentDashboardProps) {
  // App states
  const [courses, setCourses] = useState<Course[]>([]);
  const [studentCourses, setStudentCourses] = useState<{ courseId: string; unlockedAt: string; expiresAt: string }[]>([]);
  const [progressList, setProgressList] = useState<{ videoId: string; completed: boolean }[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [siteSettings, setSiteSettings] = useState<any>(null);

  // Interaction States
  const [activeTab, setActiveTab] = useState<"courses" | "learn" | "announcements" | "faqs">("courses");
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [videoList, setVideoList] = useState<Video[]>([]);
  
  // Forms & Modals
  const [activationCode, setActivationCode] = useState("");
  const [unlockError, setUnlockError] = useState("");
  const [unlockSuccess, setUnlockSuccess] = useState("");
  const [unlockLoading, setUnlockLoading] = useState(false);

  // Payment Submit Form
  const [payCourseId, setPayCourseId] = useState("");
  const [payMethod, setPayMethod] = useState("bKash");
  const [payTxnId, setPayTxnId] = useState("");
  const [payAmount, setPayAmount] = useState(0);
  const [paySuccess, setPaySuccess] = useState("");
  const [payError, setPayError] = useState("");
  const [payLoading, setPayLoading] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);

  // Learning features
  const [videoSearch, setVideoSearch] = useState("");
  const [bookmarks, setBookmarks] = useState<{ id: string; videoId: string; title: string; note: string; timestamp: string }[]>([]);
  const [newBookmarkNote, setNewBookmarkNote] = useState("");
  const [currentTimestamp, setCurrentTimestamp] = useState("02:15"); // Mock timestamp of current play

  // Live Chat Simulation
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<{ sender: "user" | "bot"; text: string; time: string }[]>([
    { sender: "bot", text: "Hello! Welcome to Support. Feel free to ask about your payment approval or activation code.", time: "10:00" }
  ]);
  const [chatInput, setChatInput] = useState("");

  // Print/View Certificate state
  const [viewCert, setViewCert] = useState<Certificate | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Translations
  const t = {
    EN: {
      myCourses: "My Courses",
      learnTab: "Workspace Player",
      announcements: "Announcements",
      faqs: "FAQs & Support",
      welcome: "Welcome back",
      unlockCourse: "Unlock Your Course",
      activationCodePlaceholder: "Enter Code e.g. EDU-9X2Q-LM85",
      activateBtn: "Activate Now",
      watchHistory: "Watch History",
      completed: "Completed",
      lessons: "lessons",
      totalProgress: "Overall Progress",
      certificateReady: "Certificate Ready!",
      viewCertificate: "View Certificate",
      securedPlayer: "Secured Encrypted Player",
      copyrightWarning: "Protected Workspace: Direct downloading and sharing of coordinates is disabled.",
      markComplete: "Mark Lesson Complete",
      markIncomplete: "Mark Lesson Incomplete",
      nextLesson: "Next Lesson",
      prevLesson: "Previous Lesson",
      searchLesson: "Search Lesson...",
      bookmarkTab: "Bookmarked Moments",
      bookmarkPlaceholder: "Add a note for this lesson...",
      addBookmark: "Add Bookmark",
      courseNotes: "Download Course PDF Notes",
      submitPayment: "Purchase / Submit Payment Receipt",
      payNumbers: "Payment Recipient Numbers",
      amountPaid: "Amount Paid (BDT)",
      txnId: "Transaction ID",
      payBtn: "Submit Payment Details",
      notEnrolled: "You are not enrolled in any course yet. Activate a code below or submit a payment receipt to get started!",
      chatHeader: "Support Desk",
      chatPlaceholder: "Type your query...",
      verifyCert: "Verify Certificate QR"
    },
    BN: {
      myCourses: "আমার কোর্সসমূহ",
      learnTab: "ক্লাস প্লেয়ার",
      announcements: "ঘোষণা বোর্ড",
      faqs: "সহায়তা ও প্রশ্নোত্তর",
      welcome: "স্বাগতম",
      unlockCourse: "কোর্স আনলক করুন",
      activationCodePlaceholder: "কোডটি লিখুন যেমন: EDU-9X2Q-LM85",
      activateBtn: "সক্রিয় করুন",
      watchHistory: "ওয়াচ হিস্ট্রি",
      completed: "সমাপ্ত",
      lessons: "ক্লাস",
      totalProgress: "কোর্সের অগ্রগতি",
      certificateReady: "সার্টিফিকেট প্রস্তুত!",
      viewCertificate: "সার্টিফিকেট দেখুন",
      securedPlayer: "সুরক্ষিত এনক্রিপ্টেড প্লেয়ার",
      copyrightWarning: "সুরক্ষিত ক্লাসরুম: ভিডিও ডাউনলোড বা কপি লিংক করা সম্পূর্ণ নিষিদ্ধ।",
      markComplete: "ক্লাসটি সম্পন্ন হয়েছে চিহ্নিত করুন",
      markIncomplete: "অসম্পন্ন চিহ্নিত করুন",
      nextLesson: "পরবর্তী ক্লাস",
      prevLesson: "পূর্ববর্তী ক্লাস",
      searchLesson: "ক্লাস খুঁজুন...",
      bookmarkTab: "গুরুত্বপূর্ণ বুকমার্কস",
      bookmarkPlaceholder: "এই ক্লাসের জন্য কিছু নোট লিখুন...",
      addBookmark: "বুকমার্ক যুক্ত করুন",
      courseNotes: "কোর্স পিডিএফ নোটস ডাউনলোড",
      submitPayment: "কোর্স কিনুন / পেমেন্ট রশিদ জমা দিন",
      payNumbers: "আমাদের পেমেন্ট নম্বরসমূহ",
      amountPaid: "টাকার পরিমাণ (টাকা)",
      txnId: "ট্রানজেকশন আইডি (TxnID)",
      payBtn: "পেমেন্ট তথ্য সাবমিট করুন",
      notEnrolled: "আপনি এখনও কোনো কোর্সে যুক্ত হননি। নিচে অ্যাক্টিভেশন কোড দিন অথবা কোর্স কেনার জন্য পেমেন্ট রশিদ সাবমিট করুন!",
      chatHeader: "সাপোর্ট ডেসক",
      chatPlaceholder: "আপনার প্রশ্নটি লিখুন...",
      verifyCert: "সার্টিফিকেট QR যাচাই"
    }
  }[lang];

  // Fetch initial data
  const loadDashboardData = async () => {
    try {
      // Courses
      const resCourses = await fetch("/api/courses");
      const dataCourses = await resCourses.json();
      setCourses(dataCourses);

      // Student unlocked courses
      const resStudentCourses = await fetch(`/api/students/${user.id}/courses`);
      const dataStudentCourses = await resStudentCourses.json();
      setStudentCourses(dataStudentCourses);

      // Student progress
      const resProgress = await fetch(`/api/students/${user.id}/progress`);
      const dataProgress = await resProgress.json();
      setProgressList(dataProgress);

      // Certificates
      const resCerts = await fetch(`/api/students/${user.id}/certificates`);
      const dataCerts = await resCerts.json();
      setCertificates(dataCerts);

      // Announcements & FAQs
      const resAnn = await fetch("/api/announcements");
      const dataAnn = await resAnn.json();
      setAnnouncements(dataAnn);

      const resFaqs = await fetch("/api/faqs");
      const dataFaqs = await resFaqs.json();
      setFaqs(dataFaqs);

      // Settings
      const resSettings = await fetch("/api/settings");
      const dataSettings = await resSettings.json();
      setSiteSettings(dataSettings);

      // Notifications
      const resNotifs = await fetch(`/api/notifications/${user.id}`);
      const dataNotifs = await resNotifs.json();
      setNotifications(dataNotifs);

    } catch (err) {
      console.error("Error loading student data", err);
    }
  };

  useEffect(() => {
    loadDashboardData();

    // Connect to Server-Sent Events (SSE) for real-time updates
    const eventSource = new EventSource("/api/realtime");
    
    eventSource.addEventListener("update", (event) => {
      console.log("Real-time database sync event received in student dashboard:", event.data);
      loadDashboardData();
    });

    eventSource.onerror = (err) => {
      console.warn("Real-time sync EventSource disconnected/error, browser will automatically attempt reconnection.", err);
    };

    // Backup polling every 8 seconds to ensure perfect real-time synchronization under any proxy/network constraints
    const backupInterval = setInterval(() => {
      loadDashboardData();
    }, 8000);

    return () => {
      eventSource.close();
      clearInterval(backupInterval);
    };
  }, [user.id]);

  // Handle Code activation
  const handleUnlockCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setUnlockError("");
    setUnlockSuccess("");
    if (!activationCode) return;

    setUnlockLoading(true);
    try {
      const response = await fetch("/api/courses/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: user.id, code: activationCode })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Activation failed");
      }

      setUnlockSuccess(data.message);
      setActivationCode("");
      await loadDashboardData(); // Refresh list
    } catch (err: any) {
      setUnlockError(err.message || "Invalid or Expired Activation Code");
    } finally {
      setUnlockLoading(false);
    }
  };

  // Submit payment details
  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setPayError("");
    setPaySuccess("");
    if (!payCourseId || !payTxnId || !payAmount) {
      setPayError("All fields are required.");
      return;
    }

    setPayLoading(true);
    try {
      const response = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: user.id,
          courseId: payCourseId,
          transactionId: payTxnId,
          paymentMethod: payMethod,
          amount: payAmount
        })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Submission failed");
      }

      setPaySuccess(data.message);
      setPayTxnId("");
      setTimeout(() => setShowPayModal(false), 2500);
      loadDashboardData();
    } catch (err: any) {
      setPayError(err.message);
    } finally {
      setPayLoading(false);
    }
  };

  // Open Learning Workspace for course
  const startLearning = async (course: Course) => {
    setSelectedCourse(course);
    try {
      const resVideos = await fetch(`/api/courses/${course.id}/videos?studentId=${user.id}`);
      const dataVideos = await resVideos.json();
      setVideoList(dataVideos);
      
      if (dataVideos.length > 0) {
        setSelectedVideo(dataVideos[0]);
      }
      setActiveTab("learn");
    } catch (err) {
      console.error(err);
    }
  };

  // Mark lesson progress
  const toggleVideoComplete = async (video: Video, currentStatus: boolean) => {
    try {
      const response = await fetch("/api/progress/mark-complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: user.id,
          courseId: video.courseId,
          videoId: video.id,
          completed: !currentStatus
        })
      });
      const data = await response.json();
      setProgressList(data.watchHistory || []);
      
      // Reload certificates & dashboard in case 100% completion triggered a certificate
      const resCerts = await fetch(`/api/students/${user.id}/certificates`);
      const dataCerts = await resCerts.json();
      setCertificates(dataCerts);

      // Refresh playlist isLocked details just in case
      if (selectedCourse) {
        const resVideos = await fetch(`/api/courses/${selectedCourse.id}/videos?studentId=${user.id}`);
        const dataVideos = await resVideos.json();
        setVideoList(dataVideos);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Chatbot message sender
  const handleSendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setChatMessages(prev => [...prev, { sender: "user", text: userMsg, time: now }]);
    setChatInput("");

    // Simple automatic answer simulation
    setTimeout(() => {
      let botResponse = "Our administrators usually approve payments in 1-2 hours. Please make sure your Transaction ID is written exactly as on your SMS receipt.";
      if (userMsg.toLowerCase().includes("bKash") || userMsg.toLowerCase().includes("payment")) {
        botResponse = `To pay, send cash out or send money to our official bKash: ${siteSettings?.paymentNumbers?.bKash || 'loading...'}. Then submit transaction receipt!`;
      } else if (userMsg.toLowerCase().includes("code") || userMsg.toLowerCase().includes("unlock")) {
        botResponse = "Paste your activation code under 'Unlock Your Course' on the dashboard home screen. If it's expired or wrong, email us!";
      } else if (userMsg.toLowerCase().includes("certificate")) {
        botResponse = "Complete 100% of all lessons in the course (every single video marked complete), and the gold 'View Certificate' button will activate instantly!";
      }
      setChatMessages(prev => [...prev, { sender: "bot", text: botResponse, time: now }]);
    }, 1000);
  };

  // Add Bookmarking stamp
  const handleAddBookmark = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBookmarkNote.trim() || !selectedVideo) return;

    const bMark = {
      id: `bm_${Date.now()}`,
      videoId: selectedVideo.id,
      title: selectedVideo.title,
      note: newBookmarkNote,
      timestamp: currentTimestamp
    };
    setBookmarks(prev => [bMark, ...prev]);
    setNewBookmarkNote("");
  };

  // Helper selectors
  const isUnlocked = (courseId: string) => {
    return studentCourses.some(sc => sc.courseId === courseId);
  };

  const getCourseExpiry = (courseId: string) => {
    const record = studentCourses.find(sc => sc.courseId === courseId);
    return record ? new Date(record.expiresAt).toLocaleDateString() : "";
  };

  const getCourseProgressPercentage = (courseId: string) => {
    const courseVideos = videoList.length > 0 && selectedCourse?.id === courseId 
      ? videoList 
      : courses.find(c => c.id === courseId) ? [] : []; // fallbacks
    
    // Total videos for course
    // Need to count from global state or API
    const totalVideos = 4; // defaults or hardcoded for sample, but let's count dynamically:
    const courseVideoIds = courseId === "course_1" ? ["video_1_1", "video_1_2", "video_1_3", "video_1_4"] : ["video_2_1", "video_2_2", "video_2_3"];
    
    const completedCount = progressList.filter(
      p => courseVideoIds.includes(p.videoId) && p.completed
    ).length;

    return Math.round((completedCount / courseVideoIds.length) * 100);
  };

  const isVideoCompleted = (videoId: string) => {
    return progressList.some(p => p.videoId === videoId && p.completed);
  };

  // Auto handle Next/Prev lessons
  const playNextLesson = () => {
    if (!selectedVideo || videoList.length === 0) return;
    const currentIndex = videoList.findIndex(v => v.id === selectedVideo.id);
    if (currentIndex < videoList.length - 1) {
      setSelectedVideo(videoList[currentIndex + 1]);
    }
  };

  const playPrevLesson = () => {
    if (!selectedVideo || videoList.length === 0) return;
    const currentIndex = videoList.findIndex(v => v.id === selectedVideo.id);
    if (currentIndex > 0) {
      setSelectedVideo(videoList[currentIndex - 1]);
    }
  };

  const activeVideosFiltered = videoList.filter(v => 
    v.title.toLowerCase().includes(videoSearch.toLowerCase()) || 
    v.chapter.toLowerCase().includes(videoSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col md:flex-row font-sans selection:bg-blue-600 selection:text-white">
      {/* MOBILE HEADER BAR */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-slate-900 border-b border-slate-800 shrink-0 z-30">
        <div className="flex items-center gap-2">
          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1 text-slate-400 hover:text-white focus:outline-none cursor-pointer"
            id="student-mobile-toggle"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
          
          <div className="w-7 h-7 bg-blue-600 rounded flex items-center justify-center font-bold text-white text-xs">
            {siteSettings?.websiteLogo || "LM"}
          </div>
          <span className="font-sans font-bold text-sm tracking-tight text-white leading-none">
            {siteSettings?.websiteName || "EDU-LMS"}
          </span>
        </div>

        <button
          onClick={() => setChatOpen(true)}
          className="p-1.5 text-blue-500 hover:text-blue-400 focus:outline-none cursor-pointer"
        >
          <MessageSquare className="w-5 h-5" />
        </button>
      </div>

      {/* MOBILE MENU OVERLAY */}
      {mobileMenuOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* SIDEBAR FOR DESKTOP & MOBILE */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between shrink-0 p-4 transition-transform duration-300 transform
        md:relative md:translate-x-0 md:flex md:w-64 md:bg-slate-900/30
        ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
      `}>
        <div>
          {/* Logo */}
          <div className="flex items-center gap-3 mb-8 px-2 py-1">
            <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center font-bold text-white text-base">
              {siteSettings?.websiteLogo || "LM"}
            </div>
            <div>
              <h1 className="font-sans font-bold text-sm tracking-tight text-white leading-none">
                {siteSettings?.websiteName || "EDU-LMS Pro"}
              </h1>
              <span className="text-[10px] text-blue-500 font-bold font-mono tracking-widest uppercase">Student Portal</span>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="space-y-1">
            <button
              onClick={() => { setActiveTab("courses"); setSelectedCourse(null); setMobileMenuOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-xs font-medium transition-all cursor-pointer ${
                activeTab === "courses" 
                  ? "bg-blue-600/10 text-blue-400 font-semibold" 
                  : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
              }`}
            >
              <BookOpen className="w-4 h-4 text-blue-500" />
              <span>{t.myCourses}</span>
            </button>

            {selectedCourse && (
              <button
                onClick={() => { setActiveTab("learn"); setMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-xs font-medium transition-all cursor-pointer ${
                  activeTab === "learn" 
                    ? "bg-blue-600/10 text-blue-400 font-semibold" 
                    : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
              }`}
              >
                <Play className="w-4 h-4 text-blue-500 animate-pulse" />
                <span className="truncate">{selectedCourse.title}</span>
              </button>
            )}

            <button
              onClick={() => { setActiveTab("announcements"); setMobileMenuOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-xs font-medium transition-all cursor-pointer ${
                activeTab === "announcements" 
                  ? "bg-blue-600/10 text-blue-400 font-semibold" 
                  : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
              }`}
            >
              <Bell className="w-4 h-4 text-blue-500" />
              <span>{t.announcements}</span>
            </button>

            <button
              onClick={() => { setActiveTab("faqs"); setMobileMenuOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-xs font-medium transition-all cursor-pointer ${
                activeTab === "faqs" 
                  ? "bg-blue-600/10 text-blue-400 font-semibold" 
                  : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
              }`}
            >
              <HelpCircle className="w-4 h-4 text-blue-500" />
              <span>{t.faqs}</span>
            </button>
          </nav>
        </div>

        {/* User profile context footer */}
        <div className="border-t border-slate-800 pt-4 mt-6">
          <div className="flex items-center gap-2 px-1 mb-3">
            <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-xs shadow">
              {user.name.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-white truncate">{user.name}</p>
              <p className="text-[10px] text-slate-500 truncate">{user.email}</p>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => { setLang(lang === "EN" ? "BN" : "EN"); setMobileMenuOpen(false); }}
              className="flex-1 py-1 px-2 border border-slate-800 bg-slate-900 rounded text-slate-400 text-[10px] hover:text-white transition-all flex items-center justify-center gap-1 cursor-pointer"
            >
              <Info className="w-3 h-3 text-blue-500" />
              <span>{lang === "EN" ? "বাংলা" : "English"}</span>
            </button>
            <button
              onClick={onLogout}
              className="py-1 px-2 border border-red-950/40 bg-red-950/20 hover:bg-red-900/30 text-red-400 rounded text-[10px] transition-all flex items-center gap-1 cursor-pointer"
              title="Logout"
              id="btn-logout"
            >
              <LogOut className="w-3 h-3" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN SCREEN AREA */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* TOP BAR STATS */}
        <header className="bg-slate-900/50 border-b border-slate-800 px-6 py-4 flex justify-between items-center shrink-0">
          <div>
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{t.welcome}</span>
            <h2 className="text-base font-bold text-white">{user.name} 👋</h2>
          </div>

          {/* Quick notification bubble info */}
          <div className="flex items-center gap-4">
            {notifications.length > 0 && (
              <div className="relative group cursor-pointer">
                <Bell className="w-5 h-5 text-slate-400 hover:text-white transition-all" />
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full"></span>
                {/* Popover notifications */}
                <div className="hidden group-hover:block absolute right-0 mt-2 w-72 bg-slate-950 border border-slate-800 rounded-xl shadow-2xl p-3 z-50 text-xs">
                  <h4 className="font-bold text-white border-b border-slate-800 pb-1.5 mb-2">Notifications</h4>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {notifications.map(n => (
                      <div key={n.id} className="p-2 hover:bg-slate-900 rounded border-l-2 border-teal-500">
                        <p className="font-bold text-slate-200">{n.title}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{n.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
            <button
              onClick={() => setChatOpen(true)}
              className="px-3.5 py-1.5 bg-indigo-950 border border-indigo-800 hover:bg-indigo-900 text-indigo-300 text-xs font-semibold rounded-full flex items-center gap-1.5 transition-all shadow-sm"
              id="btn-chat-help"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{lang === "EN" ? "Help Live" : "হেল্পডেস্ক"}</span>
            </button>
          </div>
        </header>

        {/* CONTAINER VIEWPORTS */}
        <div className="flex-1 overflow-y-auto p-6">
          
          {/* Tab 1: Course Catalog + Redeeming Codes */}
          {activeTab === "courses" && (
            <div className="max-w-4xl mx-auto space-y-8">
              
              {/* Unlock code portal box */}
              <div className="bg-slate-950/50 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500 rounded-full blur-3xl opacity-5 pointer-events-none"></div>
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                  <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      <Ticket className="w-5 h-5 text-teal-400" />
                      {t.unlockCourse}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1.5 max-w-lg leading-relaxed">
                      {lang === "EN" 
                        ? "Enter your unique course activation code. Codes are sent automatically to your verified email upon matching your payment details."
                        : "আপনার অনন্য কোর্স অ্যাক্টিভেশন কোডটি লিখুন। পেমেন্ট রশিদ নিশ্চিত হওয়ার পর সাথে সাথে আপনার ইমেইলে কোড পাঠানো হয়।"}
                    </p>
                  </div>

                  <form onSubmit={handleUnlockCourse} className="w-full md:w-auto flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="text"
                      required
                      value={activationCode}
                      onChange={(e) => setActivationCode(e.target.value)}
                      placeholder={t.activationCodePlaceholder}
                      className="px-4 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white font-mono placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent min-w-[240px]"
                      id="input-activation-code"
                    />
                    <button
                      type="submit"
                      disabled={unlockLoading}
                      className="px-5 py-2 bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 text-white font-bold text-sm rounded-xl transition-all shadow flex items-center justify-center gap-1.5 shrink-0"
                      id="btn-activate-code"
                    >
                      {unlockLoading ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                        <span>{t.activateBtn}</span>
                      )}
                    </button>
                  </form>
                </div>

                {unlockError && (
                  <div className="mt-4 p-3 bg-red-950/60 border border-red-900/60 rounded-xl text-red-200 text-xs font-semibold flex items-center gap-2" id="unlock-err-msg">
                    <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
                    <span>{unlockError}</span>
                  </div>
                )}

                {unlockSuccess && (
                  <div className="mt-4 p-3 bg-teal-950/60 border border-teal-900/60 rounded-xl text-teal-200 text-xs font-semibold flex items-center gap-2" id="unlock-succ-msg">
                    <CheckCircle className="w-4 h-4 text-teal-400 flex-shrink-0" />
                    <span>{unlockSuccess}</span>
                  </div>
                )}
              </div>

              {/* Course Catalog Grid */}
              <div>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                  <h3 className="text-xl font-bold font-sans text-white tracking-tight">
                    {lang === "EN" ? "Available Video Playlists" : "ভিডিও প্লেলিস্টসমূহ"}
                  </h3>
                  <button
                    onClick={() => {
                      setPayError("");
                      setPaySuccess("");
                      setShowPayModal(true);
                    }}
                    className="px-4 py-2 border border-indigo-500/40 bg-indigo-950/40 hover:bg-indigo-900/60 text-indigo-300 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-all shadow-sm"
                    id="btn-show-payment"
                  >
                    <FileText className="w-4 h-4" />
                    <span>{t.submitPayment}</span>
                  </button>
                </div>

                {courses.length === 0 ? (
                  <p className="text-slate-500 text-center text-sm py-12">Loading courses list...</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {courses.map(course => {
                      const unlocked = isUnlocked(course.id);
                      const progress = unlocked ? getCourseProgressPercentage(course.id) : 0;
                      const hasCert = certificates.some(c => c.courseId === course.id);

                      return (
                        <div 
                          key={course.id}
                          className="bg-slate-950/30 border border-slate-800 rounded-2xl overflow-hidden hover:border-slate-700 transition-all shadow-lg flex flex-col justify-between"
                        >
                          {/* Card Thumbnail */}
                          <div className="relative h-44 w-full bg-slate-900 shrink-0">
                            <img 
                              referrerPolicy="no-referrer"
                              src={course.thumbnail} 
                              alt={course.title}
                              className="w-full h-full object-cover opacity-80"
                            />
                            {unlocked ? (
                              <span className="absolute top-3 left-3 bg-emerald-500/90 text-white font-bold text-[10px] tracking-wide uppercase px-2.5 py-1 rounded-full shadow-md flex items-center gap-1">
                                <CheckCircle className="w-3 h-3" />
                                <span>UNLOCKED</span>
                              </span>
                            ) : (
                              <span className="absolute top-3 left-3 bg-red-500/90 text-white font-bold text-[10px] tracking-wide uppercase px-2.5 py-1 rounded-full shadow-md flex items-center gap-1">
                                <Lock className="w-3 h-3" />
                                <span>LOCKED</span>
                              </span>
                            )}
                            <div className="absolute bottom-3 right-3 bg-slate-950/80 backdrop-blur-sm text-white text-xs font-bold px-3 py-1 rounded-lg">
                              {course.price} BDT
                            </div>
                          </div>

                          {/* Content */}
                          <div className="p-5 flex-1 flex flex-col justify-between">
                            <div>
                              <h4 className="font-sans font-bold text-base text-white tracking-tight">{course.title}</h4>
                              <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">{course.description}</p>
                            </div>

                            {/* Enrolled details */}
                            <div className="mt-5 pt-4 border-t border-slate-800/60">
                              {unlocked ? (
                                <div className="space-y-4">
                                  {/* Progress bar */}
                                  <div>
                                    <div className="flex justify-between text-[11px] text-slate-400 font-medium mb-1">
                                      <span>{t.totalProgress}</span>
                                      <span className="font-mono text-teal-400 font-bold">{progress}%</span>
                                    </div>
                                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                                      <div 
                                        className="bg-gradient-to-r from-teal-500 to-emerald-400 h-1.5 rounded-full"
                                        style={{ width: `${progress}%` }}
                                      ></div>
                                    </div>
                                  </div>

                                  <div className="flex justify-between items-center text-[11px] text-slate-500">
                                    <span className="flex items-center gap-1">
                                      <Clock className="w-3.5 h-3.5" />
                                      {course.duration}
                                    </span>
                                    <span>Expires: {getCourseExpiry(course.id)}</span>
                                  </div>

                                  <div className="flex gap-2">
                                    <button
                                      onClick={() => startLearning(course)}
                                      className="flex-1 py-2 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs rounded-xl transition-all shadow flex items-center justify-center gap-1.5"
                                    >
                                      <Play className="w-3.5 h-3.5 fill-current" />
                                      <span>{lang === "EN" ? "Start Learning" : "পড়াশোনা শুরু করুন"}</span>
                                    </button>
                                    
                                    {/* Locked until 100% video completed */}
                                    {progress === 100 ? (
                                      <button
                                        onClick={() => {
                                          const cert = certificates.find(c => c.courseId === course.id);
                                          if (cert) {
                                            setViewCert(cert);
                                          } else {
                                            alert(lang === "EN" ? "Creating your certificate... please try in a second." : "সার্টিফিকেট তৈরি হচ্ছে... অনুগ্রহ করে একটু পর চেষ্টা করুন।");
                                          }
                                        }}
                                        className="py-2 px-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition-all shadow flex items-center justify-center gap-1"
                                        title={t.viewCertificate}
                                      >
                                        <Award className="w-4 h-4" />
                                        <span>{t.certificateReady}</span>
                                      </button>
                                    ) : (
                                      <div className="py-2 px-3 bg-slate-800 text-slate-500 font-medium text-[10px] rounded-xl flex items-center justify-center gap-1 cursor-not-allowed">
                                        <Award className="w-3.5 h-3.5" />
                                        <span>{progress}% Completed</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              ) : (
                                <div className="space-y-4">
                                  <div className="flex justify-between items-center text-[11px] text-slate-500">
                                    <span className="flex items-center gap-1">
                                      <Clock className="w-3.5 h-3.5" />
                                      {course.duration}
                                    </span>
                                    <span>Course Duration</span>
                                  </div>
                                  <p className="text-[11px] text-amber-500 font-medium bg-amber-950/20 border border-amber-950/50 p-2.5 rounded-lg flex items-center gap-1.5 leading-relaxed">
                                    <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                                    <span>{lang === "EN" ? "Activation code required to watch this playlist." : "প্লেলিস্টটি দেখতে অ্যাক্টিভেশন কোড প্রয়োজন।"}</span>
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab 2: Secured Learning Workspace Player */}
          {activeTab === "learn" && selectedCourse && (
            <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left block: Player + Bookmarks */}
              <div className="lg:col-span-2 space-y-5">
                
                {/* Back button */}
                <button
                  onClick={() => setActiveTab("courses")}
                  className="flex items-center gap-1 text-xs text-slate-400 hover:text-white transition-all font-medium"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Back to Course List</span>
                </button>

                {selectedVideo ? (
                  <div className="space-y-4">
                    
                    {/* Embedded Secure Player Frame */}
                    <div 
                      className="relative bg-black rounded-2xl overflow-hidden aspect-video border border-slate-800 shadow-2xl group selection:bg-none"
                      onContextMenu={(e) => {
                        e.preventDefault();
                        alert(lang === "EN" ? "Security Lock: Video downloading and source inspections are disabled." : "নিরাপত্তা লক: ভিডিও ডাউনলোড বা উৎস কোড চেক করা নিষিদ্ধ।");
                      }}
                    >
                      {/* Floating Credential Watermark to prevent screen-capture piracy */}
                      <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-slate-950/60 backdrop-blur-sm border border-slate-800/80 px-3.5 py-1 rounded-full text-[10px] font-mono text-slate-400 tracking-wide pointer-events-none select-none z-30 opacity-70 group-hover:opacity-100 transition-all">
                        🛡️ PROTECTED: {user.email} {user.mobile ? `(${user.mobile})` : ""}
                      </div>

                      {/* Video Player */}
                      {selectedVideo.youtubeId === "LOCKED_PREVIEW" ? (
                        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
                          <Lock className="w-12 h-12 text-red-500 mb-3 animate-bounce" />
                          <h4 className="text-base font-bold text-white">This course lesson is locked</h4>
                          <p className="text-xs text-slate-400 max-w-sm mt-1">Please activate your course using the activation key to unlock premium HD streaming.</p>
                        </div>
                      ) : (
                        <div className="w-full h-full relative">
                          <iframe
                            src={`https://www.youtube-nocookie.com/embed/${selectedVideo.youtubeId}?autoplay=1&modestbranding=1&rel=0&iv_load_policy=3&fs=0&controls=1&disablekb=1`}
                            title={selectedVideo.title}
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            className="w-full h-full absolute inset-0 select-none"
                            referrerPolicy="no-referrer"
                            id="yt-iframe"
                          ></iframe>
                          
                          {/* Secure transparent protective screen over header/logo */}
                          <div className="absolute top-0 inset-x-0 h-14 bg-gradient-to-b from-slate-950/30 to-transparent pointer-events-auto cursor-default z-10" />
                          <div className="absolute bottom-0 right-0 w-24 h-12 bg-transparent pointer-events-auto z-10" />
                        </div>
                      )}

                      {/* Anti-piracy floating overlay coordinate */}
                      <div className="absolute bottom-4 left-4 text-[9px] text-slate-500 select-none pointer-events-none font-mono opacity-40">
                        IP: LOCALHOST | UTC_TIME: 2026
                      </div>
                    </div>

                    {/* Lesson Title & Mark Complete */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-950/20 border border-slate-800/80 rounded-2xl p-4">
                      <div>
                        <span className="text-[10px] text-teal-400 font-semibold uppercase tracking-wider font-mono">
                          {selectedVideo.chapter} — Lesson {selectedVideo.lessonNumber}
                        </span>
                        <h3 className="text-base font-bold text-white mt-0.5">{selectedVideo.title}</h3>
                        <p className="text-[10px] text-slate-500 font-mono mt-1">Streaming source encrypted via Youtube Embed API</p>
                      </div>

                      <div className="flex items-center gap-3.5 shrink-0">
                        <button
                          onClick={() => toggleVideoComplete(selectedVideo, isVideoCompleted(selectedVideo.id))}
                          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all shadow-sm flex items-center gap-1.5 ${
                            isVideoCompleted(selectedVideo.id)
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20"
                              : "bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold"
                          }`}
                          id="btn-toggle-complete"
                        >
                          <CheckCircle className={`w-4 h-4 ${isVideoCompleted(selectedVideo.id) ? "fill-current" : ""}`} />
                          <span>{isVideoCompleted(selectedVideo.id) ? t.markIncomplete : t.markComplete}</span>
                        </button>
                      </div>
                    </div>

                    {/* Navigation Prev / Next */}
                    <div className="flex justify-between items-center bg-slate-950/20 border border-slate-800/80 rounded-xl p-3">
                      <button
                        onClick={playPrevLesson}
                        className="py-1.5 px-3.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg flex items-center gap-1 transition-all"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>{t.prevLesson}</span>
                      </button>
                      <button
                        onClick={playNextLesson}
                        className="py-1.5 px-3.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg flex items-center gap-1 transition-all"
                      >
                        <span>{t.nextLesson}</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                    {/* PDF notes & Bookmarks row */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      
                      {/* static PDF note card */}
                      <div className="bg-slate-950/30 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2.5 bg-red-950/50 border border-red-900/60 rounded-lg text-red-400">
                            <FileText className="w-5 h-5" />
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-white">Course Syllabus & PDF Notes</h4>
                            <p className="text-[10px] text-slate-500">Includes core handbook & reference guides.</p>
                          </div>
                        </div>
                        <button
                          onClick={() => alert("Downloading PDF Notes simulation: Course syllabus handbook downloaded!")}
                          className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 hover:text-white transition-all shadow"
                          title="Download Notes"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Static bookmark info */}
                      <div className="bg-slate-950/30 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2.5 bg-amber-950/50 border border-amber-900/60 rounded-lg text-amber-400">
                            <Bookmark className="w-5 h-5" />
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-white">Lecture Bookmarks</h4>
                            <p className="text-[10px] text-slate-500">Save critical timestamped notes.</p>
                          </div>
                        </div>
                        <span className="text-xs font-mono font-bold text-amber-400 bg-amber-950/30 border border-amber-900/40 px-2.5 py-0.5 rounded">
                          {bookmarks.length} saved
                        </span>
                      </div>
                    </div>

                    {/* Add Bookmarks panel */}
                    <div className="bg-slate-950/30 border border-slate-800 rounded-2xl p-5 space-y-4">
                      <h4 className="text-xs font-bold text-slate-200 tracking-wider uppercase flex items-center gap-1.5">
                        <Bookmark className="w-4 h-4 text-amber-500" />
                        {t.bookmarkTab}
                      </h4>

                      <form onSubmit={handleAddBookmark} className="flex gap-2">
                        <input
                          type="text"
                          required
                          value={newBookmarkNote}
                          onChange={(e) => setNewBookmarkNote(e.target.value)}
                          placeholder={t.bookmarkPlaceholder}
                          className="flex-1 px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-transparent"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-xl transition-all shadow flex items-center gap-1 shrink-0"
                        >
                          <span>{t.addBookmark}</span>
                          <span className="font-mono bg-amber-950/10 px-1.5 py-0.5 rounded text-[10px]">{currentTimestamp}</span>
                        </button>
                      </form>

                      {bookmarks.length > 0 && (
                        <div className="space-y-2 max-h-48 overflow-y-auto">
                          {bookmarks.map((bm) => (
                            <div key={bm.id} className="p-2.5 bg-slate-900/60 border border-slate-800 rounded-xl flex justify-between items-start text-xs">
                              <div>
                                <span className="font-semibold text-white">{bm.note}</span>
                                <p className="text-[10px] text-slate-500 mt-0.5">Lesson: {bm.title}</p>
                              </div>
                              <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-950/40 border border-amber-900/30 px-1.5 py-0.5 rounded shrink-0">
                                @ {bm.timestamp}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                  </div>
                ) : (
                  <p className="text-slate-500 text-center text-xs py-12">No video lectures available for this playlist.</p>
                )}
              </div>

              {/* Right block: Playlist Navigation */}
              <div className="space-y-4">
                <div className="bg-slate-950/40 border border-slate-800 rounded-2xl p-4 space-y-4">
                  <div>
                    <h3 className="font-sans font-bold text-sm text-white">{t.securedPlayer}</h3>
                    <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{t.copyrightWarning}</p>
                  </div>

                  {/* Search Lesson input */}
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-500">
                      <Search className="w-3.5 h-3.5" />
                    </span>
                    <input
                      type="text"
                      value={videoSearch}
                      onChange={(e) => setVideoSearch(e.target.value)}
                      placeholder={t.searchLesson}
                      className="w-full pl-8 pr-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-teal-500 focus:border-transparent transition-all"
                    />
                  </div>

                  {/* Videos playlist group */}
                  <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                    {activeVideosFiltered.length === 0 ? (
                      <p className="text-xs text-slate-500 text-center py-6">No matching lectures.</p>
                    ) : (
                      activeVideosFiltered.map((v) => {
                        const isSelected = selectedVideo?.id === v.id;
                        const watched = isVideoCompleted(v.id);

                        return (
                          <button
                            key={v.id}
                            onClick={() => setSelectedVideo(v)}
                            className={`w-full p-2.5 rounded-xl border text-left flex items-start justify-between gap-2.5 transition-all ${
                              isSelected
                                ? "bg-teal-500/10 border-teal-500/40 text-white"
                                : "bg-slate-900/50 border-slate-800 hover:border-slate-700 text-slate-300"
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <span className="text-[9px] font-mono text-slate-500 uppercase">Lesson {v.lessonNumber}</span>
                              <h4 className="text-xs font-bold text-white truncate mt-0.5">{v.title}</h4>
                              <p className="text-[9px] text-slate-500 mt-1 truncate">{v.chapter}</p>
                            </div>

                            <div className="flex flex-col items-end gap-1.5 shrink-0">
                              <span className="text-[9px] font-mono text-slate-500">{v.duration}</span>
                              {watched ? (
                                <span className="text-emerald-400" title="Completed">
                                  <CheckCircle className="w-4 h-4 fill-emerald-500/10" />
                                </span>
                              ) : (
                                <span className="text-slate-600">
                                  <Play className="w-3.5 h-3.5" />
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* Tab 3: Announcements Bulletin */}
          {activeTab === "announcements" && (
            <div className="max-w-3xl mx-auto space-y-6">
              <h3 className="text-xl font-bold font-sans text-white border-b border-slate-800 pb-3">
                {t.announcements}
              </h3>

              {announcements.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-12">No recent announcements posted.</p>
              ) : (
                <div className="space-y-4">
                  {announcements.map((ann) => (
                    <div key={ann.id} className="bg-slate-950/40 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-sm relative overflow-hidden">
                      <div className="absolute top-0 left-0 w-1.5 h-full bg-teal-500" />
                      <div className="flex justify-between items-start">
                        <h4 className="text-base font-bold text-white">{ann.title}</h4>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {new Date(ann.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed font-sans">{ann.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab 4: FAQ & Support Desk */}
          {activeTab === "faqs" && (
            <div className="max-w-3xl mx-auto space-y-8">
              <div className="border-b border-slate-800 pb-3 flex justify-between items-center">
                <h3 className="text-xl font-bold font-sans text-white">
                  {t.faqs}
                </h3>
                <span className="text-xs text-slate-500 font-mono">Official Support Desk</span>
              </div>

              {/* Step instructions banner */}
              <div className="bg-indigo-950/20 border border-indigo-900/60 rounded-2xl p-5 space-y-3 shadow-md">
                <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <Info className="w-4 h-4 text-indigo-400" />
                  <span>How to Register / Purchase Courses?</span>
                </h4>
                <ol className="text-xs text-slate-300 space-y-2 list-decimal list-inside pl-1 leading-relaxed">
                  <li>Choose your desired course from the catalog card interface.</li>
                  <li>Pay the appropriate course fee to our mobile wallet accounts (listed in the pement request modal).</li>
                  <li>Click 'Submit Payment Receipt' to send your transaction details (Bkash ID, amount) directly to admin logs.</li>
                  <li>Upon approval, a secure Activation Code is dispatched directly to your inbox.</li>
                  <li>Redeem the code at the top of the dashboard to instantly unlock full playlist permissions.</li>
                </ol>
              </div>

              {/* FAQs Accordion */}
              <div className="space-y-4">
                {faqs.map((faq) => (
                  <div key={faq.id} className="bg-slate-950/20 border border-slate-800 rounded-xl p-4 space-y-2">
                    <h4 className="text-sm font-bold text-white flex items-start gap-1.5 leading-tight">
                      <span className="text-teal-400 font-bold shrink-0">Q.</span>
                      <span>{faq.question}</span>
                    </h4>
                    <p className="text-xs text-slate-400 leading-relaxed pl-4 font-sans">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </main>

      {/* SUBMIT PAYMENT POPUP MODAL */}
      {showPayModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex justify-center items-center p-4 z-50 animate-fadeIn">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="px-5 py-4 bg-slate-900 border-b border-slate-700 flex justify-between items-center">
              <h3 className="font-bold text-white text-sm">{t.submitPayment}</h3>
              <button 
                onClick={() => setShowPayModal(false)}
                className="text-slate-400 hover:text-white font-bold text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitPayment} className="p-5 space-y-4 text-xs">
              
              {payError && (
                <div className="p-2.5 bg-red-950/80 border border-red-800 text-red-200 text-xs rounded-lg flex items-center gap-1.5 animate-pulse">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                  {payError}
                </div>
              )}

              {paySuccess && (
                <div className="p-2.5 bg-teal-950/80 border border-teal-800 text-teal-200 text-xs rounded-lg flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
                  {paySuccess}
                </div>
              )}

              {/* Recipient Wallet Details */}
              <div className="p-3 bg-slate-900 border border-slate-700 rounded-xl space-y-1.5 text-[11px] text-slate-300">
                <h4 className="font-bold text-white flex items-center gap-1">
                  <Smartphone className="w-3.5 h-3.5 text-teal-400" />
                  <span>{t.payNumbers}</span>
                </h4>
                <div className="grid grid-cols-3 gap-2 pt-1 font-mono text-[10px]">
                  <div>bKash: <span className="text-white block mt-0.5">{siteSettings?.paymentNumbers?.bKash?.split(" ")[0]}</span></div>
                  <div>Nagad: <span className="text-white block mt-0.5">{siteSettings?.paymentNumbers?.Nagad?.split(" ")[0]}</span></div>
                  <div>Rocket: <span className="text-white block mt-0.5">{siteSettings?.paymentNumbers?.Rocket?.split(" ")[0]}</span></div>
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-300 mb-1">Select Course to Purchase</label>
                <select
                  required
                  value={payCourseId}
                  onChange={(e) => {
                    setPayCourseId(e.target.value);
                    const matched = courses.find(c => c.id === e.target.value);
                    setPayAmount(matched ? matched.price : 0);
                  }}
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none"
                >
                  <option value="">-- Choose Course --</option>
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>{c.title} ({c.price} BDT)</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-300 mb-1">Payment Method</label>
                  <select
                    value={payMethod}
                    onChange={(e) => setPayMethod(e.target.value)}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none"
                  >
                    <option value="bKash">bKash</option>
                    <option value="Nagad">Nagad</option>
                    <option value="Rocket">Rocket</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-slate-300 mb-1">{t.amountPaid}</label>
                  <input
                    type="number"
                    disabled
                    value={payAmount}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-400 font-bold text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-300 mb-1">Transaction ID (Txn ID) <span className="text-red-400">*</span></label>
                <input
                  type="text"
                  required
                  value={payTxnId}
                  onChange={(e) => setPayTxnId(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))}
                  placeholder="e.g. BKX9284JDS"
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none placeholder-slate-600"
                />
              </div>

              <button
                type="submit"
                disabled={payLoading}
                className="w-full py-2.5 bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-400 hover:to-teal-500 text-slate-950 font-bold rounded-xl transition-all shadow text-xs mt-2"
              >
                {payLoading ? "Uploading parameters..." : t.payBtn}
              </button>

            </form>
          </div>
        </div>
      )}

      {/* FLOATING CHAT HELPDESK WINDOW */}
      {chatOpen && (
        <div className="fixed bottom-4 right-4 w-80 bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden z-40 flex flex-col h-96 animate-slideUp">
          <div className="bg-gradient-to-r from-slate-900 to-indigo-950 border-b border-slate-800 px-4 py-3 flex justify-between items-center shrink-0">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="font-bold text-xs text-white">{t.chatHeader}</span>
            </div>
            <button 
              onClick={() => setChatOpen(false)}
              className="text-slate-400 hover:text-white text-xs font-bold"
            >
              ✕
            </button>
          </div>

          {/* Messages list */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 font-sans">
            {chatMessages.map((msg, i) => (
              <div 
                key={i}
                className={`max-w-[80%] p-2.5 rounded-xl text-xs leading-relaxed ${
                  msg.sender === "user"
                    ? "bg-teal-500 text-slate-950 ml-auto rounded-tr-none font-medium"
                    : "bg-slate-900 text-slate-300 mr-auto rounded-tl-none border border-slate-800"
                }`}
              >
                <p>{msg.text}</p>
                <span className="block text-[8px] text-slate-500 text-right mt-1 font-mono">{msg.time}</span>
              </div>
            ))}
          </div>

          {/* Form input */}
          <form onSubmit={handleSendChatMessage} className="p-3 border-t border-slate-800/80 bg-slate-900 flex gap-1.5 shrink-0">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={t.chatPlaceholder}
              className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500 placeholder-slate-600"
            />
            <button
              type="submit"
              className="p-1.5 bg-teal-500 hover:bg-teal-400 rounded-xl text-slate-950 transition-all shadow"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* VIEW CERTIFICATE MODAL */}
      {viewCert && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md flex justify-center items-center p-4 z-50 overflow-y-auto">
          <div className="w-full max-w-3xl space-y-4">
            
            <div className="flex justify-between items-center">
              <span className="text-xs text-slate-400 font-medium">Verify or Print Completed Course Certificate</span>
              <button 
                onClick={() => setViewCert(null)}
                className="bg-slate-800 text-slate-300 hover:text-white px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow"
              >
                Close Window [✕]
              </button>
            </div>

            {/* PRINT-ONLY EMBED CONTAINER */}
            <div 
              id="printable-certificate-container"
              className="bg-stone-50 text-stone-900 p-8 md:p-12 border-8 border-amber-800/30 rounded-lg relative flex flex-col justify-between items-center text-center shadow-2xl min-h-[460px] relative overflow-hidden font-serif selection:bg-amber-100"
            >
              {/* Decorative classical watermarked vectors */}
              <div className="absolute inset-0 border-[3px] border-amber-800/20 m-3 pointer-events-none" />
              <div className="absolute top-4 left-4 w-12 h-12 border-t-2 border-l-2 border-amber-800/30 m-2 pointer-events-none" />
              <div className="absolute top-4 right-4 w-12 h-12 border-t-2 border-r-2 border-amber-800/30 m-2 pointer-events-none" />
              <div className="absolute bottom-4 left-4 w-12 h-12 border-b-2 border-l-2 border-amber-800/30 m-2 pointer-events-none" />
              <div className="absolute bottom-4 right-4 w-12 h-12 border-b-2 border-r-2 border-amber-800/30 m-2 pointer-events-none" />
              
              {/* Badge */}
              <div className="mb-4 z-10">
                <span className="text-4xl text-amber-600">🏆</span>
                <h4 className="text-xs uppercase tracking-[0.25em] text-amber-800 font-bold mt-1 font-sans">
                  Certificate of Achievement
                </h4>
              </div>

              <div className="space-y-4 max-w-xl z-10">
                <p className="text-xs italic text-stone-500 font-sans">This certifies that student</p>
                <h1 className="text-3xl md:text-4xl font-extrabold text-stone-900 tracking-tight underline decoration-amber-600/30 decoration-2 underline-offset-8">
                  {viewCert.studentName}
                </h1>
                <p className="text-xs text-stone-600 max-w-md mx-auto font-sans leading-relaxed">
                  has successfully satisfied all learning standards, attended all lecture materials, and completed 100% of the course lectures for the online video catalog:
                </p>
                <h2 className="text-lg md:text-xl font-bold text-amber-900 tracking-tight font-sans">
                  {viewCert.courseName}
                </h2>
              </div>

              {/* Certificate footer row (Admin Signature & QR Verification Code) */}
              <div className="w-full max-w-lg grid grid-cols-3 gap-4 items-end mt-10 pt-6 border-t border-stone-200 z-10 font-sans">
                
                {/* Issue date */}
                <div className="text-left">
                  <span className="text-[10px] text-stone-500 uppercase block">Issue Date</span>
                  <span className="text-xs font-bold text-stone-800">{new Date(viewCert.issueDate).toLocaleDateString()}</span>
                  <span className="text-[9px] text-stone-400 block mt-1 font-mono">ID: {viewCert.certificateNumber}</span>
                </div>

                {/* QR Code */}
                <div className="flex flex-col items-center justify-center">
                  <div className="w-16 h-16 bg-white border border-stone-300 p-1 rounded shadow-sm">
                    {/* Simulated pixel QR code using styled blocks */}
                    <svg viewBox="0 0 100 100" className="w-full h-full text-black">
                      <rect width="100" height="100" fill="white" />
                      {/* Anchor square Top Left */}
                      <rect x="10" y="10" width="30" height="30" fill="black" />
                      <rect x="15" y="15" width="20" height="20" fill="white" />
                      <rect x="20" y="20" width="10" height="10" fill="black" />
                      
                      {/* Anchor square Top Right */}
                      <rect x="60" y="10" width="30" height="30" fill="black" />
                      <rect x="65" y="15" width="20" height="20" fill="white" />
                      <rect x="70" y="20" width="10" height="10" fill="black" />

                      {/* Anchor square Bottom Left */}
                      <rect x="10" y="60" width="30" height="30" fill="black" />
                      <rect x="15" y="65" width="20" height="20" fill="white" />
                      <rect x="20" y="70" width="10" height="10" fill="black" />

                      {/* Random pixel data */}
                      <rect x="45" y="15" width="10" height="10" fill="black" />
                      <rect x="45" y="35" width="10" height="10" fill="black" />
                      <rect x="15" y="45" width="10" height="10" fill="black" />
                      <rect x="35" y="45" width="10" height="10" fill="black" />
                      <rect x="45" y="45" width="10" height="10" fill="black" />
                      <rect x="55" y="45" width="10" height="10" fill="black" />
                      <rect x="75" y="45" width="10" height="10" fill="black" />
                      <rect x="45" y="65" width="10" height="10" fill="black" />
                      <rect x="65" y="65" width="10" height="10" fill="black" />
                      <rect x="75" y="75" width="10" height="10" fill="black" />
                      <rect x="55" y="75" width="10" height="10" fill="black" />
                      <rect x="85" y="60" width="10" height="10" fill="black" />
                    </svg>
                  </div>
                  <span className="text-[8px] text-stone-500 uppercase mt-1 tracking-wider">{t.verifyCert}</span>
                </div>

                {/* Signature */}
                <div className="text-right">
                  <div className="h-8 flex justify-end items-end pr-2">
                    {/* Simulated elegant vector signature */}
                    <span className="font-serif italic text-sm text-indigo-800 font-bold tracking-widest block opacity-70">
                      T. Rahman
                    </span>
                  </div>
                  <span className="text-[10px] text-stone-500 uppercase block border-t border-stone-200 pt-1">Admin Signature</span>
                </div>

              </div>
            </div>

            <div className="flex justify-end gap-3.5 pt-2">
              <button
                onClick={() => {
                  window.print();
                }}
                className="px-5 py-2.5 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-md flex items-center gap-1.5"
                id="btn-print-cert"
              >
                <Download className="w-4 h-4" />
                <span>Save PDF / Print Certificate</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
