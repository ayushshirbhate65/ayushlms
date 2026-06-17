"use client";

import React, { useState, useEffect } from "react";
import {
  Trophy, CheckCircle2, XCircle, Clock, BarChart3, Target, Sparkles, ArrowLeft, Eye, EyeOff,
  Award, TrendingUp, BookOpen, AlertTriangle, ChevronDown, ChevronUp, RefreshCw, Timer, Shield, Zap, Star, Flame
} from "lucide-react";
import confetti from "canvas-confetti";

interface ExamQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  points: number;
  difficulty: "easy" | "medium" | "hard";
  topic: string;
}

interface AnswerRecord {
  questionId: string;
  selectedIndex: number | null;
  isCorrect: boolean;
  timeTakenSecs: number;
}

interface ExamAttempt {
  id: number;
  examId: number;
  userId: number;
  answers: AnswerRecord[];
  score: number;
  totalMarks: number;
  percentage: number;
  passed: boolean | null;
  timeTakenSecs: number;
  startedAt: string | Date;
  completedAt: string | Date | null;
  grade: string;
}

interface Exam {
  id: number;
  courseId: number;
  title: string;
  description: string;
  timeLimitMins: number;
  passingPercent: number;
  totalMarks: number;
  questions: ExamQuestion[];
  maxAttempts: number | null;
}

interface Course {
  id: number;
  title: string;
  category: string;
}

interface ExamResultsDashboardProps {
  exam: Exam;
  attempt: ExamAttempt;
  allAttempts: ExamAttempt[];    // all user's attempts for this exam
  course: Course;
  onRetakeExam: () => void;
  onBack: () => void;
}

