"use client";

import React, { useState } from "react";
import {
  BookOpen, Search, Flame, Bell, Globe, Sun, Moon, UserCheck, Shield, Award, Users, CheckCircle2, ChevronDown, BookKey, LogOut
} from "lucide-react";
import { getTranslator } from "./translations";

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  avatar: string;
  streakDays: number | null;
  status: string | null;
}

interface NotificationItem {
  id: number;
  title: string;
  message: string;
  type: string | null;
  createdAt: string | Date | null;
}

interface NavbarProps {
  users: User[];
  currentUser: User | null;
  onSelectUser: (user: User) => void;
  notifications: NotificationItem[];
  theme: string;
  onToggleTheme: () => void;
  language: string;
  onChangeLanguage: (lang: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onOpenAuthModal: () => void;
  activeTab: string;
  onNavigate: (tab: string) => void;
  onLogout: () => void;
}

export default function Navbar({
  users, currentUser, onSelectUser, notifications,
  theme, onToggleTheme, language, onChangeLanguage,
  searchQuery, onSearchChange, onOpenAuthModal, activeTab, onNavigate, onLogout
}: NavbarProps) {
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);

  const t = getTranslator(language);

  const roleColors: Record<string, string> = {
    admin: "bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300 border-purple-200 dark:border-purple-800",
    instructor: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 border-blue-200 dark:border-blue-800",
    student: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
  };

  const languages = [
    { code: "en", label: "English 🇺🇸" },
    { code: "es", label: "Español 🇪🇸" },
    { code: "fr", label: "Français 🇫🇷" },
    { code: "de", label: "Deutsch 🇩🇪" },
    { code: "hi", label: "हिन्दी 🇮🇳" },
    { code: "mr", label: "मराठी 🇮🇳" },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 transition-colors duration-200">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        
        {/* Left: Brand / Logo & Quick Links */}
        <div className="flex items-center gap-6">
          <button
            onClick={() => onNavigate("catalog")}
            className="flex items-center gap-2.5 text-left focus:outline-none"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-500/25">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                Ayush<span className="text-indigo-600 dark:text-indigo-400">LMS</span>
              </span>
              <span className="block text-[10px] font-medium tracking-widest uppercase text-slate-500 dark:text-slate-400">
                Studio 2026
              </span>
            </div>
          </button>

          {/* Navigation Pills */}
          <nav className="hidden md:flex items-center gap-1">
            <button
              onClick={() => onNavigate("catalog")}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                activeTab === "catalog" || activeTab === "detail"
                  ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white font-semibold"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              {t("courseCatalog")}
            </button>

            {currentUser && currentUser.role === "student" && (
              <button
                onClick={() => onNavigate("student_dashboard")}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === "student_dashboard" || activeTab === "classroom"
                    ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white font-semibold"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                {t("myPortal")}
              </button>
            )}

            {currentUser && currentUser.role === "instructor" && (
              <button
                onClick={() => onNavigate("instructor_dashboard")}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === "instructor_dashboard"
                    ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white font-semibold"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                {t("instructorStudio")}
              </button>
            )}

            {currentUser && currentUser.role === "admin" && (
              <button
                onClick={() => onNavigate("admin_dashboard")}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === "admin_dashboard"
                    ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white font-semibold"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                {t("adminPlatform")}
              </button>
            )}

            {currentUser && (
              <button
                onClick={() => onNavigate("exams")}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                  activeTab === "exams" || activeTab === "exam_take" || activeTab === "exam_results"
                    ? "bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300 font-semibold"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                <BookKey className="h-3.5 w-3.5 text-purple-500" />
                {t("exams")}
              </button>
            )}

            {currentUser && (
              <button
                onClick={() => onNavigate("live")}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                  activeTab === "live"
                    ? "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 font-semibold"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                </span>
                {t("liveWebinars")}
              </button>
            )}
          </nav>
        </div>

        {/* Center: Global Search Bar */}
        <div className="hidden lg:flex flex-1 max-w-md mx-8">
          <div className="relative w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder={t("searchPlaceholder")}
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-full text-sm bg-slate-100/80 border border-slate-200/80 dark:bg-slate-800/80 dark:border-slate-700/80 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 transition-all placeholder:text-slate-400"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange("")}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-1.5 py-0.5 rounded-full hover:bg-slate-300"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Right: Gamification Streak, Notifications, Role Switcher, Profiles */}
        <div className="flex items-center gap-3 sm:gap-4">
          
