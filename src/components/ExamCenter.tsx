"use client";

import React from "react";
import {
  BookOpen, Clock, Target, Shield, CheckCircle2, Trophy, ChevronRight, AlertTriangle, Star, BarChart3, Award
} from "lucide-react";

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
  isPublished: boolean | null;
}

interface ExamAttempt {
  id: number;
  examId: number;
  userId: number;
  percentage: number;
  passed: boolean | null;
  grade: string;
  completedAt: string | Date | null;
}

interface Course {
  id: number;
  title: string;
  thumbnail: string;
  category: string;
}

interface ExamCenterProps {
  exams: ExamItem[];
  courses: Course[];
  attempts: ExamAttempt[];
  currentUserId: number;
  onStartExam: (exam: ExamItem) => void;
  onViewResults: (examId: number) => void;
}

export default function ExamCenter({ exams, courses, attempts, currentUserId, onStartExam, onViewResults }: ExamCenterProps) {
  const courseMap: Record<number, Course> = {};
  courses.forEach((c) => { courseMap[c.id] = c; });

  const userAttemptsByExam: Record<number, ExamAttempt[]> = {};
  attempts.filter((a) => a.userId === currentUserId).forEach((a) => {
    if (!userAttemptsByExam[a.examId]) userAttemptsByExam[a.examId] = [];
    userAttemptsByExam[a.examId].push(a);
  });

  const publishedExams = exams.filter((e) => e.isPublished !== false);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-10 animate-fadeIn">

      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-purple-950 to-indigo-950 p-8 sm:p-12 text-white shadow-2xl">
        <div className="absolute -right-10 -top-10 h-64 w-64 rounded-full bg-purple-500/10 blur-3xl" />
        <div className="absolute -left-10 -bottom-10 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl" />
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/30 text-purple-300 text-[10px] font-black uppercase tracking-widest mb-4">
            <Shield className="h-3.5 w-3.5" /> Official MCQ Examination Center
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Certification Exams
          </h1>
          <p className="mt-4 text-slate-300 text-sm sm:text-base leading-relaxed">
            Take timed MCQ examinations to validate your expertise. Each exam features auto-grading, detailed explanations, performance analytics, and official grade certificates.
          </p>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white dark:bg-slate-900 p-5 border border-slate-200 dark:border-slate-800 shadow-sm text-center">
          <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">Available Exams</span>
          <span className="text-2xl font-black text-slate-900 dark:text-white">{publishedExams.length}</span>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-900 p-5 border border-slate-200 dark:border-slate-800 shadow-sm text-center">
          <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">Your Attempts</span>
          <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400">{attempts.filter((a) => a.userId === currentUserId).length}</span>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-900 p-5 border border-slate-200 dark:border-slate-800 shadow-sm text-center">
          <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">Exams Passed</span>
          <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
            {new Set(attempts.filter((a) => a.userId === currentUserId && a.passed).map((a) => a.examId)).size}
          </span>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-900 p-5 border border-slate-200 dark:border-slate-800 shadow-sm text-center">
          <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">Best Grade</span>
          <span className="text-2xl font-black text-purple-600 dark:text-purple-400">
            {attempts.filter((a) => a.userId === currentUserId).length > 0
              ? attempts.filter((a) => a.userId === currentUserId).sort((a, b) => b.percentage - a.percentage)[0]?.grade || "—"
              : "—"}
          </span>
        </div>
      </div>

      {/* Exam Cards */}
      <div className="space-y-6">
        <h2 className="text-2xl font-black text-slate-900 dark:text-white">Available Examinations</h2>

        {publishedExams.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 p-16 text-center">
            <BookOpen className="mx-auto h-12 w-12 text-slate-400 opacity-60" />
            <h3 className="mt-4 text-lg font-bold text-slate-800 dark:text-slate-200">No exams available yet</h3>
            <p className="mt-2 text-xs text-slate-500">Instructors will publish MCQ exams for your enrolled courses soon.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {publishedExams.map((exam) => {
              const course = courseMap[exam.courseId];
              const myAttempts = userAttemptsByExam[exam.id] || [];
              const bestAttempt = myAttempts.length > 0 ? [...myAttempts].sort((a, b) => b.percentage - a.percentage)[0] : null;
              const hasPassed = myAttempts.some((a) => a.passed);
              const attemptsLeft = (exam.maxAttempts || 3) - myAttempts.length;

              return (
                <div key={exam.id} className="group rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden hover:shadow-2xl hover:border-indigo-500/40 transition-all duration-300">
                  
                  {/* Course thumbnail strip */}
                  <div className="relative h-3 w-full overflow-hidden">
                    <div className={`h-full w-full ${hasPassed ? "bg-gradient-to-r from-emerald-500 to-teal-400" : "bg-gradient-to-r from-indigo-600 to-purple-600"}`} />
                  </div>

                  <div className="p-6 sm:p-8 space-y-5">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-2 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300 border border-purple-200 dark:border-purple-800 text-[10px] font-black uppercase tracking-wider">
                            MCQ Exam
                          </span>
                          {course && (
                            <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-bold">
                              {course.category}
                            </span>
                          )}
                          {hasPassed && (
                            <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[10px] font-black uppercase flex items-center gap-1">
                              <CheckCircle2 className="h-3 w-3" /> Passed
                            </span>
                          )}
                        </div>
                        <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors leading-snug">
                          {exam.title}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">{exam.description}</p>
                        {course && <p className="text-[11px] font-bold text-slate-400">Course: {course.title}</p>}
                      </div>

                      {hasPassed && (
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 dark:bg-emerald-950/40 shrink-0">
                          <Trophy className="h-7 w-7 text-emerald-500" />
                        </div>
                      )}
                    </div>

                    {/* Stats Row */}
                    <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-xl">
                        <BookOpen className="h-3.5 w-3.5 text-indigo-500" /> {exam.questions.length} Questions
                      </span>
                      <span className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-xl">
                        <Clock className="h-3.5 w-3.5 text-amber-500" /> {exam.timeLimitMins} Minutes
                      </span>
                      <span className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-xl">
                        <Target className="h-3.5 w-3.5 text-emerald-500" /> Pass: {exam.passingPercent}%
                      </span>
                      <span className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-xl">
                        <BarChart3 className="h-3.5 w-3.5 text-purple-500" /> {exam.totalMarks} Marks
                      </span>
                    </div>

                    {/* Best Score / Attempt Info */}
                    {bestAttempt && (
                      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`flex h-10 w-10 items-center justify-center rounded-xl font-black text-sm ${bestAttempt.passed ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300" : "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"}`}>
                            {bestAttempt.grade}
                          </div>
                          <div>
                            <span className="text-xs font-black text-slate-900 dark:text-white block">Best: {bestAttempt.percentage.toFixed(0)}%</span>
                            <span className="text-[10px] text-slate-400 font-medium">{myAttempts.length} attempt{myAttempts.length > 1 ? "s" : ""} • {attemptsLeft > 0 ? `${attemptsLeft} remaining` : "no attempts left"}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => onViewResults(exam.id)}
                          className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                        >
                          View Results →
                        </button>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center gap-3 pt-2">
                      {attemptsLeft > 0 ? (
                        <button
                          onClick={() => onStartExam(exam)}
                          className="flex-1 flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-black text-xs uppercase tracking-wider shadow-xl shadow-indigo-600/20 transition-all focus:outline-none group-hover:shadow-2xl group-hover:shadow-indigo-600/30"
                        >
                          <Shield className="h-4 w-4" /> {myAttempts.length > 0 ? "Retake Exam" : "Start Exam"}
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      ) : (
                        <div className="flex-1 py-3.5 px-6 rounded-2xl bg-slate-200 dark:bg-slate-800 text-slate-500 font-bold text-xs text-center uppercase tracking-wider">
                          Maximum Attempts Reached
                        </div>
                      )}
                      {myAttempts.length > 0 && (
                        <button
                          onClick={() => onViewResults(exam.id)}
                          className="py-3.5 px-5 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs transition-colors focus:outline-none"
                        >
                          Results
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
    </div>
  );
}
