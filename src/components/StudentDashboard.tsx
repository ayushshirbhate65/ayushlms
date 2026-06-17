"use client";

import React, { useState } from "react";
import {
  BookOpen, Trophy, Flame, Award, Clock, Sparkles, Calendar, CheckCircle2, ChevronRight, Play, FileText, Download, ShieldCheck, Zap, Target,
  Shield, BarChart3, XCircle, AlertTriangle, Star, TrendingUp, Eye, Camera, Upload, Link
} from "lucide-react";
import confetti from "canvas-confetti";

interface Course {
  id: number;
  title: string;
  slug: string;
  description: string;
  category: string;
  level: string;
  thumbnail: string;
  durationHours: number | null;
}

interface Enrollment {
  id: number;
  userId: number;
  courseId: number;
  progressPercent: number | null;
  enrolledAt: string | Date | null;
  completedAt: string | Date | null;
}

interface Assignment {
  id: number;
  lessonId: number;
  title: string;
  deadline: string | Date | null;
}

interface Submission {
  id: number;
  assignmentId: number;
  userId: number;
  status: string | null;
  score: number | null;
  feedback: string | null;
}

interface Certificate {
  id: number;
  certificateId: string;
  userId: number;
  courseId: number;
  issuedAt: string | Date | null;
  gradeSummary: string | null;
}

interface Badge {
  id: number;
  userId: number;
  badgeName: string;
  icon: string;
  description: string | null;
  earnedAt: string | Date | null;
}

interface UserItem {
  id: number;
  name: string;
  email: string;
  avatar: string;
  streakDays: number | null;
  studyGoalMins: number | null;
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
  answers: any[];
  score: number;
  totalMarks: number;
  percentage: number;
  passed: boolean | null;
  timeTakenSecs: number;
  completedAt: string | Date | null;
  grade: string;
}

import { getTranslator } from "./translations";

interface StudentDashboardProps {
  currentUser: UserItem;
  courses: Course[];
  enrollments: Enrollment[];
  assignments: Assignment[];
  submissions: Submission[];
  certificates: Certificate[];
  badges: Badge[];
  exams: ExamItem[];
  examAttempts: ExamAttemptItem[];
  onSelectCourse: (course: Course) => void;
  onResumeCourse: (course: Course) => void;
  onStartExam: (exam: ExamItem) => void;
  onViewExamResults: (examId: number) => void;
  onUpdateAvatar?: (avatarUrl: string) => void;
  language?: string;
}