export default function ExamResultsDashboard({ exam, attempt, allAttempts, course, onRetakeExam, onBack }: ExamResultsDashboardProps) {
  const [activeTab, setActiveTab] = useState<string>("overview"); // 'overview' | 'review' | 'analytics'
  const [showExplanations, setShowExplanations] = useState(true);
  const [expandedQ, setExpandedQ] = useState<Set<string>>(new Set());

  // Fire confetti on mount if passed
  useEffect(() => {
    if (attempt.passed) {
      setTimeout(() => {
        confetti({ particleCount: 200, spread: 120, origin: { y: 0.4 } });
      }, 400);
    }
  }, [attempt.passed]);

  // Build question map
  const qMap: Record<string, ExamQuestion> = {};
  exam.questions.forEach((q) => { qMap[q.id] = q; });

  // Compute analytics
  const totalQ = exam.questions.length;
  const correctCount = attempt.answers.filter((a) => a.isCorrect).length;
  const wrongCount = attempt.answers.filter((a) => !a.isCorrect && a.selectedIndex !== null).length;
  const skippedCount = attempt.answers.filter((a) => a.selectedIndex === null).length;
  const accuracy = totalQ > 0 ? Math.round((correctCount / totalQ) * 100) : 0;

  // Per-difficulty breakdown
  const difficultyStats = { easy: { total: 0, correct: 0 }, medium: { total: 0, correct: 0 }, hard: { total: 0, correct: 0 } };
  attempt.answers.forEach((a) => {
    const q = qMap[a.questionId];
    if (!q) return;
    const d = q.difficulty as keyof typeof difficultyStats;
    if (difficultyStats[d]) {
      difficultyStats[d].total += 1;
      if (a.isCorrect) difficultyStats[d].correct += 1;
    }
  });

  // Per-topic breakdown
  const topicStats: Record<string, { total: number; correct: number }> = {};
  attempt.answers.forEach((a) => {
    const q = qMap[a.questionId];
    if (!q) return;
    if (!topicStats[q.topic]) topicStats[q.topic] = { total: 0, correct: 0 };
    topicStats[q.topic].total += 1;
    if (a.isCorrect) topicStats[q.topic].correct += 1;
  });

  // Time analysis
  const avgTimeSec = attempt.answers.length > 0
    ? Math.round(attempt.answers.reduce((acc, a) => acc + a.timeTakenSecs, 0) / attempt.answers.length)
    : 0;
  const fastestQ = attempt.answers.length > 0 ? [...attempt.answers].sort((a, b) => a.timeTakenSecs - b.timeTakenSecs)[0] : null;
  const slowestQ = attempt.answers.length > 0 ? [...attempt.answers].sort((a, b) => b.timeTakenSecs - a.timeTakenSecs)[0] : null;

  // Attempt history comparison
  const sortedAttempts = [...allAttempts].sort((a, b) => new Date(a.completedAt || 0).getTime() - new Date(b.completedAt || 0).getTime());
  const bestAttempt = [...allAttempts].sort((a, b) => b.percentage - a.percentage)[0];

  // Percentile simulation (mock)
  const mockPercentile = Math.min(99, Math.round(attempt.percentage * 0.95 + Math.random() * 5));

  const formatTimeDuration = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    if (m === 0) return `${s}s`;
    return `${m}m ${s}s`;
  };

  const gradeColor = (g: string) => {
    if (g === "A+" || g === "A") return "text-emerald-500";
    if (g === "B+" || g === "B") return "text-blue-500";
    if (g === "C") return "text-amber-500";
    return "text-rose-500";
  };

  const toggleExpandQ = (qId: string) => {
    setExpandedQ((prev) => {
      const n = new Set(prev);
      if (n.has(qId)) n.delete(qId);
      else n.add(qId);
      return n;
    });
  };

  const attemptsRemaining = (exam.maxAttempts || 3) - allAttempts.length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 animate-fadeIn">

      {/* Back */}
      <button onClick={onBack} className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors focus:outline-none">
        <ArrowLeft className="h-4 w-4" /> Back to Exams
      </button>

      {/* =================== HERO RESULT BANNER =================== */}
      <div className={`relative overflow-hidden rounded-3xl p-8 sm:p-12 text-white shadow-2xl ${
        attempt.passed
          ? "bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900"
          : "bg-gradient-to-r from-rose-900 via-slate-900 to-slate-900"
      }`}>
        <div className="absolute -right-10 -top-10 h-64 w-64 rounded-full bg-white/5 blur-3xl" />

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">

          {/* Left: Big Grade + Status */}
          <div className="flex items-center gap-8">
            {/* Circular Score Ring */}
            <div className="relative">
              <svg className="h-36 w-36 -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
                <circle
                  cx="50" cy="50" r="42" fill="none"
                  stroke={attempt.passed ? "#34d399" : "#f87171"}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${attempt.percentage * 2.64} 264`}
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-black text-white">{attempt.percentage.toFixed(0)}%</span>
                <span className={`text-lg font-black ${gradeColor(attempt.grade)}`}>{attempt.grade}</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-xs font-black uppercase tracking-widest ${
                attempt.passed
                  ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                  : "bg-rose-500/20 text-rose-300 border-rose-500/30"
              }`}>
                {attempt.passed ? <Trophy className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                {attempt.passed ? "EXAMINATION PASSED" : "EXAMINATION NOT PASSED"}
              </div>
              <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">{exam.title}</h1>
              <p className="text-xs text-slate-300 font-medium">Course: {course.title}</p>
            </div>
          </div>

          {/* Right: Quick Stats */}
          <div className="grid grid-cols-2 gap-3 bg-white/5 backdrop-blur-md p-5 rounded-3xl border border-white/10">
            <div className="text-center p-3 rounded-2xl bg-white/5">
              <span className="text-xl font-black block">{attempt.score}/{attempt.totalMarks}</span>
              <span className="text-[10px] font-bold uppercase text-slate-400">Score</span>
            </div>
            <div className="text-center p-3 rounded-2xl bg-white/5">
              <span className="text-xl font-black block">{formatTimeDuration(attempt.timeTakenSecs)}</span>
              <span className="text-[10px] font-bold uppercase text-slate-400">Time Used</span>
            </div>
            <div className="text-center p-3 rounded-2xl bg-white/5">
              <span className="text-xl font-black text-emerald-400 block">{correctCount}/{totalQ}</span>
              <span className="text-[10px] font-bold uppercase text-slate-400">Correct</span>
            </div>
            <div className="text-center p-3 rounded-2xl bg-white/5">
              <span className="text-xl font-black block">{mockPercentile}th</span>
              <span className="text-[10px] font-bold uppercase text-slate-400">Percentile</span>
            </div>
          </div>
        </div>
      </div>

      {/* =================== TABS =================== */}
      <div className="border-b border-slate-200 dark:border-slate-800">
        <nav className="flex items-center gap-4 sm:gap-8 overflow-x-auto no-scrollbar">
          {[
            { key: "overview", label: "Score Overview", icon: <BarChart3 className="h-4 w-4" /> },
            { key: "review", label: "Question Review", icon: <BookOpen className="h-4 w-4" />, badge: totalQ },
            { key: "analytics", label: "Performance Analytics", icon: <TrendingUp className="h-4 w-4" /> },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`pb-3 border-b-2 text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap focus:outline-none flex items-center gap-2 ${
                activeTab === tab.key
                  ? "border-indigo-600 text-indigo-600 dark:text-indigo-400"
                  : "border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              {tab.icon} {tab.label}
              {tab.badge && <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-bold">{tab.badge}</span>}
            </button>
          ))}
        </nav>
      </div>

      {/* =================== TAB 1: SCORE OVERVIEW =================== */}
      {activeTab === "overview" && (
        <div className="space-y-8">
          {/* Score Breakdown Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
            {[
              { label: "Total Score", val: `${attempt.score}/${attempt.totalMarks}`, icon: <Target className="h-5 w-5 text-indigo-500" />, bg: "bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800" },
              { label: "Percentage", val: `${attempt.percentage.toFixed(1)}%`, icon: <BarChart3 className="h-5 w-5 text-purple-500" />, bg: "bg-purple-50 dark:bg-purple-950/40 border-purple-200 dark:border-purple-800" },
              { label: "Correct", val: `${correctCount}`, icon: <CheckCircle2 className="h-5 w-5 text-emerald-500" />, bg: "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800" },
              { label: "Wrong", val: `${wrongCount}`, icon: <XCircle className="h-5 w-5 text-rose-500" />, bg: "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800" },
              { label: "Skipped", val: `${skippedCount}`, icon: <AlertTriangle className="h-5 w-5 text-amber-500" />, bg: "bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800" },
              { label: "Accuracy", val: `${accuracy}%`, icon: <Zap className="h-5 w-5 text-blue-500" />, bg: "bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800" },
            ].map((item) => (
              <div key={item.label} className={`p-5 rounded-2xl border ${item.bg} text-center space-y-2`}>
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-white dark:bg-slate-900 shadow-sm">{item.icon}</div>
                <span className="text-xl font-black text-slate-900 dark:text-white block">{item.val}</span>
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 block">{item.label}</span>
              </div>
            ))}
          </div>

          {/* Correct/Wrong/Skipped Visual Bar */}
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xl space-y-4">
            <h3 className="text-lg font-black text-slate-900 dark:text-white">Answer Distribution</h3>
            <div className="h-10 w-full rounded-full overflow-hidden flex bg-slate-100 dark:bg-slate-800">
              {correctCount > 0 && (
                <div className="bg-emerald-500 h-full flex items-center justify-center text-white text-[11px] font-black transition-all duration-700" style={{ width: `${(correctCount / totalQ) * 100}%` }}>
                  {correctCount > 1 && `${correctCount} Correct`}
                </div>
              )}
              {wrongCount > 0 && (
                <div className="bg-rose-500 h-full flex items-center justify-center text-white text-[11px] font-black transition-all duration-700" style={{ width: `${(wrongCount / totalQ) * 100}%` }}>
                  {wrongCount > 1 && `${wrongCount} Wrong`}
                </div>
              )}
              {skippedCount > 0 && (
                <div className="bg-amber-400 h-full flex items-center justify-center text-slate-900 text-[11px] font-black transition-all duration-700" style={{ width: `${(skippedCount / totalQ) * 100}%` }}>
                  {skippedCount > 0 && `${skippedCount} Skipped`}
                </div>
              )}
            </div>
            <div className="flex flex-wrap gap-6 text-xs font-bold text-slate-700 dark:text-slate-300">
              <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-emerald-500" /> Correct ({correctCount})</span>
              <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-rose-500" /> Wrong ({wrongCount})</span>
              <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-amber-400" /> Skipped ({skippedCount})</span>
            </div>
          </div>

          {/* Difficulty Breakdown */}
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xl space-y-4">
            <h3 className="text-lg font-black text-slate-900 dark:text-white">Performance by Difficulty</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {(["easy", "medium", "hard"] as const).map((d) => {
                const stat = difficultyStats[d];
                const pct = stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0;
                const colors = d === "easy" ? "from-emerald-500 to-teal-400" : d === "medium" ? "from-amber-500 to-orange-400" : "from-rose-500 to-pink-400";
                return (
                  <div key={d} className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black uppercase text-slate-500 capitalize">{d}</span>
                      <span className="text-sm font-black text-slate-900 dark:text-white">{stat.correct}/{stat.total}</span>
                    </div>
                    <div className="h-3 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                      <div className={`h-full rounded-full bg-gradient-to-r ${colors} transition-all duration-700`} style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-xs font-bold text-slate-400">{pct}% correct</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* CTA: Retake or Continue */}
          <div className="flex flex-wrap items-center gap-4 pt-4">
            {attemptsRemaining > 0 && (
              <button onClick={onRetakeExam} className="flex items-center gap-2 px-8 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm uppercase tracking-wider shadow-xl shadow-indigo-600/25 transition-all focus:outline-none">
                <RefreshCw className="h-4 w-4" /> Retake Exam ({attemptsRemaining} attempts left)
              </button>
            )}
            <button onClick={onBack} className="flex items-center gap-2 px-6 py-4 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs transition-colors focus:outline-none">
              Back to Exam Center
            </button>
          </div>
        </div>
      )}

      {/* =================== TAB 2: QUESTION-BY-QUESTION REVIEW =================== */}
      {activeTab === "review" && (
        <div className="space-y-6">

          <div className="flex items-center justify-between">
            <h3 className="text-xl font-black text-slate-900 dark:text-white">Detailed Question Review</h3>
            <button
              onClick={() => setShowExplanations(!showExplanations)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors focus:outline-none"
            >
              {showExplanations ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {showExplanations ? "Hide Explanations" : "Show Explanations"}
            </button>
          </div>

          <div className="space-y-4">
            {attempt.answers.map((ans, idx) => {
              const q = qMap[ans.questionId];
              if (!q) return null;
              const isExpanded = expandedQ.has(q.id);
              const wasSkipped = ans.selectedIndex === null;

              return (
                <div key={q.id} className={`rounded-3xl border overflow-hidden transition-all ${
                  ans.isCorrect
                    ? "bg-emerald-50/50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-800/60"
                    : wasSkipped
                      ? "bg-amber-50/50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-800/60"
                      : "bg-rose-50/50 border-rose-200 dark:bg-rose-950/20 dark:border-rose-800/60"
                }`}>

                  {/* Question Header (always visible) */}
                  <button
                    onClick={() => toggleExpandQ(q.id)}
                    className="w-full text-left p-5 sm:p-6 flex items-start gap-4 focus:outline-none"
                  >
                    {/* Status Circle */}
                    <div className={`flex h-10 w-10 items-center justify-center rounded-2xl shrink-0 text-white font-black text-sm ${
                      ans.isCorrect ? "bg-emerald-500" : wasSkipped ? "bg-amber-500" : "bg-rose-500"
                    }`}>
                      {ans.isCorrect ? <CheckCircle2 className="h-5 w-5" /> : wasSkipped ? <AlertTriangle className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Q{idx + 1}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                          q.difficulty === "easy" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300" :
                          q.difficulty === "medium" ? "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300" :
                          "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                        }`}>{q.difficulty}</span>
                        <span className="text-[10px] font-bold text-slate-400">{q.topic}</span>
                        <span className="text-[10px] font-bold text-purple-500">{q.points}pts</span>
                        <span className="text-[10px] font-bold text-slate-400 ml-auto flex items-center gap-1"><Clock className="h-3 w-3" />{formatTimeDuration(ans.timeTakenSecs)}</span>
                      </div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white leading-snug">{q.question}</p>
                    </div>

                    <div className="shrink-0">
                      {isExpanded ? <ChevronUp className="h-5 w-5 text-slate-400" /> : <ChevronDown className="h-5 w-5 text-slate-400" />}
                    </div>
                  </button>

                  {/* Expanded Content */}
                  {isExpanded && (
                    <div className="px-5 sm:px-6 pb-6 space-y-4 border-t border-slate-200/50 dark:border-slate-800/50 pt-4">
                      {/* Options Review */}
                      <div className="grid grid-cols-1 gap-2">
                        {q.options.map((opt, oIdx) => {
                          const isCorrectOpt = oIdx === q.correctIndex;
                          const isUserChoice = oIdx === ans.selectedIndex;
                          const optLabel = String.fromCharCode(65 + oIdx);

                          return (
                            <div
                              key={oIdx}
                              className={`p-4 rounded-2xl flex items-center gap-3 border-2 ${
                                isCorrectOpt
                                  ? "bg-emerald-50 border-emerald-400 dark:bg-emerald-950/40 dark:border-emerald-600"
                                  : isUserChoice && !isCorrectOpt
                                    ? "bg-rose-50 border-rose-400 dark:bg-rose-950/40 dark:border-rose-600"
                                    : "bg-white border-slate-200 dark:bg-slate-800/50 dark:border-slate-700"
                              }`}
                            >
                              <div className={`flex h-8 w-8 items-center justify-center rounded-xl text-xs font-black shrink-0 ${
                                isCorrectOpt ? "bg-emerald-500 text-white" : isUserChoice ? "bg-rose-500 text-white" : "bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400"
                              }`}>
                                {isCorrectOpt ? <CheckCircle2 className="h-4 w-4" /> : isUserChoice ? <XCircle className="h-4 w-4" /> : optLabel}
                              </div>
                              <span className={`text-sm font-semibold flex-1 ${
                                isCorrectOpt ? "text-emerald-800 dark:text-emerald-200 font-bold" : isUserChoice ? "text-rose-800 dark:text-rose-200 line-through" : "text-slate-600 dark:text-slate-300"
                              }`}>
                                {opt}
                              </span>
                              {isCorrectOpt && <span className="text-[10px] font-black uppercase text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950 px-2 py-0.5 rounded">Correct Answer</span>}
                              {isUserChoice && !isCorrectOpt && <span className="text-[10px] font-black uppercase text-rose-600 dark:text-rose-400 bg-rose-100 dark:bg-rose-950 px-2 py-0.5 rounded">Your Answer</span>}
                            </div>
                          );
                        })}
                      </div>

                      {wasSkipped && (
                        <div className="p-3 rounded-xl bg-amber-100 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-xs font-bold text-amber-800 dark:text-amber-300 flex items-center gap-2">
                          <AlertTriangle className="h-4 w-4" /> You skipped this question (0 marks awarded).
                        </div>
                      )}

                      {/* Explanation */}
                      {showExplanations && (
                        <div className="p-5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/60 space-y-1">
                          <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1"><Sparkles className="h-3.5 w-3.5" /> Explanation</span>
                          <p className="text-xs sm:text-sm text-indigo-900 dark:text-indigo-200 leading-relaxed font-medium">{q.explanation}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =================== TAB 3: PERFORMANCE ANALYTICS =================== */}
      {activeTab === "analytics" && (
        <div className="space-y-8">

          {/* Time Analysis */}
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xl space-y-6">
            <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2"><Timer className="h-5 w-5 text-indigo-500" /> Time Analysis</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center space-y-1">
                <span className="text-xl font-black text-slate-900 dark:text-white block">{formatTimeDuration(attempt.timeTakenSecs)}</span>
                <span className="text-[10px] font-black uppercase text-slate-400">Total Time</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center space-y-1">
                <span className="text-xl font-black text-slate-900 dark:text-white block">{formatTimeDuration(exam.timeLimitMins * 60)}</span>
                <span className="text-[10px] font-black uppercase text-slate-400">Time Allowed</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center space-y-1">
                <span className="text-xl font-black text-slate-900 dark:text-white block">{formatTimeDuration(avgTimeSec)}</span>
                <span className="text-[10px] font-black uppercase text-slate-400">Avg per Question</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center space-y-1">
                <span className="text-xl font-black text-emerald-600 dark:text-emerald-400 block">{formatTimeDuration(Math.max(0, exam.timeLimitMins * 60 - attempt.timeTakenSecs))}</span>
                <span className="text-[10px] font-black uppercase text-slate-400">Time Remaining</span>
              </div>
            </div>

            {/* Per-question time bar chart */}
            <div>
              <h4 className="text-xs font-black uppercase text-slate-400 mb-3">Time Spent per Question</h4>
              <div className="flex items-end gap-1 h-32">
                {attempt.answers.map((a, i) => {
                  const maxT = Math.max(...attempt.answers.map((x) => x.timeTakenSecs), 1);
                  const hPct = Math.max(8, (a.timeTakenSecs / maxT) * 100);
                  return (
                    <div key={i} className="flex-1 flex flex-col items-center justify-end h-full gap-1 group" title={`Q${i + 1}: ${formatTimeDuration(a.timeTakenSecs)}`}>
                      <span className="text-[9px] font-bold text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">{a.timeTakenSecs}s</span>
                      <div
                        className={`w-full rounded-t-lg transition-all duration-300 ${a.isCorrect ? "bg-emerald-400 dark:bg-emerald-500" : "bg-rose-400 dark:bg-rose-500"}`}
                        style={{ height: `${hPct}%` }}
                      />
                      <span className="text-[9px] font-bold text-slate-400">{i + 1}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Topic Mastery Breakdown */}
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xl space-y-4">
            <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2"><BookOpen className="h-5 w-5 text-purple-500" /> Topic Mastery Breakdown</h3>
            <div className="space-y-4">
              {Object.entries(topicStats).map(([topic, stat]) => {
                const pct = stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0;
                return (
                  <div key={topic} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-800 dark:text-slate-200">{topic}</span>
                      <span className={pct >= 70 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}>
                        {stat.correct}/{stat.total} ({pct}%)
                      </span>
                    </div>
                    <div className="h-3 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${pct >= 70 ? "bg-gradient-to-r from-emerald-500 to-teal-400" : "bg-gradient-to-r from-rose-500 to-orange-400"}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Attempt History Chart */}
          {sortedAttempts.length > 1 && (
            <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xl space-y-4">
              <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2"><TrendingUp className="h-5 w-5 text-blue-500" /> Attempt Progress History</h3>
              <div className="flex items-end gap-4 h-40 pt-4">
                {sortedAttempts.map((att, i) => {
                  const hPct = Math.max(10, att.percentage);
                  return (
                    <div key={att.id} className="flex-1 flex flex-col items-center justify-end h-full gap-2 group">
                      <span className="text-xs font-black text-slate-700 dark:text-slate-200">{att.percentage.toFixed(0)}%</span>
                      <div
                        className={`w-full rounded-t-2xl transition-all duration-500 ${att.passed ? "bg-gradient-to-t from-emerald-600 to-emerald-400" : "bg-gradient-to-t from-rose-600 to-rose-400"}`}
                        style={{ height: `${hPct}%` }}
                      />
                      <span className="text-[10px] font-black text-slate-400">#{i + 1}</span>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center justify-between text-xs font-bold text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
                <span>Best Score: <span className="text-emerald-600 dark:text-emerald-400">{bestAttempt.percentage.toFixed(0)}% (Grade {bestAttempt.grade})</span></span>
                <span>Total Attempts: {sortedAttempts.length}/{exam.maxAttempts || 3}</span>
              </div>
            </div>
          )}

          {/* Speed & Accuracy Quadrant */}
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xl space-y-4">
            <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2"><Zap className="h-5 w-5 text-amber-500" /> Speed & Accuracy Insights</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {fastestQ && qMap[fastestQ.questionId] && (
                <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-black text-emerald-700 dark:text-emerald-300"><Flame className="h-4 w-4" /> Fastest Answer</div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white line-clamp-2">{qMap[fastestQ.questionId].question}</p>
                  <div className="flex items-center gap-3 text-xs font-bold text-slate-500">
                    <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{formatTimeDuration(fastestQ.timeTakenSecs)}</span>
                    <span className={fastestQ.isCorrect ? "text-emerald-600" : "text-rose-600"}>{fastestQ.isCorrect ? "✓ Correct" : "✗ Wrong"}</span>
                  </div>
                </div>
              )}
              {slowestQ && qMap[slowestQ.questionId] && (
                <div className="p-5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-black text-amber-700 dark:text-amber-300"><Timer className="h-4 w-4" /> Most Time Spent</div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white line-clamp-2">{qMap[slowestQ.questionId].question}</p>
                  <div className="flex items-center gap-3 text-xs font-bold text-slate-500">
                    <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{formatTimeDuration(slowestQ.timeTakenSecs)}</span>
                    <span className={slowestQ.isCorrect ? "text-emerald-600" : "text-rose-600"}>{slowestQ.isCorrect ? "✓ Correct" : "✗ Wrong"}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
