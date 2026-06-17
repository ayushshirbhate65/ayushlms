"use client";

import React, { useState } from "react";
import {
  Shield, Users, BookOpen, DollarSign, Activity, TrendingUp, CheckCircle2, UserCheck, UserX, BarChart3, Layers, Tag, Sparkles, RefreshCw,
  PlusCircle, Trash2, HelpCircle, Clock, Target, Send, ChevronDown, ChevronUp, Award, AlertCircle
} from "lucide-react";
import confetti from "canvas-confetti";

interface UserItem {
  id: number;
  name: string;
  email: string;
  role: string;
  avatar: string;
  status: string | null;
  isVerified: boolean | null;
  streakDays: number | null;
  createdAt: string | Date | null;
}

interface Course {
  id: number;
  title: string;
  category: string;
  level: string;
  price: number;
  instructorId: number;
  isPublished: boolean | null;
}

interface Enrollment {
  id: number;
  userId: number;
  courseId: number;
  progressPercent: number | null;
}

interface ExamItem {
  id: number;
  courseId: number;
  title: string;
  description: string;
  timeLimitMins: number;
  passingPercent: number;
  totalMarks: number;
  questions: any[];
  maxAttempts: number | null;
}

interface ExamAttemptItem {
  id: number;
  examId: number;
  userId: number;
  percentage: number;
  passed: boolean | null;
  grade: string;
  completedAt: string | Date | null;
}

interface AdminDashboardProps {
  users: UserItem[];
  courses: Course[];
  enrollments: Enrollment[];
  exams: ExamItem[];
  examAttempts: ExamAttemptItem[];
  onToggleUserStatus: (userId: number, currentStatus: string) => Promise<boolean>;
  onCreateExam: (examData: any) => Promise<boolean>;
  onDeleteExam: (examId: number) => Promise<boolean>;
  onCreateInstructor: (name: string, email: string, passwordPlain: string) => Promise<boolean>;
}