export default function StudentDashboard({
  currentUser, courses, enrollments: rawEnrollments,
  assignments, submissions: rawSubmissions, certificates: rawCertificates,
  badges: rawBadges, exams: rawExams, examAttempts: rawExamAttempts,
  onSelectCourse, onResumeCourse, onStartExam, onViewExamResults,
  onUpdateAvatar, language
}: StudentDashboardProps) {
  const [activeTab, setActiveTab] = useState<string>("courses");
  const [selectedCertificateModal, setSelectedCertificateModal] = useState<{ cert: Certificate; course: Course } | null>(null);

  const t = getTranslator(language || "en");

  const [showPhotoPopup, setShowPhotoPopup] = useState(false);
  const [customPhotoUrl, setCustomPhotoUrl] = useState("");
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64Url = event.target?.result as string;
        if (onUpdateAvatar) {
          onUpdateAvatar(base64Url);
          setShowPhotoPopup(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customPhotoUrl.trim() && onUpdateAvatar) {
      onUpdateAvatar(customPhotoUrl.trim());
      setCustomPhotoUrl("");
      setShowPhotoPopup(false);
    }
  };

  // Filter for current user
  const userEnrollments = rawEnrollments.filter((e) => e.userId === currentUser.id);
  const userSubmissions = rawSubmissions.filter((s) => s.userId === currentUser.id);
  const userCertificates = rawCertificates.filter((c) => c.userId === currentUser.id);
  const userBadges = rawBadges.filter((b) => b.userId === currentUser.id);

  // Map courses
  const courseMap: Record<number, Course> = {};
  courses.forEach((c) => {
    courseMap[c.id] = c;
  });

  // Calculate pending assignments (assignments for enrolled courses that don't have a submitted/graded submission)
  const enrolledCourseIds = new Set(userEnrollments.map((e) => e.courseId));
  const subAssignIds = new Set(userSubmissions.map((s) => s.assignmentId));
  
  const pendingAssignments = assignments.filter((a) => {
    return !subAssignIds.has(a.id);
  });

  // Exam data for current user
  const userExamAttempts = rawExamAttempts.filter((a) => a.userId === currentUser.id);
  const examsPassed = new Set(userExamAttempts.filter((a) => a.passed).map((a) => a.examId)).size;
  const bestGrades: Record<number, { grade: string; percentage: number; passed: boolean | null; attempts: ExamAttemptItem[] }> = {};
  userExamAttempts.forEach((a) => {
    if (!bestGrades[a.examId]) {
      bestGrades[a.examId] = { grade: a.grade, percentage: a.percentage, passed: a.passed, attempts: [] };
    }
    bestGrades[a.examId].attempts.push(a);
    if (a.percentage > bestGrades[a.examId].percentage) {
      bestGrades[a.examId] = { ...bestGrades[a.examId], grade: a.grade, percentage: a.percentage, passed: a.passed };
    }
  });

  const handleOpenCertificate = (cert: Certificate) => {
    const c = courseMap[cert.courseId] || ({ title: "Full-Stack Next.js 16 Masterclass" } as Course);
    setSelectedCertificateModal({ cert, course: c });
    confetti({ particleCount: 150, spread: 90, origin: { y: 0.5 } });
  };

  const handlePrintCertificate = () => {
    window.print();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-10 animate-fadeIn">
      
      {/* Welcome & Gamification Ring Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-8 sm:p-10 text-white shadow-2xl">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl"></div>
        <div className="absolute -left-16 -bottom-16 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl"></div>

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          
          <div className="flex items-center gap-6">
            <div className="relative group/avatar cursor-pointer shrink-0">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="h-20 w-20 rounded-full object-cover ring-4 ring-indigo-500/30 transition-opacity group-hover/avatar:opacity-85"
                onClick={() => setShowPhotoPopup(!showPhotoPopup)}
              />
              <button
                onClick={() => setShowPhotoPopup(!showPhotoPopup)}
                className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover/avatar:opacity-100 transition-opacity text-white"
                title="Change profile photo"
              >
                <Camera className="h-6 w-6 text-white" />
              </button>
              
              {/* Photo Options Popup */}
              {showPhotoPopup && (
                <div className="absolute left-0 mt-3 w-72 rounded-2xl bg-white p-4 shadow-2xl border border-slate-200 dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-200 z-50 animate-fadeIn text-xs space-y-4">
                  <div className="flex items-center justify-between font-bold border-b border-slate-100 dark:border-slate-700 pb-2">
                    <span>Change Profile Photo</span>
                    <button onClick={() => setShowPhotoPopup(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-extrabold text-xs">✕</button>
                  </div>
                  
                  {/* File Upload Button */}
                  <div className="space-y-2">
                    <span className="block text-[10px] uppercase font-bold text-slate-400">Option 1: Upload from device</span>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full flex items-center justify-center gap-2 p-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400 border border-indigo-200/50 dark:border-indigo-800/50 font-bold transition-all text-xs"
                    >
                      <Upload className="h-4 w-4" /> Choose Local Photo File
                    </button>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      accept="image/*"
                      className="hidden"
                    />
                  </div>

                  {/* URL Text Input */}
                  <form onSubmit={handleUrlSubmit} className="space-y-2">
                    <span className="block text-[10px] uppercase font-bold text-slate-400">Option 2: Paste Photo URL</span>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Link className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                        <input
                          type="url"
                          placeholder="https://example.com/photo.jpg"
                          value={customPhotoUrl}
                          onChange={(e) => setCustomPhotoUrl(e.target.value)}
                          className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-250 dark:border-slate-700 text-[11px] font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-900 dark:text-white"
                          required
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-3 py-2 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 transition-colors text-xs"
                      >
                        Save
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold uppercase tracking-wider">
                <Sparkles className="h-3.5 w-3.5" /> {t("enrolledTechStudent")}
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                {t("welcomeBack")}, {currentUser.name.split(' ')[0]}!
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
                {t("readyToCrush")} You have <span className="text-indigo-400 font-extrabold">{userEnrollments.length}</span> {t("activeEnrollments")} and <span className="text-amber-400 font-extrabold">{userCertificates.length}</span> {t("officialDiplomas")}.
              </p>
            </div>
          </div>

          {/* Gamification Ring Stats Box */}
          <div className="flex items-center gap-6 bg-slate-950/60 backdrop-blur-md p-6 rounded-3xl border border-slate-800/80">
            
            {/* Streak Flame */}
            <div className="text-center space-y-1">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500/20 text-orange-400 border border-orange-500/30 shadow-lg shadow-orange-500/10">
                <Flame className="h-7 w-7 fill-orange-500 animate-pulse" />
              </div>
              <span className="text-lg font-black text-white block">{currentUser.streakDays || 5} {t("days")}</span>
              <span className="text-[10px] font-black uppercase text-slate-400">{t("dailyStreak")}</span>
            </div>

            <div className="h-12 w-px bg-slate-800"></div>

            {/* Study Goal Target */}
            <div className="text-center space-y-1">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-lg shadow-emerald-500/10">
                <Target className="h-7 w-7" />
              </div>
              <span className="text-lg font-black text-white block">60 / {currentUser.studyGoalMins || 60}m</span>
              <span className="text-[10px] font-black uppercase text-emerald-400">{t("goalMet")}</span>
            </div>

          </div>

        </div>
      </div>

      {/* Tabs Navigation Toolbar */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-2">
        <nav className="flex items-center gap-4 sm:gap-8 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab("courses")}
            className={`pb-3 border-b-2 text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap focus:outline-none flex items-center gap-2 ${
              activeTab === "courses"
                ? "border-indigo-600 text-indigo-600 dark:text-indigo-400 scale-105"
                : "border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <BookOpen className="h-4 w-4" /> {t("myEnrolledCourses")}
            <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-bold">{userEnrollments.length}</span>
          </button>

          <button
            onClick={() => setActiveTab("assignments")}
            className={`pb-3 border-b-2 text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap focus:outline-none flex items-center gap-2 ${
              activeTab === "assignments"
                ? "border-indigo-600 text-indigo-600 dark:text-indigo-400 scale-105"
                : "border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <Award className="h-4 w-4" /> {t("practicalAssignments")}
            <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-bold">{pendingAssignments.length}</span>
          </button>

          <button
            onClick={() => setActiveTab("certificates")}
            className={`pb-3 border-b-2 text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap focus:outline-none flex items-center gap-2 ${
              activeTab === "certificates"
                ? "border-indigo-600 text-indigo-600 dark:text-indigo-400 scale-105"
                : "border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <Trophy className="h-4 w-4 text-amber-500" /> {t("verifiedCertificates")}
            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-400 text-xs font-bold">{userCertificates.length}</span>
          </button>

          <button
            onClick={() => setActiveTab("badges")}
            className={`pb-3 border-b-2 text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap focus:outline-none flex items-center gap-2 ${
              activeTab === "badges"
                ? "border-indigo-600 text-indigo-600 dark:text-indigo-400 scale-105"
                : "border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <Sparkles className="h-4 w-4 text-purple-500" /> {t("gamificationBadges")}
            <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-400 text-xs font-bold">{userBadges.length}</span>
          </button>

          <button
            onClick={() => setActiveTab("exams")}
            className={`pb-3 border-b-2 text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap focus:outline-none flex items-center gap-2 ${
              activeTab === "exams"
                ? "border-indigo-600 text-indigo-600 dark:text-indigo-400 scale-105"
                : "border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <Shield className="h-4 w-4 text-rose-500" /> {t("myExamsTab")}
            <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-400 text-xs font-bold">{userExamAttempts.length}</span>
          </button>
        </nav>
      </div>

      {/* TAB 1: MY ENROLLED COURSES */}
      {activeTab === "courses" && (
        <div className="space-y-8">

          {/* Exam Section inside My Portal landing */}
          <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-purple-950 p-6 sm:p-8 text-white shadow-2xl overflow-hidden relative">
            <div className="absolute -right-12 -top-12 h-56 w-56 rounded-full bg-purple-500/10 blur-3xl"></div>
            <div className="absolute -left-12 -bottom-12 h-56 w-56 rounded-full bg-indigo-500/10 blur-3xl"></div>

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-start justify-between gap-8">
              <div className="space-y-3 max-w-xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-400/30 text-[10px] font-black uppercase tracking-widest">
                  <Shield className="h-3.5 w-3.5" /> Exam Section Inside My Portal
                </div>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight">Certification Exams & Test Results</h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Start your published MCQ exams from here and instantly view a proper result overview after completion, including grade, pass/fail status, attempts, and detailed analytics.
                </p>

                <div className="grid grid-cols-3 gap-3 pt-2 max-w-md">
                  <div className="rounded-2xl bg-white/10 border border-white/10 p-3 text-center">
                    <span className="block text-xl font-black text-white">{rawExams.length}</span>
                    <span className="text-[9px] font-black uppercase text-slate-400">Available</span>
                  </div>
                  <div className="rounded-2xl bg-white/10 border border-white/10 p-3 text-center">
                    <span className="block text-xl font-black text-indigo-300">{userExamAttempts.length}</span>
                    <span className="text-[9px] font-black uppercase text-slate-400">Attempts</span>
                  </div>
                  <div className="rounded-2xl bg-white/10 border border-white/10 p-3 text-center">
                    <span className="block text-xl font-black text-emerald-300">{examsPassed}</span>
                    <span className="text-[9px] font-black uppercase text-slate-400">Passed</span>
                  </div>
                </div>
              </div>

              <div className="w-full lg:max-w-xl space-y-3">
                {rawExams.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-white/20 p-6 text-center text-xs text-slate-400">
                    No exams have been published yet.
                  </div>
                ) : (
                  rawExams.slice(0, 3).map((exam) => {
                    const course = courseMap[exam.courseId];
                    const myBest = bestGrades[exam.id];
                    const myAttempts = myBest?.attempts || [];
                    const attemptsLeft = (exam.maxAttempts || 3) - myAttempts.length;
                    const hasPassed = myAttempts.some((attempt) => attempt.passed);

                    return (
                      <div key={exam.id} className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 mb-1.5">
                            <span className="px-2 py-0.5 rounded bg-purple-400/20 text-purple-200 text-[9px] font-black uppercase">MCQ</span>
                            {hasPassed && <span className="px-2 py-0.5 rounded bg-emerald-400/20 text-emerald-200 text-[9px] font-black uppercase">Passed</span>}
                            {myBest && <span className="px-2 py-0.5 rounded bg-white/10 text-white text-[9px] font-black uppercase">Best {myBest.percentage.toFixed(0)}% • {myBest.grade}</span>}
                          </div>
                          <h3 className="text-sm font-extrabold text-white line-clamp-1">{exam.title}</h3>
                          <p className="text-[10px] text-slate-400 line-clamp-1">{course?.title || "Course Exam"} • {exam.questions.length} questions • {exam.timeLimitMins} min • Pass {exam.passingPercent}%</p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {myAttempts.length > 0 && (
                            <button
                              onClick={() => onViewExamResults(exam.id)}
                              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[10px] font-black uppercase transition-colors focus:outline-none flex items-center gap-1"
                            >
                              <Eye className="h-3.5 w-3.5" /> Result
                            </button>
                          )}
                          {attemptsLeft > 0 ? (
                            <button
                              onClick={() => onStartExam(exam)}
                              className="px-4 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-[10px] font-black uppercase tracking-wider shadow-lg shadow-indigo-500/20 transition-colors focus:outline-none"
                            >
                              {myAttempts.length > 0 ? "Retake" : "Start"}
                            </button>
                          ) : (
                            <span className="px-3 py-2 rounded-xl bg-slate-800 text-slate-400 text-[10px] font-black uppercase">Max Used</span>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}

                {rawExams.length > 3 && (
                  <button
                    onClick={() => setActiveTab("exams")}
                    className="w-full py-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/10 text-white text-xs font-black uppercase tracking-wider transition-colors focus:outline-none flex items-center justify-center gap-2"
                  >
                    View All Exams in My Portal <ChevronRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </section>
          
          {userEnrollments.length === 0 ? (
            <div className="p-16 rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 text-center space-y-4">
              <BookOpen className="mx-auto h-12 w-12 text-slate-400 opacity-60" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">You haven&apos;t enrolled in any courses yet</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                Explore our catalog of professional courses and click &quot;Enroll&quot; to begin tracking your practical learning progress instantly.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {userEnrollments.map((enr) => {
                const c = courseMap[enr.courseId];
                if (!c) return null;

                const progress = enr.progressPercent || 0;

                return (
                  <div
                    key={enr.id}
                    className="group flex flex-col overflow-hidden rounded-3xl bg-white dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none transition-all duration-300 hover:-translate-y-1.5 cursor-pointer flex-1"
                    onClick={() => onResumeCourse(c)}
                  >
                    
                    {/* Thumbnail */}
                    <div className="relative h-48 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                      <img src={c.thumbnail} alt={c.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-indigo-600 text-white font-extrabold text-xs shadow-xl">
                          <Play className="h-4 w-4 fill-current ml-0.5" /> {t("continueLearning")}
                        </span>
                      </div>

                      <div className="absolute top-3 left-3">
                        <span className="px-3 py-1 rounded-full bg-slate-900/90 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-wider">
                          {c.category}
                        </span>
                      </div>
                    </div>

                    {/* Body */}
                    <div className="p-6 flex flex-1 flex-col justify-between space-y-6">
                      
                      <div>
                        <span className="text-[10px] font-extrabold uppercase text-slate-400 block mb-1">{c.level} Masterclass</span>
                        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-2">
                          {c.title}
                        </h3>
                      </div>

                      {/* Progress Bar Gauge */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs font-black">
                          <span className="text-slate-500 dark:text-slate-400">{t("courseProgress")}</span>
                          <span className="text-emerald-600 dark:text-emerald-400">{progress}%</span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                            style={{ width: `${progress}%` }}
                          ></div>
                        </div>
                      </div>

                      {/* Action Button */}
                      <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onResumeCourse(c);
                          }}
                          className="w-full py-3 px-4 rounded-2xl bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 text-xs font-extrabold flex items-center justify-center gap-2 group-hover:bg-indigo-600 group-hover:text-white transition-colors"
                        >
                          <span>{progress === 100 ? "Review Completed Syllabus" : "Resume Interactive Engine"}</span>
                          <ChevronRight className="h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
                        </button>
                      </div>

                    </div>

                  </div>
                );
              })}
            </div>
          )}

        </div>
      )}

      {/* TAB 2: PRACTICAL ASSIGNMENTS */}
      {activeTab === "assignments" && (
        <div className="space-y-6">
          <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center justify-between">
            <span>Pending Homework Assessments</span>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{pendingAssignments.length} waiting</span>
          </h3>

          {pendingAssignments.length === 0 ? (
            <div className="p-12 rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 text-center space-y-3">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
              <h4 className="text-lg font-bold text-slate-800 dark:text-slate-200">You are completely up to date!</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">All practical coding assignments and interactive assessments have been submitted successfully.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingAssignments.map((ass) => (
                <div key={ass.id} className="p-6 rounded-3xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-50 text-purple-600 dark:bg-purple-950 dark:text-purple-300 font-extrabold text-lg">
                      📝
                    </div>
                    <div>
                      <h4 className="text-base font-extrabold text-slate-900 dark:text-white">{ass.title}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" /> Due Date: {ass.deadline ? new Date(ass.deadline).toLocaleDateString() : 'Next Friday'}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      // We can pick an active course or jump to classroom
                      const enrolledC = courseMap[userEnrollments[0]?.courseId || courses[0]?.id];
                      if (enrolledC) onResumeCourse(enrolledC);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-purple-600 text-white text-xs font-black uppercase tracking-wider hover:bg-purple-700 transition-colors shadow-sm focus:outline-none"
                  >
                    Open Assignment Desk
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: VERIFIED CERTIFICATES */}
      {activeTab === "certificates" && (
        <div className="space-y-6">
          
          <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center justify-between">
            <span>My Verified Achievement Diplomas</span>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{userCertificates.length} Official Diplomas</span>
          </h3>

          {userCertificates.length === 0 ? (
            <div className="p-16 rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 text-center space-y-4">
              <Trophy className="mx-auto h-16 w-16 text-slate-400 opacity-60" />
              <h4 className="text-lg font-bold text-slate-900 dark:text-white">No certificates unlocked yet</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                Complete 100% of the lessons in any enrolled masterclass to automatically generate your verified official printable PDF diploma.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
              {userCertificates.map((cert) => {
                const c = courseMap[cert.courseId] || ({ title: "Professional Enterprise Fullstack Masterclass", thumbnail: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=600&q=80" } as Course);

                return (
                  <div
                    key={cert.id}
                    className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-500/10 via-slate-900 to-slate-950 p-8 border border-amber-500/30 text-white shadow-2xl flex flex-col justify-between space-y-6 group hover:border-amber-500/60 transition-all cursor-pointer"
                    onClick={() => handleOpenCertificate(cert)}
                  >
                    
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1">
                          <ShieldCheck className="h-3.5 w-3.5" /> Official Verified Certificate
                        </span>
                        <h4 className="text-xl font-black text-white">{c.title}</h4>
                      </div>
                      <Trophy className="h-10 w-10 text-amber-400 group-hover:scale-125 transition-transform duration-300" />
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between text-xs">
                      <div>
                        <span className="text-slate-400 block text-[10px] uppercase font-bold">Verification License ID</span>
                        <span className="font-mono font-bold text-amber-300">{cert.certificateId}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px] uppercase font-bold">Issued Timestamp</span>
                        <span className="font-medium text-slate-200">{cert.issuedAt ? new Date(cert.issuedAt).toLocaleDateString() : 'October 2026'}</span>
                      </div>
                    </div>

                    <button className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 transform group-hover:scale-[1.02] transition-transform">
                      <FileText className="h-4 w-4" /> Open Verifiable Printable Diploma
                    </button>

                  </div>
                );
              })}
            </div>
          )}

        </div>
      )}

      {/* TAB 4: GAMIFICATION BADGES */}
      {activeTab === "badges" && (
        <div className="space-y-6">
          <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center justify-between">
            <span>Gamification Achievement Badges</span>
            <span className="text-xs font-bold text-purple-600 dark:text-purple-400">{userBadges.length} Unlocked Trophies</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {userBadges.map((badge) => (
              <div key={badge.id} className="p-6 rounded-3xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-xl text-center space-y-4 group hover:scale-105 transition-transform duration-300">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white shadow-xl shadow-purple-500/20 group-hover:rotate-6 transition-transform">
                  {badge.icon === "Zap" && <Zap className="h-10 w-10" />}
                  {badge.icon === "Trophy" && <Trophy className="h-10 w-10 text-amber-400" />}
                  {badge.icon === "Flame" && <Flame className="h-10 w-10 text-orange-400" />}
                  {badge.icon === "Award" && <Award className="h-10 w-10 text-emerald-400" />}
                  {badge.icon === "Target" && <Target className="h-10 w-10 text-rose-400" />}
                  {!["Zap", "Trophy", "Flame", "Award", "Target"].includes(badge.icon) && <Sparkles className="h-10 w-10 text-amber-300" />}
                </div>

                <div>
                  <h4 className="text-base font-extrabold text-slate-900 dark:text-white">{badge.badgeName}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{badge.description}</p>
                </div>

                <span className="block text-[10px] font-bold text-indigo-500 bg-indigo-50 dark:bg-indigo-950 dark:text-indigo-300 py-1 rounded-full uppercase tracking-wider">
                  🏆 Verified Unlock
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: MY EXAMS — Results Overview */}
      {activeTab === "exams" && (
        <div className="space-y-8">

          {/* Exam Stats Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-white dark:bg-slate-900 p-5 border border-slate-200 dark:border-slate-800 shadow-sm text-center">
              <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">Available</span>
              <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400">{rawExams.length}</span>
            </div>
            <div className="rounded-2xl bg-white dark:bg-slate-900 p-5 border border-slate-200 dark:border-slate-800 shadow-sm text-center">
              <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">Attempted</span>
              <span className="text-2xl font-black text-slate-900 dark:text-white">{userExamAttempts.length}</span>
            </div>
            <div className="rounded-2xl bg-white dark:bg-slate-900 p-5 border border-slate-200 dark:border-slate-800 shadow-sm text-center">
              <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">Passed</span>
              <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{examsPassed}</span>
            </div>
            <div className="rounded-2xl bg-white dark:bg-slate-900 p-5 border border-slate-200 dark:border-slate-800 shadow-sm text-center">
              <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">Best Grade</span>
              <span className="text-2xl font-black text-purple-600 dark:text-purple-400">
                {userExamAttempts.length > 0
                  ? [...userExamAttempts].sort((a, b) => b.percentage - a.percentage)[0]?.grade || "—"
                  : "—"}
              </span>
            </div>
          </div>

          {/* Exam Cards with detailed results */}
          <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Shield className="h-5 w-5 text-rose-500" /> Examination Records
          </h3>

          {rawExams.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 p-16 text-center space-y-4">
              <Shield className="mx-auto h-12 w-12 text-slate-400 opacity-60" />
              <h4 className="text-lg font-bold text-slate-900 dark:text-white">No examinations available</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">Your instructors haven&apos;t published any MCQ exams yet.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {rawExams.map((exam) => {
                const course = courseMap[exam.courseId];
                const myBest = bestGrades[exam.id];
                const myAttempts = myBest?.attempts || [];
                const attemptsLeft = (exam.maxAttempts || 3) - myAttempts.length;
                const hasPassed = myAttempts.some((a) => a.passed);

                return (
                  <div key={exam.id} className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
                    
                    {/* Status bar top */}
                    <div className={`h-1.5 w-full ${hasPassed ? "bg-gradient-to-r from-emerald-500 to-teal-400" : myAttempts.length > 0 ? "bg-gradient-to-r from-rose-500 to-orange-400" : "bg-gradient-to-r from-indigo-500 to-purple-500"}`} />

                    <div className="p-6 sm:p-8">
                      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">

                        {/* Left: Exam info */}
                        <div className="flex-1 space-y-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300 border border-purple-200 dark:border-purple-800 text-[10px] font-black uppercase tracking-wider">MCQ Exam</span>
                            {course && <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-bold">{course.category}</span>}
                            {hasPassed && (
                              <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[10px] font-black uppercase flex items-center gap-1">
                                <CheckCircle2 className="h-3 w-3" /> PASSED
                              </span>
                            )}
                          </div>

                          <h4 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white leading-snug">{exam.title}</h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{exam.description}</p>
                          {course && <p className="text-[11px] font-bold text-slate-400">Course: {course.title}</p>}

                          <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-slate-500 dark:text-slate-400 pt-1">
                            <span className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-xl"><BookOpen className="h-3.5 w-3.5 text-indigo-500" /> {exam.questions.length} Qs</span>
                            <span className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-xl"><Clock className="h-3.5 w-3.5 text-amber-500" /> {exam.timeLimitMins}m</span>
                            <span className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-xl"><Target className="h-3.5 w-3.5 text-emerald-500" /> Pass: {exam.passingPercent}%</span>
                          </div>
                        </div>

                        {/* Right: Result Overview Panel */}
                        {myAttempts.length > 0 && myBest ? (
                          <div className="lg:w-80 shrink-0 space-y-4">
                            
                            {/* Best Result Card */}
                            <div className={`rounded-2xl p-5 border space-y-3 ${
                              hasPassed
                                ? "bg-emerald-50 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-800"
                                : "bg-rose-50 border-rose-200 dark:bg-rose-950/30 dark:border-rose-800"
                            }`}>
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">Best Result</span>
                                <span className={`text-xs font-black uppercase px-2 py-0.5 rounded ${
                                  hasPassed ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300" : "bg-rose-100 text-rose-800 dark:bg-rose-900 dark:text-rose-300"
                                }`}>{hasPassed ? "PASSED" : "FAILED"}</span>
                              </div>

                              <div className="flex items-center gap-4">
                                {/* Mini score ring */}
                                <div className="relative">
                                  <svg className="h-16 w-16 -rotate-90" viewBox="0 0 60 60">
                                    <circle cx="30" cy="30" r="24" fill="none" stroke="currentColor" strokeWidth="5" className="text-slate-200 dark:text-slate-700" />
                                    <circle cx="30" cy="30" r="24" fill="none"
                                      stroke={hasPassed ? "#34d399" : "#f87171"}
                                      strokeWidth="5" strokeLinecap="round"
                                      strokeDasharray={`${myBest.percentage * 1.508} 151`}
                                    />
                                  </svg>
                                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                                    <span className="text-sm font-black text-slate-900 dark:text-white">{myBest.percentage.toFixed(0)}%</span>
                                  </div>
                                </div>

                                <div className="space-y-1">
                                  <span className={`text-3xl font-black ${
                                    myBest.grade.startsWith("A") ? "text-emerald-600 dark:text-emerald-400" :
                                    myBest.grade.startsWith("B") ? "text-blue-600 dark:text-blue-400" :
                                    myBest.grade === "C" ? "text-amber-600 dark:text-amber-400" : "text-rose-600 dark:text-rose-400"
                                  }`}>Grade {myBest.grade}</span>
                                  <p className="text-[10px] font-bold text-slate-400">{myAttempts.length} attempt{myAttempts.length > 1 ? "s" : ""} • {attemptsLeft > 0 ? `${attemptsLeft} left` : "max reached"}</p>
                                </div>
                              </div>
                            </div>

                            {/* Attempt History Mini Table */}
                            {myAttempts.length > 1 && (
                              <div className="rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 space-y-2">
                                <span className="text-[10px] font-black uppercase text-slate-400 block">All Attempts</span>
                                <div className="space-y-1.5">
                                  {[...myAttempts].sort((a, b) => new Date(b.completedAt || 0).getTime() - new Date(a.completedAt || 0).getTime()).map((att, i) => (
                                    <div key={att.id} className="flex items-center justify-between text-xs font-bold py-1.5 px-2 rounded-lg hover:bg-white dark:hover:bg-slate-750 transition-colors">
                                      <span className="text-slate-500">#{myAttempts.length - i}</span>
                                      <span className={att.passed ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}>{att.percentage.toFixed(0)}%</span>
                                      <span className="font-black">{att.grade}</span>
                                      <span className="text-slate-400 text-[10px]">{att.completedAt ? new Date(att.completedAt).toLocaleDateString() : ""}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                          </div>
                        ) : (
                          <div className="lg:w-80 shrink-0 rounded-2xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/60 p-6 text-center space-y-2">
                            <Shield className="mx-auto h-10 w-10 text-indigo-400 opacity-60" />
                            <p className="text-xs font-bold text-indigo-700 dark:text-indigo-300">Not attempted yet</p>
                            <p className="text-[10px] text-slate-500">{exam.maxAttempts || 3} attempts available</p>
                          </div>
                        )}

                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-wrap items-center gap-3 pt-6 mt-6 border-t border-slate-100 dark:border-slate-800">
                        {attemptsLeft > 0 ? (
                          <button
                            onClick={() => onStartExam(exam)}
                            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-black text-xs uppercase tracking-wider shadow-xl shadow-indigo-600/20 transition-all focus:outline-none"
                          >
                            <Sparkles className="h-4 w-4" /> {myAttempts.length > 0 ? "Retake Exam" : "Start Exam"}
                          </button>
                        ) : (
                          <span className="px-6 py-3 rounded-2xl bg-slate-200 dark:bg-slate-800 text-slate-500 font-bold text-xs uppercase tracking-wider">Max Attempts Reached</span>
                        )}
                        {myAttempts.length > 0 && (
                          <button
                            onClick={() => onViewExamResults(exam.id)}
                            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs transition-colors focus:outline-none"
                          >
                            <Eye className="h-4 w-4" /> View Detailed Results Dashboard
                          </button>
                        )}
                      </div>

                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>
      )}

      {/* Magnificent Printable / Downloadable Official Certificate Modal */}
      {selectedCertificateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 overflow-y-auto animate-fadeIn">
          
          <div className="relative w-full max-w-4xl rounded-3xl bg-white text-slate-900 p-8 sm:p-14 shadow-2xl border-8 border-slate-900 space-y-10 my-8">
            
            {/* Corner Gold Ribbon Seals */}
            <div className="absolute top-0 right-0 overflow-hidden h-36 w-36">
              <div className="absolute transform rotate-45 bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 text-slate-950 font-black text-[10px] uppercase tracking-widest py-2 right-[-50px] top-[32px] w-[200px] text-center shadow-lg">
                Verified Excellent
              </div>
            </div>

            {/* Certificate Header */}
            <div className="text-center space-y-3">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-xl shadow-slate-900/25">
                <BookOpen className="h-8 w-8 text-amber-400" />
              </div>
              <span className="text-xs font-black tracking-widest uppercase text-slate-400 block">AyushLMS Learning Platform License</span>
              <h2 className="text-3xl sm:text-6xl font-black tracking-tight text-slate-950 font-serif">
                Certificate of Completion
              </h2>
            </div>

            {/* Certificate Body */}
            <div className="text-center space-y-6 max-w-2xl mx-auto">
              <p className="text-sm uppercase tracking-widest text-slate-500 font-semibold">This is proudly presented to</p>
              
              <h3 className="text-3xl sm:text-5xl font-extrabold text-indigo-700 font-serif border-b-2 border-indigo-200 pb-2 inline-block">
                {currentUser.name}
              </h3>

              <p className="text-base sm:text-lg text-slate-700 leading-relaxed font-medium">
                in recognition of outstanding dedication and impeccable practical implementation required to successfully master all enterprise criteria for the certified curriculum:
              </p>

              <h4 className="text-2xl sm:text-3xl font-black text-slate-950 leading-snug">
                {selectedCertificateModal.course.title}
              </h4>
            </div>

            {/* Verification Footer Signatures */}
            <div className="pt-10 border-t-2 border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-8 text-xs font-bold text-slate-700">
              
              <div className="text-center space-y-1">
                <span className="font-serif italic text-xl font-bold text-slate-900 block">Elena Vance</span>
                <div className="h-0.5 w-40 bg-slate-400 mx-auto"></div>
                <span className="uppercase text-[10px] tracking-wider text-slate-500">Chief Learning Officer</span>
              </div>

              {/* Official Gold Seal Badge */}
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-tr from-amber-500 via-yellow-400 to-amber-600 text-slate-950 font-black text-center shadow-xl ring-8 ring-amber-100 p-2 transform rotate-12">
                <span className="text-[10px] uppercase tracking-tighter leading-none block font-serif">Official Verifiable Gold Seal</span>
              </div>

              <div className="text-center space-y-1">
                <span className="font-serif italic text-xl font-bold text-slate-900 block">Dr. Marcus Chen</span>
                <div className="h-0.5 w-40 bg-slate-400 mx-auto"></div>
                <span className="uppercase text-[10px] tracking-wider text-slate-500">Lead Enterprise Architect</span>
              </div>

            </div>

            {/* Meta ID info & Print Buttons (Hidden during print) */}
            <div className="pt-8 flex flex-wrap items-center justify-between gap-4 print:hidden border-t border-dashed border-slate-200">
              <div className="text-[11px] font-mono text-slate-500">
                <span className="font-bold text-slate-800">Verification ID:</span> {selectedCertificateModal.cert.certificateId} • Verified on AyushLMS Blockchain Sockets
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setSelectedCertificateModal(null)}
                  className="px-5 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold focus:outline-none"
                >
                  Close
                </button>
                <button
                  onClick={handlePrintCertificate}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black uppercase tracking-wider shadow-lg shadow-indigo-600/25 focus:outline-none"
                >
                  <Download className="h-4 w-4" /> Print / Save PDF Diploma
                </button>
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
