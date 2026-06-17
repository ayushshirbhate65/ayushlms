"use client";

import React, { useState } from "react";
import { UserCheck, Shield, Award, Users, CheckCircle2, X, Sparkles, Mail, Lock, User, KeyRound, ArrowRight, AlertCircle } from "lucide-react";
import confetti from "canvas-confetti";
import { loginUserAction, registerUserAction, loginDemoUserAction } from "@/app/actions";

interface UserItem {
  id: number;
  name: string;
  email: string;
  role: string;
  avatar: string;
}

interface AuthModalProps {
  onClose: () => void;
  onLoginSuccess: (user: UserItem) => void;
  existingUsers: UserItem[];
}

export default function AuthModal({ onClose, onLoginSuccess, existingUsers }: AuthModalProps) {
  // 'login' | 'register' | 'demo'
  const [authMode, setAuthMode] = useState<string>("login"); 
  
  // Login form state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginSuccessMessage, setLoginSuccessMessage] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Register form state
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPass, setRegPass] = useState("");
  const [regRole, setRegRole] = useState("student"); // 'student' | 'admin'
  const [regError, setRegError] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);

  // Handle Sign In submission
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPass.trim()) return;

    setLoginError("");
    setIsLoggingIn(true);
    
    try {
      const res = await loginUserAction(loginEmail.trim(), loginPass);
      if (res.success && res.user) {
        confetti({ particleCount: 100, spread: 60 });
        onLoginSuccess(res.user as UserItem);
        onClose();
      } else {
        setLoginError(res.error || "Authentication failed.");
      }
    } catch (err) {
      console.error(err);
      setLoginError("An unexpected error occurred.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Handle Registration submission
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim() || !regPass.trim()) return;

    setRegError("");
    setIsRegistering(true);

    try {
      const res = await registerUserAction(regName.trim(), regEmail.trim(), regPass, regRole);
      if (res.success && res.user) {
        confetti({ particleCount: 150, spread: 80 });
        setLoginEmail(regEmail.trim());
        setLoginPass("");
        setLoginSuccessMessage("Registration successful! Please sign in with your password.");
        setAuthMode("login");
        // Clear registration form
        setRegName("");
        setRegEmail("");
        setRegPass("");
      } else {
        setRegError(res.error || "Registration failed.");
      }
    } catch (err) {
      console.error(err);
      setRegError("An unexpected error occurred.");
    } finally {
      setIsRegistering(false);
    }
  };

  // Handle Demo Persona Login
  const handleDemoLogin = async (exUser: UserItem) => {
    try {
      const res = await loginDemoUserAction(exUser.id);
      if (res.success && res.user) {
        confetti({ particleCount: 80 });
        onLoginSuccess(res.user as UserItem);
        onClose();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 overflow-y-auto animate-fadeIn">
      
      <div className="relative w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 p-8 shadow-2xl border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white space-y-6 my-8">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors text-slate-500 dark:text-slate-400 focus:outline-none"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Modal Header */}
        <div className="text-center space-y-2 pt-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-xl shadow-indigo-600/25">
            <Sparkles className="h-6 w-6" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
            AyushLMS Platform Access
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Secure multi-role password authentication & session management.
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex rounded-2xl bg-slate-100 dark:bg-slate-800 p-1 font-bold text-xs">
          <button
            onClick={() => {
              setAuthMode("login");
              setLoginError("");
              setLoginSuccessMessage("");
            }}
            className={`flex-1 py-2.5 rounded-xl transition-all ${
              authMode === "login"
                ? "bg-white text-slate-900 dark:bg-slate-900 dark:text-white shadow"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => {
              setAuthMode("register");
              setRegError("");
            }}
            className={`flex-1 py-2.5 rounded-xl transition-all ${
              authMode === "register"
                ? "bg-white text-slate-900 dark:bg-slate-900 dark:text-white shadow"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
            }`}
          >
            Register
          </button>
          <button
            onClick={() => setAuthMode("demo")}
            className={`flex-1 py-2.5 rounded-xl transition-all ${
              authMode === "demo"
                ? "bg-white text-slate-900 dark:bg-slate-900 dark:text-white shadow"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
            }`}
          >
            Demo Logins
          </button>
        </div>

        {/* MODE 1: SIGN IN FORM */}
        {authMode === "login" && (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            
            {loginError && (
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 dark:bg-rose-950/40 dark:border-rose-900/40 text-rose-600 dark:text-rose-400 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            {loginSuccessMessage && (
              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-900/40 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{loginSuccessMessage}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-black uppercase text-slate-700 dark:text-slate-300 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  placeholder="name@company.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                  disabled={isLoggingIn}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-slate-700 dark:text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  placeholder="••••••••••••"
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                  disabled={isLoggingIn}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase tracking-wider shadow-xl shadow-indigo-600/25 transition-all focus:outline-none disabled:opacity-50 flex items-center justify-center gap-2 mt-4"
            >
              <span>{isLoggingIn ? "Authenticating..." : "Sign In"}</span>
              <ArrowRight className="h-4 w-4" />
            </button>

          </form>
        )}

        {/* MODE 2: REGISTER NEW ACCOUNT */}
        {authMode === "register" && (
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            
            {regError && (
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 dark:bg-rose-950/40 dark:border-rose-900/40 text-rose-600 dark:text-rose-400 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{regError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-black uppercase text-slate-700 dark:text-slate-300 mb-1.5">Full Legal Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="e.g. Liam O'Connor"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                  disabled={isRegistering}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-slate-700 dark:text-slate-300 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  placeholder="name@company.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                  disabled={isRegistering}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-slate-700 dark:text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  placeholder="••••••••••••"
                  value={regPass}
                  onChange={(e) => setRegPass(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                  disabled={isRegistering}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-slate-700 dark:text-slate-300 mb-1.5">Account Role License</label>
              <div className="grid grid-cols-2 gap-3 font-bold text-xs mt-1">
                <button
                  type="button"
                  onClick={() => setRegRole("student")}
                  className={`py-3 rounded-2xl border flex items-center justify-center gap-2 transition-all ${
                    regRole === "student"
                      ? "bg-emerald-50 border-emerald-500 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400"
                      : "border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"
                  }`}
                  disabled={isRegistering}
                >
                  <Users className="h-4 w-4" />
                  <span>Student</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRegRole("admin")}
                  className={`py-3 rounded-2xl border flex items-center justify-center gap-2 transition-all ${
                    regRole === "admin"
                      ? "bg-blue-50 border-blue-500 text-blue-800 dark:bg-blue-950/30 dark:text-blue-400"
                      : "border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"
                  }`}
                  disabled={isRegistering}
                >
                  <Shield className="h-4 w-4" />
                  <span>Admin</span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isRegistering}
              className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase tracking-wider shadow-xl shadow-indigo-600/25 transition-all focus:outline-none disabled:opacity-50 flex items-center justify-center gap-2 mt-4"
            >
              <span>{isRegistering ? "Creating account..." : "Sign Up"}</span>
              <ArrowRight className="h-4 w-4" />
            </button>

          </form>
        )}

        {/* MODE 3: INSTANT DEMO LOGINS */}
        {authMode === "demo" && (
          <div className="space-y-4">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block text-center">
              Click Any Enterprise Role Below to Instant Connect:
            </span>

            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {existingUsers.map((exUser) => (
                <button
                  key={exUser.id}
                  onClick={() => handleDemoLogin(exUser)}
                  className="w-full p-4 rounded-2xl bg-slate-50 hover:bg-indigo-50 dark:bg-slate-800/80 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between transition-all group focus:outline-none"
                >
                  <div className="flex items-center gap-3">
                    <img src={exUser.avatar} alt={exUser.name} className="h-10 w-10 rounded-full object-cover ring-2 ring-indigo-500/20" />
                    <div className="text-left">
                      <p className="text-sm font-black text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {exUser.name}
                      </p>
                      <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                        {exUser.email} / password: <span className="font-bold underline">{exUser.role}</span>
                      </p>
                    </div>
                  </div>

                  <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-md ${
                    exUser.role === "admin" ? "bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300" :
                    exUser.role === "instructor" ? "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300" :
                    "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                  }`}>
                    {exUser.role}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
