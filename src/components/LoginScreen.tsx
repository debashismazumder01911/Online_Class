/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { User, UserRole } from "../types";
import { LogIn, UserPlus, KeyRound, Globe, Smartphone, ShieldCheck, Mail, ArrowRight } from "lucide-react";

interface LoginScreenProps {
  onLoginSuccess: (user: User) => void;
  lang: "EN" | "BN";
  setLang: (lang: "EN" | "BN") => void;
}

export default function LoginScreen({ onLoginSuccess, lang, setLang }: LoginScreenProps) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  // OTP Verification state
  const [showOtp, setShowOtp] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [pendingUser, setPendingUser] = useState<User | null>(null);

  // Translations
  const t = {
    EN: {
      title: "Online Video LMS",
      subtitle: "Secure & Automated Course Activation Portal",
      email: "Email Address",
      password: "Password",
      name: "Full Name",
      mobile: "Mobile Number",
      login: "Login Securely",
      register: "Create Free Student Account",
      alreadyHaveAcc: "Already have an account? Login",
      dontHaveAcc: "New student? Create an account",
      otpTitle: "Two-Factor Verification",
      otpSubtitle: "A verification code has been simulated and sent to your mobile.",
      otpLabel: "Enter 6-Digit OTP Code",
      otpVerify: "Verify & Enter Dashboard",
      errorField: "Please fill in all required fields",
      regSuccess: "Registration successful! You can now log in."
    },
    BN: {
      title: "অনলাইন ভিডিও এলএমএস",
      subtitle: "সুরক্ষিত এবং স্বয়ংক্রিয় কোর্স অ্যাক্টিভেশন পোর্টাল",
      email: "ইমেইল এড্রেস",
      password: "পাসওয়ার্ড",
      name: "পূর্ণ নাম",
      mobile: "মোবাইল নম্বর",
      login: "লগইন করুন",
      register: "নতুন স্টুডেন্ট অ্যাকাউন্ট তৈরি করুন",
      alreadyHaveAcc: "আগে থেকেই অ্যাকাউন্ট আছে? লগইন করুন",
      dontHaveAcc: "নতুন স্টুডেন্ট? অ্যাকাউন্ট তৈরি করুন",
      otpTitle: "দ্বি-স্তরীয় যাচাইকরণ (OTP)",
      otpSubtitle: "আপনার মোবাইলে একটি কাল্পনিক ভেরিফিকেশন কোড পাঠানো হয়েছে।",
      otpLabel: "৬-ডিজিটের OTP কোডটি লিখুন",
      otpVerify: "যাচাই করুন এবং প্রবেশ করুন",
      errorField: "অনুগ্রহ করে সব প্রয়োজনীয় ঘর পূরণ করুন",
      regSuccess: "অ্যাকাউন্ট তৈরি সফল হয়েছে! এখন লগইন করুন।"
    }
  }[lang];

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");
    if (!email || !password) {
      setError(t.errorField);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Login failed");
      }

      // Direct bypass OTP for students or specific requested admin user to ensure seamless login
      if (email.toLowerCase() === "debashis.ict@gmail.com" || data.user.role === UserRole.STUDENT) {
        onLoginSuccess(data.user);
        return;
      }

      // Simulate 2FA / OTP check for high-security student/admin login
      setPendingUser(data.user);
      setShowOtp(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode || otpCode.length < 4) {
      setError(lang === "EN" ? "Please enter a valid OTP code (e.g., 1234)" : "অনুগ্রহ করে সঠিক OTP কোড দিন");
      return;
    }
    if (pendingUser) {
      onLoginSuccess(pendingUser);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");
    if (!email || !password || !name) {
      setError(t.errorField);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name, mobile })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Registration failed");
      }

      setInfo(t.regSuccess);
      setIsRegistering(false);
      setEmail(email);
      setPassword("");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 selection:bg-blue-600 selection:text-white">
      {/* Background ambient accents */}
      <div className="absolute top-10 left-10 w-72 h-72 bg-blue-600 rounded-full blur-3xl opacity-[0.03] pointer-events-none"></div>
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-blue-500 rounded-full blur-3xl opacity-[0.03] pointer-events-none"></div>

      {/* Top bar with language switcher */}
      <div className="w-full max-w-md flex justify-between items-center mb-6 z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center font-bold text-white text-base">
            🎓
          </div>
          <span className="font-sans font-bold text-lg tracking-tight text-white">
            EDU<span className="text-blue-500">LMS</span>
          </span>
        </div>
        <button
          onClick={() => setLang(lang === "EN" ? "BN" : "EN")}
          className="flex items-center gap-1.5 px-3 py-1 border border-slate-800 bg-slate-900 text-slate-300 text-xs hover:text-white transition-all shadow cursor-pointer rounded"
          id="btn-lang-toggle"
        >
          <Globe className="w-3.5 h-3.5 text-blue-500" />
          <span>{lang === "EN" ? "বাংলা" : "English"}</span>
        </button>
      </div>

      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden z-10">
        {/* Banner */}
        <div className="px-6 py-5 bg-slate-900 border-b border-slate-800 text-center">
          <h2 className="text-xl font-bold font-sans text-white tracking-tight leading-tight">
            {t.title}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {t.subtitle}
          </p>
        </div>

        <div className="p-6">
          {error && (
            <div className="mb-4 p-3 rounded bg-red-950/40 border border-red-900/50 text-red-300 text-xs font-semibold flex items-center gap-2 animate-pulse" id="login-error">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
              <span>{error}</span>
            </div>
          )}

          {info && (
            <div className="mb-4 p-3 rounded bg-blue-950/40 border border-blue-900/50 text-blue-300 text-xs font-semibold flex items-center gap-2" id="login-info">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
              <span>{info}</span>
            </div>
          )}

          {!showOtp ? (
            <form onSubmit={isRegistering ? handleRegister : handleLogin} className="space-y-4">
              {isRegistering && (
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    {t.name} <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Rahim Ahmed"
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-600 transition-all font-sans"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  {t.email} <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <Mail className="w-4 h-4 text-slate-600" />
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@example.com"
                    className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-600 transition-all font-sans"
                  />
                </div>
              </div>

              {isRegistering && (
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    {t.mobile} <span className="text-slate-500">({lang === "EN" ? "Optional" : "ঐচ্ছিক"})</span>
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                      <Smartphone className="w-4 h-4 text-slate-600" />
                    </span>
                    <input
                      type="tel"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="e.g. 017XXXXXXXX"
                      className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-600 transition-all font-sans"
                    />
                  </div>
                </div>
              )}

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    {t.password} <span className="text-red-400">*</span>
                  </label>
                  {!isRegistering && (
                    <button
                      type="button"
                      onClick={() => alert(lang === "EN" ? "Demo Mode: For admin, use 'adminpassword'. For students, use 'password123'." : "ডেমো মোড: অ্যাডমিনের জন্য 'adminpassword' এবং স্টুডেন্টের জন্য 'password123' ব্যবহার করুন।")}
                      className="text-[10px] text-blue-400 hover:underline"
                    >
                      {lang === "EN" ? "Forgot?" : "পাসওয়ার্ড ভুলে গেছেন?"}
                    </button>
                  )}
                </div>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <KeyRound className="w-4 h-4 text-slate-600" />
                  </span>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-600 transition-all font-sans"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs font-semibold transition-all shadow flex items-center justify-center gap-2 cursor-pointer mt-4"
                id="btn-login-submit"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <span>{isRegistering ? t.register : t.login}</span>
                    <LogIn className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="text-center mt-4">
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setInfo("");
                    setIsRegistering(!isRegistering);
                  }}
                  className="text-xs text-slate-500 hover:text-slate-300 transition-all underline cursor-pointer"
                >
                  {isRegistering ? t.alreadyHaveAcc : t.dontHaveAcc}
                </button>
              </div>
            </form>
          ) : (
            /* OTP Screen */
            <form onSubmit={handleVerifyOtp} className="space-y-4 text-center">
              <div className="flex justify-center mb-2">
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-full">
                  <ShieldCheck className="w-8 h-8 text-blue-500" />
                </div>
              </div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">{t.otpTitle}</h3>
              <p className="text-xs text-slate-400 px-4 leading-relaxed">
                {t.otpSubtitle} <br />
                <span className="text-blue-400 font-mono font-bold text-xs bg-slate-950 px-2.5 py-0.5 rounded border border-slate-800 inline-block mt-2">
                  CODE: 1234
                </span>
              </p>

              <div className="mt-4">
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  {t.otpLabel}
                </label>
                <input
                  type="text"
                  maxLength={6}
                  required
                  autoFocus
                  placeholder="e.g. 1234"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                  className="w-40 text-center tracking-widest text-lg font-bold px-3 py-1.5 bg-slate-950 border border-slate-800 rounded text-white placeholder-slate-700 focus:outline-none focus:border-blue-600 transition-all font-mono"
                />
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowOtp(false)}
                  className="flex-1 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded cursor-pointer transition-all"
                >
                  {lang === "EN" ? "Cancel" : "বাতিল করুন"}
                </button>
                <button
                  type="submit"
                  className="flex-1 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded cursor-pointer transition-all shadow"
                >
                  {t.otpVerify}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
