/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { User, UserRole } from "./types";
import LoginScreen from "./components/LoginScreen";
import StudentDashboard from "./components/StudentDashboard";
import AdminDashboard from "./components/AdminDashboard";

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [lang, setLang] = useState<"EN" | "BN">("EN");
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  // Load session & configurations on mount
  useEffect(() => {
    const savedUser = localStorage.getItem("lms_session");
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch (err) {
        localStorage.removeItem("lms_session");
      }
    }

    const savedTheme = localStorage.getItem("lms_theme") as "dark" | "light";
    if (savedTheme) {
      setTheme(savedTheme);
    }
  }, []);

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem("lms_session", JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("lms_session");
  };

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("lms_theme", nextTheme);
  };

  return (
    <div className={`min-h-screen transition-all ${
      theme === "dark" ? "bg-slate-900 text-slate-100" : "bg-slate-50 text-slate-800"
    }`}>
      
      {/* DRIVER ROUTING VIEWPORTS */}
      {currentUser === null ? (
        <LoginScreen 
          onLoginSuccess={handleLoginSuccess} 
          lang={lang} 
          setLang={setLang} 
        />
      ) : currentUser.role === UserRole.ADMIN ? (
        <div className={theme === "light" ? "theme-light-wrapper text-slate-900" : ""}>
          <AdminDashboard 
            user={currentUser} 
            onLogout={handleLogout} 
            lang={lang} 
          />
        </div>
      ) : (
        <div className={theme === "light" ? "theme-light-wrapper text-slate-900" : ""}>
          <StudentDashboard 
            user={currentUser} 
            onLogout={handleLogout} 
            lang={lang} 
            setLang={setLang} 
          />
        </div>
      )}

    </div>
  );
}