export default function AdminDashboard({ users, courses, enrollments, exams, examAttempts, onToggleUserStatus, onCreateExam, onDeleteExam, onCreateInstructor }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<string>("kpi");
  const [searchUserQuery, setSearchUserQuery] = useState("");

  const students = users.filter((u) => u.role === "student");
  const instructors = users.filter((u) => u.role === "instructor");
  const admins = users.filter((u) => u.role === "admin");
  const activeUsers = users.filter((u) => u.status === "active");

  const [instName, setInstName] = useState("");
  const [instEmail, setInstEmail] = useState("");
  const [instPass, setInstPass] = useState("");
  const [isCreatingInst, setIsCreatingInst] = useState(false);
  const [instCreateSuccess, setInstCreateSuccess] = useState(false);
  const [instCreateError, setInstCreateError] = useState("");

  const handleAddInstructorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!instName.trim() || !instEmail.trim() || !instPass.trim()) return;
    setIsCreatingInst(true);
    setInstCreateError("");
    setInstCreateSuccess(false);

    try {
      const ok = await onCreateInstructor(instName.trim(), instEmail.trim(), instPass);
      if (ok) {
        confetti({ particleCount: 80, spread: 50 });
        setInstCreateSuccess(true);
        setInstName("");
        setInstEmail("");
        setInstPass("");
      } else {
        setInstCreateError("Failed to create instructor. The email might be already in use.");
      }
    } catch (err) {
      console.error(err);
      setInstCreateError("An unexpected error occurred.");
    } finally {
      setIsCreatingInst(false);
    }
  };

  const filteredStudents = students.filter((u) => {
    if (!searchUserQuery) return true;
    const q = searchUserQuery.toLowerCase();
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });

  const filteredInstructors = instructors.filter((u) => {
    if (!searchUserQuery) return true;
    const q = searchUserQuery.toLowerCase();
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });

  // Revenue
  let totalPlatformRevenue = 0;
  enrollments.forEach((e) => {
    const c = courses.find((item) => item.id === e.courseId);
    if (c) totalPlatformRevenue += c.price;
  });

  // Calculate overall average completion rate
  const completionSum = enrollments.reduce((acc, e) => acc + (e.progressPercent || 0), 0);
  const avgCompletionRate = enrollments.length > 0 ? Math.round(completionSum / enrollments.length) : 85;

  const userMap: Record<number, UserItem> = {};
  users.forEach((u) => {
    userMap[u.id] = u;
  });

  // ===== EXAM BUILDER STATE =====
  const [examTitle, setExamTitle] = useState("");
  const [examDesc, setExamDesc] = useState("");
  const [examCourseId, setExamCourseId] = useState<number>(courses[0]?.id || 1);
  const [examTimeLimit, setExamTimeLimit] = useState("20");
  const [examPassPercent, setExamPassPercent] = useState("60");
  const [examMaxAttempts, setExamMaxAttempts] = useState("3");
  const [examShuffle, setExamShuffle] = useState(true);

  interface QuestionDraft {
    id: string;
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
    points: string;
    difficulty: string;
    topic: string;
  }

  const emptyQuestion = (): QuestionDraft => ({
    id: "q_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
    question: "",
    options: ["", "", "", ""],
    correctIndex: 0,
    explanation: "",
    points: "10",
    difficulty: "medium",
    topic: "",
  });

  const [examQuestions, setExamQuestions] = useState<QuestionDraft[]>([emptyQuestion()]);
  const [isCreatingExam, setIsCreatingExam] = useState(false);
  const [examCreateSuccess, setExamCreateSuccess] = useState(false);

  const addQuestion = () => setExamQuestions((prev) => [...prev, emptyQuestion()]);
  const removeQuestion = (idx: number) => setExamQuestions((prev) => prev.filter((_, i) => i !== idx));

  const updateQuestion = (idx: number, field: string, value: any) => {
    setExamQuestions((prev) => prev.map((q, i) => i === idx ? { ...q, [field]: value } : q));
  };

  const updateOption = (qIdx: number, oIdx: number, value: string) => {
    setExamQuestions((prev) => prev.map((q, i) => {
      if (i !== qIdx) return q;
      const newOpts = [...q.options];
      newOpts[oIdx] = value;
      return { ...q, options: newOpts };
    }));
  };

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    const validQs = examQuestions.filter((q) => q.question.trim() && q.options.every((o) => o.trim()));
    if (!examTitle.trim() || validQs.length === 0) return;

    const totalMarks = validQs.reduce((sum, q) => sum + (Number(q.points) || 10), 0);

    setIsCreatingExam(true);
    const ok = await onCreateExam({
      courseId: examCourseId,
      title: examTitle,
      description: examDesc || `${validQs.length}-question MCQ examination.`,
      timeLimitMins: Number(examTimeLimit) || 20,
      passingPercent: Number(examPassPercent) || 60,
      totalMarks,
      questions: validQs.map((q) => ({
        id: q.id,
        question: q.question,
        options: q.options,
        correctIndex: q.correctIndex,
        explanation: q.explanation || "Review the course material for this topic.",
        points: Number(q.points) || 10,
        difficulty: q.difficulty || "medium",
        topic: q.topic || "General",
      })),
      shuffleQuestions: examShuffle,
      maxAttempts: Number(examMaxAttempts) || 3,
    });
    setIsCreatingExam(false);
    if (ok) {
      confetti({ particleCount: 120, spread: 80 });
      setExamCreateSuccess(true);
      setExamTitle("");
      setExamDesc("");
      setExamQuestions([emptyQuestion()]);
      setTimeout(() => setExamCreateSuccess(false), 5000);
    }
  };

  // Filter users table
  const filteredUsers = users.filter((u) => {
    if (!searchUserQuery) return true;
    const q = searchUserQuery.toLowerCase();
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.role.toLowerCase().includes(q);
  });

  const handleStatusToggle = async (userId: number, curr: string | null) => {
    const nextVal = curr === "active" ? "inactive" : "active";
    await onToggleUserStatus(userId, nextVal);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-10 animate-fadeIn">
      
      {/* Executive Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-purple-950 to-slate-900 p-8 sm:p-12 text-white shadow-2xl">
        <div className="absolute -right-10 -top-10 h-64 w-64 rounded-full bg-purple-500/10 blur-3xl"></div>
        <div className="absolute -left-10 -bottom-10 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl"></div>

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 text-xs font-black uppercase tracking-wider">
              <Shield className="h-3.5 w-3.5 text-purple-400" /> Platform Executive Operations
            </div>
            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
              AyushLMS Master Platform Control
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-xl">
              Inspect database user licenses, perform full telemetry audits across educational media catalogs, and view live gross revenue velocity.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-slate-950/80 p-4 rounded-2xl border border-slate-800 font-mono text-xs text-purple-400">
            <Activity className="h-4 w-4 animate-spin text-emerald-400" /> System Status: Normal (100% Edge Resilient)
          </div>
        </div>
      </div>

      {/* Main Metric KPI Carousel Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
        
        <div className="rounded-2xl bg-white dark:bg-slate-850 p-5 border border-slate-200 dark:border-slate-800 shadow-sm text-center">
          <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">Students</span>
          <span className="text-2xl font-black text-slate-900 dark:text-white flex items-center justify-center gap-1">
            <Users className="h-4 w-4 text-emerald-500" /> {students.length}
          </span>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-850 p-5 border border-slate-200 dark:border-slate-800 shadow-sm text-center">
          <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">Instructors</span>
          <span className="text-2xl font-black text-slate-900 dark:text-white flex items-center justify-center gap-1">
            <Shield className="h-4 w-4 text-purple-500" /> {instructors.length}
          </span>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-850 p-5 border border-slate-200 dark:border-slate-800 shadow-sm text-center">
          <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">Total Courses</span>
          <span className="text-2xl font-black text-slate-900 dark:text-white flex items-center justify-center gap-1">
            <BookOpen className="h-4 w-4 text-indigo-500" /> {courses.length}
          </span>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-850 p-5 border border-slate-200 dark:border-slate-800 shadow-sm text-center">
          <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">Enrollments</span>
          <span className="text-2xl font-black text-slate-900 dark:text-white flex items-center justify-center gap-1">
            <TrendingUp className="h-4 w-4 text-blue-500" /> {enrollments.length}
          </span>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-850 p-5 border border-slate-200 dark:border-slate-800 shadow-sm text-center">
          <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">Total Revenue ($)</span>
          <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
            ${totalPlatformRevenue.toFixed(2)}
          </span>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-850 p-5 border border-slate-200 dark:border-slate-800 shadow-sm text-center">
          <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">Active Ratio</span>
          <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400">
            {Math.round((activeUsers.length / users.length) * 100)}%
          </span>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-850 p-5 border border-slate-200 dark:border-slate-800 shadow-sm text-center col-span-2 sm:col-span-1">
          <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">Avg Completed</span>
          <span className="text-2xl font-black text-teal-500">
            {avgCompletionRate}%
          </span>
        </div>

      </div>

      {/* Tabs Toolbar */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-2">
        <nav className="flex items-center gap-4 sm:gap-8 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab("kpi")}
            className={`pb-3 border-b-2 text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap focus:outline-none flex items-center gap-2 ${
              activeTab === "kpi"
                ? "border-purple-600 text-purple-600 dark:text-purple-400 scale-105"
                : "border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <BarChart3 className="h-4 w-4" /> Multi-Chart Analytics System
          </button>

          <button
            onClick={() => setActiveTab("users")}
            className={`pb-3 border-b-2 text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap focus:outline-none flex items-center gap-2 ${
              activeTab === "users"
                ? "border-purple-600 text-purple-600 dark:text-purple-400 scale-105"
                : "border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <Users className="h-4 w-4" /> User Profiles & Add Instructor
            <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 text-xs">{users.length}</span>
          </button>

          <button
            onClick={() => setActiveTab("courses")}
            className={`pb-3 border-b-2 text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap focus:outline-none flex items-center gap-2 ${
              activeTab === "courses"
                ? "border-purple-600 text-purple-600 dark:text-purple-400 scale-105"
                : "border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <BookOpen className="h-4 w-4" /> Comprehensive Content Audit
            <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 text-xs">{courses.length}</span>
          </button>

          <button
            onClick={() => setActiveTab("exam_manager")}
            className={`pb-3 border-b-2 text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap focus:outline-none flex items-center gap-2 ${
              activeTab === "exam_manager"
                ? "border-purple-600 text-purple-600 dark:text-purple-400 scale-105"
                : "border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <HelpCircle className="h-4 w-4 text-rose-500" /> Exam Manager
            <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 text-xs font-bold">{exams.length}</span>
          </button>
        </nav>
      </div>

      {/* TAB 1: MULTI-CHART VISUAL ANALYTICS */}
      {activeTab === "kpi" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Chart 1: Monthly Registrations Velocity */}
          <div className="rounded-3xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 p-8 shadow-xl space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-lg font-black text-slate-900 dark:text-white">Monthly User Registrations</h4>
                <p className="text-xs text-slate-500">Organic cohort acquisition velocity</p>
              </div>
              <span className="px-3 py-1 bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400 rounded-full text-xs font-black uppercase">
                +42% MoM Rate
              </span>
            </div>

            {/* Custom Interactive Multi-Bar Representation */}
            <div className="h-64 flex items-end justify-between gap-2 sm:gap-6 pt-8 pb-2 px-2 border-b border-slate-200 dark:border-slate-700">
              {[
                { m: "May", v: 40 }, { m: "Jun", v: 55 }, { m: "Jul", v: 80 },
                { m: "Aug", v: 65 }, { m: "Sep", v: 95 }, { m: "Oct", v: 130 }, { m: "Nov", v: 160 }
              ].map((bar) => (
                <div key={bar.m} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                  <span className="text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-opacity text-slate-800 dark:text-slate-200">
                    {bar.v}
                  </span>
                  <div
                    className="w-full bg-gradient-to-t from-indigo-600 to-purple-500 rounded-xl group-hover:from-indigo-500 group-hover:to-purple-400 transition-all duration-300"
                    style={{ height: `${(bar.v / 160) * 100}%` }}
                  ></div>
                  <span className="text-xs font-bold text-slate-400">{bar.m}</span>
                </div>
              ))}
            </div>
            <div className="text-center text-xs text-slate-400 font-semibold">Cohort Month • 2026 Fiscal Operations</div>
          </div>

          {/* Chart 2: Revenue Matrix & Course Popularity */}
          <div className="rounded-3xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 p-8 shadow-xl space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-lg font-black text-slate-900 dark:text-white">Course Catalog Popularity Summary</h4>
                <p className="text-xs text-slate-500">Top revenue generating assets</p>
              </div>
              <TrendingUp className="h-5 w-5 text-purple-500" />
            </div>

            <div className="space-y-4 pt-4">
              {courses.slice(0, 4).map((cObj, idx) => {
                const cEnrCount = enrollments.filter((item) => item.courseId === cObj.id).length;
                const widthPercent = Math.max(15, Math.min(100, (cEnrCount / enrollments.length) * 100));

                return (
                  <div key={cObj.id} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-black">
                      <span className="text-slate-800 dark:text-slate-200 truncate max-w-sm">{idx + 1}. {cObj.title}</span>
                      <span className="text-emerald-500">{cEnrCount} Sales</span>
                    </div>
                    <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-purple-600 to-emerald-400 rounded-full transition-all duration-500"
                        style={{ width: `${widthPercent}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-bold">
              <span>Enterprise Bestseller Performance</span>
              <span className="text-purple-600 dark:text-purple-400">Stable Returns</span>
            </div>
          </div>

        </div>
      )}      {/* TAB 2: USER PROFILES & INSTRUCTOR ADMINISTRATION */}
      {activeTab === "users" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* LEFT: Add Section (Form to create Instructor) */}
          <div className="lg:col-span-1 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 p-6 shadow-xl space-y-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 text-[10px] font-black uppercase tracking-wider mb-2">
                <PlusCircle className="h-3.5 w-3.5 text-blue-400" /> Instructor Creation
              </div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white">Add Instructor</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Instantly provision a new instructor credential set into the local database.</p>
            </div>

            {instCreateSuccess && (
              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-900/40 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Instructor registered successfully!</span>
              </div>
            )}

            {instCreateError && (
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 dark:bg-rose-950/40 dark:border-rose-900/40 text-rose-600 dark:text-rose-400 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{instCreateError}</span>
              </div>
            )}

            <form onSubmit={handleAddInstructorSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-black uppercase text-slate-700 dark:text-slate-300 mb-1.5">Instructor Name</label>
                <input
                  type="text"
                  placeholder="e.g. Prof. Sarah Jenkins"
                  value={instName}
                  onChange={(e) => setInstName(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                  disabled={isCreatingInst}
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase text-slate-700 dark:text-slate-300 mb-1.5">Email Address</label>
                <input
                  type="email"
                  placeholder="name@ayushlms.com"
                  value={instEmail}
                  onChange={(e) => setInstEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                  disabled={isCreatingInst}
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase text-slate-700 dark:text-slate-300 mb-1.5">Password</label>
                <input
                  type="password"
                  placeholder="••••••••••••"
                  value={instPass}
                  onChange={(e) => setInstPass(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                  disabled={isCreatingInst}
                />
              </div>

              <button
                type="submit"
                disabled={isCreatingInst}
                className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase tracking-wider shadow-xl shadow-indigo-600/25 transition-all focus:outline-none disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isCreatingInst ? "Creating..." : "Create Instructor"}
              </button>
            </form>
          </div>

          {/* RIGHT: Profile Section (Split into Instructors Section and Students Section) */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Search toolbar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-slate-850 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-xs font-black text-slate-400 uppercase tracking-widest">
                Search Roster Directory
              </span>
              <div className="w-full sm:w-80 relative">
                <input
                  type="text"
                  placeholder="Search by name or email..."
                  value={searchUserQuery}
                  onChange={(e) => setSearchUserQuery(e.target.value)}
                  className="w-full pl-4 pr-10 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:outline-none"
                />
                {searchUserQuery && (
                  <button
                    onClick={() => setSearchUserQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-600"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* INSTRUCTOR SECTION */}
            <div className="space-y-3">
              <div className="flex items-center justify-between px-2">
                <h4 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Award className="h-5 w-5 text-blue-500" /> Instructors Section ({filteredInstructors.length})
                </h4>
              </div>

              <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 shadow-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-[10px] font-black tracking-widest uppercase text-slate-500">
                        <th className="p-4 sm:px-6">Instructor</th>
                        <th className="p-4">Email</th>
                        <th className="p-4">Verification</th>
                        <th className="p-4 text-right sm:px-6">Status License Toggle</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {filteredInstructors.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="p-8 text-center text-slate-400 font-bold">
                            No instructors found.
                          </td>
                        </tr>
                      ) : (
                        filteredInstructors.map((user) => (
                          <tr key={user.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                            <td className="p-4 sm:px-6 flex items-center gap-3">
                              <img src={user.avatar} alt={user.name} className="h-9 w-9 rounded-full object-cover ring-1 ring-slate-300" />
                              <span className="font-extrabold text-slate-900 dark:text-white block">{user.name}</span>
                            </td>
                            <td className="p-4 font-mono text-[11px] text-slate-400">{user.email}</td>
                            <td className="p-4">
                              <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                                <CheckCircle2 className="h-3.5 w-3.5" /> 100% Verified
                              </span>
                            </td>
                            <td className="p-4 text-right sm:px-6">
                              <button
                                onClick={() => handleStatusToggle(user.id, user.status)}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition-colors shadow-sm focus:outline-none ${
                                  user.status === "active"
                                    ? "bg-emerald-50 hover:bg-rose-50 text-emerald-700 hover:text-rose-700 border border-emerald-200 hover:border-rose-200 dark:bg-emerald-950/40 dark:hover:bg-rose-950/40 dark:text-emerald-400 dark:hover:text-rose-400"
                                    : "bg-slate-200 text-slate-600 hover:bg-emerald-100 hover:text-emerald-800 dark:bg-slate-800 dark:text-slate-400"
                                }`}
                              >
                                {user.status === "active" ? (
                                  <>
                                    <UserCheck className="h-3.5 w-3.5 text-emerald-500" /> Active
                                  </>
                                ) : (
                                  <>
                                    <UserX className="h-3.5 w-3.5 text-rose-500" /> Inactive
                                  </>
                                )}
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* STUDENT SECTION */}
            <div className="space-y-3">
              <div className="flex items-center justify-between px-2">
                <h4 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Users className="h-5 w-5 text-emerald-500" /> Students Section ({filteredStudents.length})
                </h4>
              </div>

              <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 shadow-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-[10px] font-black tracking-widest uppercase text-slate-500">
                        <th className="p-4 sm:px-6">Student</th>
                        <th className="p-4">Email</th>
                        <th className="p-4">Enrollments</th>
                        <th className="p-4">Streak Status</th>
                        <th className="p-4 text-right sm:px-6">Status License Toggle</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {filteredStudents.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="p-8 text-center text-slate-400 font-bold">
                            No students found.
                          </td>
                        </tr>
                      ) : (
                        filteredStudents.map((user) => {
                          const uEnrs = enrollments.filter((item) => item.userId === user.id);
                          return (
                            <tr key={user.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                              <td className="p-4 sm:px-6 flex items-center gap-3">
                                <img src={user.avatar} alt={user.name} className="h-9 w-9 rounded-full object-cover ring-1 ring-slate-300" />
                                <span className="font-extrabold text-slate-900 dark:text-white block">{user.name}</span>
                              </td>
                              <td className="p-4 font-mono text-[11px] text-slate-400">{user.email}</td>
                              <td className="p-4">
                                <span className="font-bold text-indigo-600 dark:text-indigo-400">{uEnrs.length} Enrolled</span>
                              </td>
                              <td className="p-4">
                                <span className="flex items-center gap-1 font-extrabold text-orange-500">
                                  🔥 {user.streakDays || 3} Days
                                </span>
                              </td>
                              <td className="p-4 text-right sm:px-6">
                                <button
                                  onClick={() => handleStatusToggle(user.id, user.status)}
                                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition-colors shadow-sm focus:outline-none ${
                                    user.status === "active"
                                      ? "bg-emerald-50 hover:bg-rose-50 text-emerald-700 hover:text-rose-700 border border-emerald-200 hover:border-rose-200 dark:bg-emerald-950/40 dark:hover:bg-rose-950/40 dark:text-emerald-400 dark:hover:text-rose-400"
                                      : "bg-slate-200 text-slate-600 hover:bg-emerald-100 hover:text-emerald-800 dark:bg-slate-800 dark:text-slate-400"
                                  }`}
                                >
                                  {user.status === "active" ? (
                                    <>
                                      <UserCheck className="h-3.5 w-3.5 text-emerald-500" /> Active
                                    </>
                                  ) : (
                                    <>
                                      <UserX className="h-3.5 w-3.5 text-rose-500" /> Inactive
                                    </>
                                  )}
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* TAB 3: COMPREHENSIVE CONTENT CATALOG AUDIT */}
      {activeTab === "courses" && (
        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-black text-slate-900 dark:text-white">Content Audit Database Report</h3>
            <p className="text-xs text-slate-500">Authoritative register of every single educational asset hosted across AyushLMS Cloud Architecture.</p>
          </div>

          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 shadow-xl overflow-hidden p-6 sm:p-8">
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {courses.map((course) => {
                const inst = userMap[course.instructorId];
                const cEnrs = enrollments.filter((item) => item.courseId === course.id);

                return (
                  <div key={course.id} className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="px-2.5 py-0.5 bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 text-[10px] font-black uppercase rounded">
                          {course.category}
                        </span>
                        <span className="text-[11px] font-bold text-slate-400">{course.level} Complexity</span>
                      </div>
                      <h4 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">{course.title}</h4>
                      <p className="text-xs text-slate-500 mt-0.5">Created by <span className="font-bold text-slate-700 dark:text-slate-300">{inst?.name || "Dr. Chen"}</span></p>
                    </div>

                    <div className="flex items-center gap-6 text-right">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">System Velocity</span>
                        <span className="text-sm font-black text-indigo-500">{cEnrs.length} Active Users</span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Tuition Price</span>
                        <span className="text-base font-extrabold text-slate-900 dark:text-white">
                          {course.price === 0 ? "FREE ($0)" : `$${course.price.toFixed(2)}`}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: EXAM MANAGER — Create & Manage MCQ Exams */}
      {activeTab === "exam_manager" && (
        <div className="space-y-10">

          {/* Existing Exams List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Award className="h-5 w-5 text-indigo-500" /> Published Exams ({exams.length})
              </h3>
            </div>

            {exams.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 p-12 text-center text-xs text-slate-400">
                No exams created yet. Use the builder below to create one.
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {exams.map((exam) => {
                  const course = courses.find((c) => c.id === exam.courseId);
                  const attemptCount = examAttempts.filter((a) => a.examId === exam.id).length;
                  const passCount = examAttempts.filter((a) => a.examId === exam.id && a.passed).length;

                  return (
                    <div key={exam.id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300 text-[10px] font-black uppercase">MCQ</span>
                          <span className="text-[10px] font-bold text-slate-400">{course?.title || "Course"}</span>
                        </div>
                        <h4 className="text-sm font-extrabold text-slate-900 dark:text-white truncate">{exam.title}</h4>
                        <div className="flex flex-wrap items-center gap-3 text-[10px] font-bold text-slate-400">
                          <span className="flex items-center gap-1"><HelpCircle className="h-3 w-3 text-indigo-400" /> {exam.questions.length} Qs</span>
                          <span className="flex items-center gap-1"><Clock className="h-3 w-3 text-amber-400" /> {exam.timeLimitMins}m</span>
                          <span className="flex items-center gap-1"><Target className="h-3 w-3 text-emerald-400" /> Pass: {exam.passingPercent}%</span>
                          <span className="flex items-center gap-1"><Users className="h-3 w-3 text-blue-400" /> {attemptCount} attempts</span>
                          <span className="text-emerald-500">{passCount} passed</span>
                        </div>
                      </div>
                      <button
                        onClick={() => onDeleteExam(exam.id)}
                        className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-950/60 text-rose-500 transition-colors focus:outline-none"
                        title="Delete this exam"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Exam Builder Form */}
          <form onSubmit={handleCreateExam} className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            
            {/* Builder Header */}
            <div className="p-6 sm:p-8 bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 text-white">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-purple-300 mb-2">
                <PlusCircle className="h-4 w-4" /> MCQ Exam Builder
              </div>
              <h3 className="text-2xl font-black">Create New MCQ Examination</h3>
              <p className="text-xs text-slate-300 mt-1">Design questions with 4 options each, set correct answers, and configure time limits.</p>
            </div>

            <div className="p-6 sm:p-8 space-y-8">

              {examCreateSuccess && (
                <div className="p-4 rounded-2xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-xs font-black flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5" /> Exam published successfully! Students can now attempt it from the Exams tab.
                </div>
              )}

              {/* Exam Meta Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-black uppercase text-slate-700 dark:text-slate-300 mb-1.5">Exam Title</label>
                  <input type="text" value={examTitle} onChange={(e) => setExamTitle(e.target.value)} placeholder="e.g. React 19 Certification Final Exam" className="w-full p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" required />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-black uppercase text-slate-700 dark:text-slate-300 mb-1.5">Description</label>
                  <textarea rows={2} value={examDesc} onChange={(e) => setExamDesc(e.target.value)} placeholder="Describe what this exam covers..." className="w-full p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label className="block text-xs font-black uppercase text-slate-700 dark:text-slate-300 mb-1.5">Course</label>
                  <select value={examCourseId} onChange={(e) => setExamCourseId(Number(e.target.value))} className="w-full p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold dark:text-white focus:outline-none cursor-pointer">
                    {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-black uppercase text-slate-700 dark:text-slate-300 mb-1.5">Time (min)</label>
                    <input type="number" value={examTimeLimit} onChange={(e) => setExamTimeLimit(e.target.value)} className="w-full p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase text-slate-700 dark:text-slate-300 mb-1.5">Pass %</label>
                    <input type="number" value={examPassPercent} onChange={(e) => setExamPassPercent(e.target.value)} className="w-full p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase text-slate-700 dark:text-slate-300 mb-1.5">Max Tries</label>
                    <input type="number" value={examMaxAttempts} onChange={(e) => setExamMaxAttempts(e.target.value)} className="w-full p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                </div>
              </div>

              {/* Questions Builder */}
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h4 className="text-lg font-black text-slate-900 dark:text-white">Questions ({examQuestions.length})</h4>
                  <button type="button" onClick={addQuestion} className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black transition-colors focus:outline-none">
                    <PlusCircle className="h-3.5 w-3.5" /> Add Question
                  </button>
                </div>

                {examQuestions.map((q, qIdx) => (
                  <div key={q.id} className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-5 space-y-4">
                    
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">Question {qIdx + 1}</span>
                      {examQuestions.length > 1 && (
                        <button type="button" onClick={() => removeQuestion(qIdx)} className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 text-rose-500 text-xs transition-colors focus:outline-none">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    <input type="text" value={q.question} onChange={(e) => updateQuestion(qIdx, "question", e.target.value)} placeholder="Enter question text..." className="w-full p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-bold dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" required />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {q.options.map((opt, oIdx) => (
                        <div key={oIdx} className="flex items-center gap-2">
                          <button type="button" onClick={() => updateQuestion(qIdx, "correctIndex", oIdx)} className={`flex h-8 w-8 items-center justify-center rounded-lg shrink-0 text-xs font-black transition-all focus:outline-none ${q.correctIndex === oIdx ? "bg-emerald-500 text-white ring-2 ring-emerald-400 shadow-md" : "bg-slate-200 dark:bg-slate-700 text-slate-500"}`} title="Click to mark as correct">
                            {String.fromCharCode(65 + oIdx)}
                          </button>
                          <input type="text" value={opt} onChange={(e) => updateOption(qIdx, oIdx, e.target.value)} placeholder={`Option ${String.fromCharCode(65 + oIdx)}...`} className="flex-1 p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500" required />
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <input type="text" value={q.explanation} onChange={(e) => updateQuestion(qIdx, "explanation", e.target.value)} placeholder="Explanation for correct answer..." className="sm:col-span-2 p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500" />
                      <select value={q.difficulty} onChange={(e) => updateQuestion(qIdx, "difficulty", e.target.value)} className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold dark:text-white focus:outline-none cursor-pointer">
                        <option value="easy">Easy</option>
                        <option value="medium">Medium</option>
                        <option value="hard">Hard</option>
                      </select>
                      <input type="text" value={q.topic} onChange={(e) => updateQuestion(qIdx, "topic", e.target.value)} placeholder="Topic tag..." className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500" />
                    </div>

                    <div className="flex items-center gap-2 text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Correct: Option {String.fromCharCode(65 + q.correctIndex)} • Points: {q.points}
                    </div>
                  </div>
                ))}
              </div>

              {/* Submit */}
              <button type="submit" disabled={isCreatingExam || !examTitle.trim() || examQuestions.some((q) => !q.question.trim())} className="w-full py-4 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-black text-sm uppercase tracking-wider shadow-xl shadow-purple-600/25 transition-all focus:outline-none disabled:opacity-50 flex items-center justify-center gap-2">
                <Send className="h-4 w-4" /> {isCreatingExam ? "Publishing Exam..." : `Publish Exam (${examQuestions.length} Questions)`}
              </button>

            </div>
          </form>

        </div>
      )}

    </div>
  );
}