          {/* Streak Counter Widget */}
          {currentUser && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-50 border border-orange-200/80 text-orange-600 dark:bg-orange-950/30 dark:border-orange-800/50 dark:text-orange-400 shadow-sm font-semibold text-xs sm:text-sm" title="Your consecutive daily study streak!">
              <Flame className="h-4 w-4 fill-orange-500 text-orange-500 animate-pulse" />
              <span>{currentUser.streakDays || 5} {t("days")}</span>
            </div>
          )}

          {/* Theme Switcher */}
          <button
            onClick={onToggleTheme}
            className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors focus:outline-none"
            title="Toggle Light / Dark Mode"
          >
            {theme === "dark" ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-slate-700" />}
          </button>

          {/* Language Selector Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowLangMenu(!showLangMenu)}
              className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors flex items-center gap-1 text-xs font-bold uppercase focus:outline-none"
              title="Change platform language"
            >
              <Globe className="h-4 w-4" />
              <span className="hidden sm:inline">{language.toUpperCase()}</span>
            </button>

            {showLangMenu && (
              <div className="absolute right-0 mt-2 w-36 rounded-2xl bg-white p-1.5 shadow-xl border border-slate-200 dark:bg-slate-800 dark:border-slate-700 z-50">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      onChangeLanguage(lang.code);
                      setShowLangMenu(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-between ${
                      language === lang.code
                        ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400 font-bold"
                        : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700"
                    }`}
                  >
                    <span>{lang.label}</span>
                    {language === lang.code && <CheckCircle2 className="h-3.5 w-3.5" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Notifications Bell Dropdown */}
          {currentUser && (
            <div className="relative">
              <button
                onClick={() => setShowNotifMenu(!showNotifMenu)}
                className="relative p-2 rounded-xl text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors focus:outline-none"
                title="System notifications & updates"
              >
                <Bell className="h-4 w-4" />
                {notifications.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 flex h-2 w-2 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white"></span>
                )}
              </button>

              {showNotifMenu && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white shadow-2xl border border-slate-200 dark:bg-slate-800 dark:border-slate-700 z-50 overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-700/80 bg-slate-50/50 dark:bg-slate-800/50">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                      <Bell className="h-3.5 w-3.5 text-indigo-500" /> Notifications
                    </span>
                    <span className="text-[10px] font-semibold bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 px-2 py-0.5 rounded-full">
                      {notifications.length} New
                    </span>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-700/60">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-400">No new notifications</div>
                    ) : (
                      notifications.map((n) => (
                        <div key={n.id} className="p-3.5 hover:bg-slate-50/80 dark:hover:bg-slate-750 transition-colors">
                          <div className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1">
                            <span>{n.title}</span>
                          </div>
                          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                            {n.message}
                          </p>
                          <span className="mt-1.5 block text-[10px] font-medium text-slate-400">
                            {n.createdAt ? new Date(n.createdAt).toLocaleDateString() : 'Just now'}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Interactive User Switcher / Sign In button */}
          {currentUser ? (
            <div className="relative">
              <button
                onClick={() => setShowRoleMenu(!showRoleMenu)}
                className="flex items-center gap-2 pl-2 pr-3 py-1 rounded-full bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors border border-slate-200/80 dark:border-slate-700 focus:outline-none"
                title="Account Settings"
              >
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="h-7 w-7 rounded-full object-cover ring-2 ring-white dark:ring-slate-800"
                />
                <div className="text-left hidden sm:block">
                  <div className="text-xs font-bold text-slate-900 dark:text-white max-w-[100px] truncate">
                    {currentUser.name.split(' ')[0]}
                  </div>
                </div>
                <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${roleColors[currentUser.role] || ''}`}>
                  {currentUser.role}
                </span>
                <ChevronDown className="h-3 w-3 text-slate-400" />
              </button>

              {/* Account Popover Panel */}
              {showRoleMenu && (
                <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white p-3 shadow-2xl border border-slate-200 dark:bg-slate-800 dark:border-slate-700 z-50">
                  
                  <div className="px-3 py-2">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {t("signedInAs")}
                    </p>
                    <p className="text-xs font-bold text-slate-900 dark:text-white mt-1 truncate">
                      {currentUser.name}
                    </p>
                    <p className="text-[10px] font-mono text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {currentUser.email}
                    </p>
                  </div>

                  <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-700/80">
                    <button
                      onClick={() => {
                        setShowRoleMenu(false);
                        onLogout();
                      }}
                      className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 text-xs font-bold hover:bg-rose-100 dark:hover:bg-rose-900/40 transition-colors border border-transparent"
                    >
                      <LogOut className="h-3.5 w-3.5" /> {t("signOut")}
                    </button>
                  </div>

                </div>
              )}
            </div>
          ) : (
            <button
              onClick={onOpenAuthModal}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/10 transition-colors focus:outline-none"
            >
              <UserCheck className="h-4 w-4" />
              <span>{t("signInJoin")}</span>
            </button>
          )}

        </div>

      </div>

      {/* Mobile Search Bar */}
      <div className="lg:hidden px-4 pb-3 sm:px-6">
        <div className="relative w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder={t("searchPlaceholder")}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-1.5 rounded-full text-sm bg-slate-100/80 border border-slate-200/80 dark:bg-slate-800/80 dark:border-slate-700/80 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder:text-slate-400"
          />
        </div>
      </div>
    </header>
  );
}
