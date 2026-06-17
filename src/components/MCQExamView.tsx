"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Clock, ChevronLeft, ChevronRight, AlertTriangle, CheckCircle2, Circle, Flag,
  BookOpen, ArrowLeft, Shield, Sparkles, Send, Eye, SkipForward, Timer, BarChart3
} from "lucide-react";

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

interface Exam {
  id: number;
  courseId: number;
  title: string;
  description: string;
  timeLimitMins: number;
  passingPercent: number;
  totalMarks: number;
  questions: ExamQuestion[];
  shuffleQuestions: boolean | null;
  maxAttempts: number | null;
}

interface Course {
  id: number;
  title: string;
  thumbnail: string;
  category: string;
}

interface ExamAttempt {
  id: number;
  examId: number;
  userId: number;
  percentage: number;
  passed: boolean | null;
  grade: string;
}

export interface ExamSubmitPayload {
  examId: number;
  answers: { questionId: string; selectedIndex: number | null; isCorrect: boolean; timeTakenSecs: number }[];
  score: number;
  totalMarks: number;
  percentage: number;
  passed: boolean;
  timeTakenSecs: number;
  startedAt: Date;
  grade: string;
}

interface MCQExamViewProps {
  exam: Exam;
  course: Course;
  previousAttempts: ExamAttempt[];
  onSubmitExam: (payload: ExamSubmitPayload) => Promise<boolean>;
  onViewResults: (examId: number) => void;
  onBack: () => void;
}

function computeGrade(pct: number): string {
  if (pct >= 95) return "A+";
  if (pct >= 85) return "A";
  if (pct >= 75) return "B+";
  if (pct >= 65) return "B";
  if (pct >= 55) return "C";
  if (pct >= 45) return "D";
  return "F";
}

export default function MCQExamView({ exam, course, previousAttempts, onSubmitExam, onViewResults, onBack }: MCQExamViewProps) {
  // Exam phases: 'instructions' | 'in_progress' | 'confirm_submit' | 'submitting'
  const [phase, setPhase] = useState<string>("instructions");
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);

  // Active question index (0-based)
  const [currentIdx, setCurrentIdx] = useState(0);

  // Selected answers: questionId -> selectedOptionIndex (null = not answered)
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number | null>>({});

  // Flagged questions
  const [flaggedQuestions, setFlaggedQuestions] = useState<Set<string>>(new Set());

  // Timer
  const [totalSecondsLeft, setTotalSecondsLeft] = useState(exam.timeLimitMins * 60);
  const [startedAt] = useState(new Date());
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Per-question timing
  const questionStartRef = useRef<number>(Date.now());
  const questionTimesRef = useRef<Record<string, number>>({});

  // Setup questions (shuffle if needed)
  useEffect(() => {
    let qs = [...exam.questions];
    if (exam.shuffleQuestions) {
      for (let i = qs.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [qs[i], qs[j]] = [qs[j], qs[i]];
      }
    }
    setQuestions(qs);
    // initialize answer map
    const initAns: Record<string, number | null> = {};
    qs.forEach((q) => { initAns[q.id] = null; });
    setSelectedAnswers(initAns);
  }, [exam]);

  // Timer effect
  useEffect(() => {
    if (phase !== "in_progress") return;

    timerRef.current = setInterval(() => {
      setTotalSecondsLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => { if (timerRef.current) clearInterval(timerRef.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const recordQuestionTime = useCallback(() => {
    if (questions.length === 0) return;
    const qId = questions[currentIdx]?.id;
    if (!qId) return;
    const elapsed = Math.round((Date.now() - questionStartRef.current) / 1000);
    questionTimesRef.current[qId] = (questionTimesRef.current[qId] || 0) + elapsed;
    questionStartRef.current = Date.now();
  }, [questions, currentIdx]);

  // Navigate questions
  const goToQuestion = (idx: number) => {
    recordQuestionTime();
    setCurrentIdx(idx);
    questionStartRef.current = Date.now();
  };

  const selectOption = (qId: string, optIdx: number) => {
    setSelectedAnswers((prev) => ({ ...prev, [qId]: optIdx }));
  };

  const toggleFlag = (qId: string) => {
    setFlaggedQuestions((prev) => {
      const next = new Set(prev);
      if (next.has(qId)) next.delete(qId);
      else next.add(qId);
      return next;
    });
  };

  // Compute results
  const buildResults = useCallback((): ExamSubmitPayload => {
    let totalScore = 0;
    const answersPayload = questions.map((q) => {
      const sel = selectedAnswers[q.id];
      const correct = sel !== null && sel !== undefined && sel === q.correctIndex;
      if (correct) totalScore += q.points;
      return {
        questionId: q.id,
        selectedIndex: sel ?? null,
        isCorrect: correct,
        timeTakenSecs: questionTimesRef.current[q.id] || 0,
      };
    });
    const pct = exam.totalMarks > 0 ? Math.round((totalScore / exam.totalMarks) * 100) : 0;
    const passed = pct >= exam.passingPercent;
    const grade = computeGrade(pct);
    const totalTime = exam.timeLimitMins * 60 - totalSecondsLeft;

    return {
      examId: exam.id,
      answers: answersPayload,
      score: totalScore,
      totalMarks: exam.totalMarks,
      percentage: pct,
      passed,
      timeTakenSecs: totalTime,
      startedAt,
      grade,
    };
  }, [questions, selectedAnswers, exam, totalSecondsLeft, startedAt]);

  const handleAutoSubmit = useCallback(async () => {
    recordQuestionTime();
    if (timerRef.current) clearInterval(timerRef.current);
    setPhase("submitting");
    const results = buildResults();
    await onSubmitExam(results);
    onViewResults(exam.id);
  }, [recordQuestionTime, buildResults, onSubmitExam, onViewResults, exam.id]);

  const handleSubmit = async () => {
    recordQuestionTime();
    if (timerRef.current) clearInterval(timerRef.current);
    setPhase("submitting");
    const results = buildResults();
    await onSubmitExam(results);
    onViewResults(exam.id);
  };

  // Format time
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const answeredCount = Object.values(selectedAnswers).filter((v) => v !== null && v !== undefined).length;
  const unansweredCount = questions.length - answeredCount;
  const currentQ = questions[currentIdx];
  const isLowTime = totalSecondsLeft < 60;

  // Check attempts remaining
  const attemptsUsed = previousAttempts.length;
  const attemptsAllowed = exam.maxAttempts || 3;
  const canAttempt = attemptsUsed < attemptsAllowed;

  // ===================== INSTRUCTIONS SCREEN =====================
  if (phase === "instructions") {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 animate-fadeIn">
        <button onClick={onBack} className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors mb-8 focus:outline-none">
          <ArrowLeft className="h-4 w-4" /> Back to Exams
        </button>

        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
          {/* Hero */}
          <div className="relative p-8 sm:p-12 bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 text-white">
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-purple-500/10 blur-3xl" />
            <div className="relative z-10">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/30 text-purple-300 text-[10px] font-black uppercase tracking-widest mb-4">
                <Shield className="h-3.5 w-3.5" /> Official MCQ Certification Exam
              </span>
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">{exam.title}</h1>
              <p className="text-sm text-slate-300 mt-3 max-w-2xl leading-relaxed">{exam.description}</p>
              <p className="text-xs text-purple-300 mt-2 font-bold">Course: {course.title}</p>
            </div>
          </div>

          {/* Details Grid */}
          <div className="p-8 sm:p-12 space-y-8">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: "Total Questions", value: `${exam.questions.length}`, icon: <BookOpen className="h-5 w-5 text-indigo-500" /> },
                { label: "Time Limit", value: `${exam.timeLimitMins} Minutes`, icon: <Timer className="h-5 w-5 text-amber-500" /> },
                { label: "Passing Score", value: `${exam.passingPercent}%`, icon: <CheckCircle2 className="h-5 w-5 text-emerald-500" /> },
                { label: "Total Marks", value: `${exam.totalMarks}`, icon: <BarChart3 className="h-5 w-5 text-purple-500" /> },
              ].map((item) => (
                <div key={item.label} className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center space-y-2">
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm">{item.icon}</div>
                  <span className="text-xl font-black text-slate-900 dark:text-white block">{item.value}</span>
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">{item.label}</span>
                </div>
              ))}
            </div>

            {/* Rules */}
            <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 p-6 space-y-3">
              <h3 className="text-sm font-black text-amber-900 dark:text-amber-300 flex items-center gap-2"><AlertTriangle className="h-4 w-4" /> Exam Rules & Instructions</h3>
              <ul className="space-y-2 text-xs text-amber-800 dark:text-amber-300/90 font-semibold">
                <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" /> All questions are multiple-choice with exactly one correct answer.</li>
                <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" /> The timer starts immediately when you click "Start Exam".</li>
                <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" /> You can navigate between questions freely and flag questions for review.</li>
                <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" /> The exam auto-submits when time runs out.</li>
                <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" /> Unanswered questions receive zero marks.</li>
                <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" /> Maximum attempts allowed: <strong>{attemptsAllowed}</strong> (used: {attemptsUsed})</li>
                <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" /> A detailed result dashboard with explanations is shown after submission.</li>
              </ul>
            </div>

            {/* Previous Attempts */}
            {previousAttempts.length > 0 && (
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-6 space-y-3">
                <h4 className="text-sm font-black text-slate-900 dark:text-white">Previous Attempts ({previousAttempts.length})</h4>
                <div className="divide-y divide-slate-200 dark:divide-slate-700">
                  {previousAttempts.map((att, i) => (
                    <div key={att.id} className="py-3 flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-700 dark:text-slate-300">Attempt #{i + 1}</span>
                      <div className="flex items-center gap-4">
                        <span className={att.passed ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}>
                          {att.percentage.toFixed(0)}% • Grade {att.grade}
                        </span>
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${att.passed ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" : "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"}`}>
                          {att.passed ? "PASSED" : "FAILED"}
                        </span>
                        <button onClick={() => onViewResults(exam.id)} className="text-indigo-600 dark:text-indigo-400 hover:underline">View Results</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Start / Disabled Button */}
            <div className="flex flex-col sm:flex-row items-center gap-4 pt-4">
              {canAttempt ? (
                <button
                  onClick={() => { setPhase("in_progress"); questionStartRef.current = Date.now(); }}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-10 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-black text-sm uppercase tracking-wider shadow-2xl shadow-indigo-600/30 transition-all hover:scale-[1.02] focus:outline-none"
                >
                  <Sparkles className="h-5 w-5" /> Start Exam Now
                </button>
              ) : (
                <div className="w-full sm:w-auto px-10 py-4 rounded-2xl bg-slate-200 dark:bg-slate-800 text-slate-500 font-black text-sm text-center uppercase tracking-wider">
                  Maximum Attempts Reached
                </div>
              )}
              {previousAttempts.length > 0 && (
                <button onClick={() => onViewResults(exam.id)} className="flex items-center gap-2 px-6 py-4 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs transition-colors focus:outline-none">
                  <Eye className="h-4 w-4" /> View Latest Results Dashboard
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ===================== SUBMITTING SCREEN =====================
  if (phase === "submitting") {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-950">
        <div className="text-center space-y-6 animate-pulse">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
            <Send className="h-10 w-10 animate-bounce" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white">Submitting & Grading Your Exam…</h2>
          <p className="text-xs text-slate-500">Auto-grading {questions.length} questions and computing your results dashboard.</p>
        </div>
      </div>
    );
  }

  // ===================== CONFIRM SUBMIT MODAL =====================
  if (phase === "confirm_submit") {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fadeIn">
        <div className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 p-8 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-6 text-center">
          <AlertTriangle className="mx-auto h-14 w-14 text-amber-500" />
          <h3 className="text-2xl font-black text-slate-900 dark:text-white">Confirm Submission</h3>

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
              <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400 block">{answeredCount}</span>
              <span className="text-[10px] font-black uppercase text-emerald-800 dark:text-emerald-300">Answered</span>
            </div>
            <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800">
              <span className="text-2xl font-black text-rose-600 dark:text-rose-400 block">{unansweredCount}</span>
              <span className="text-[10px] font-black uppercase text-rose-800 dark:text-rose-300">Unanswered</span>
            </div>
          </div>

          {unansweredCount > 0 && (
            <p className="text-xs text-amber-700 dark:text-amber-400 font-bold bg-amber-50 dark:bg-amber-950/30 p-3 rounded-xl">
              ⚠️ You have {unansweredCount} unanswered question{unansweredCount > 1 ? "s" : ""}. Unanswered questions score 0 marks.
            </p>
          )}

          <div className="flex items-center gap-3 pt-2">
            <button onClick={() => setPhase("in_progress")} className="flex-1 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-black transition-colors focus:outline-none">
              Go Back & Review
            </button>
            <button onClick={handleSubmit} className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-black uppercase tracking-wider shadow-lg shadow-emerald-600/25 transition-all focus:outline-none">
              Submit Final Answers
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ===================== IN-PROGRESS EXAM SCREEN =====================
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col animate-fadeIn">

      {/* Sticky Exam Header Bar */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2">
              <Shield className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              <div>
                <span className="text-sm font-black text-slate-900 dark:text-white block truncate max-w-xs">{exam.title}</span>
                <span className="text-[10px] font-bold text-slate-400">Q {currentIdx + 1} of {questions.length}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Timer */}
            <div className={`flex items-center gap-2 px-4 py-2 rounded-2xl font-mono text-sm font-black border ${
              isLowTime
                ? "bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800 animate-pulse"
                : "bg-slate-100 text-slate-900 border-slate-200 dark:bg-slate-800 dark:text-white dark:border-slate-700"
            }`}>
              <Clock className={`h-4 w-4 ${isLowTime ? "text-rose-500" : "text-indigo-500"}`} />
              <span>{formatTime(totalSecondsLeft)}</span>
            </div>

            {/* Progress mini */}
            <div className="hidden sm:flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400">
              <span className="text-emerald-600 dark:text-emerald-400">{answeredCount}</span>/<span>{questions.length}</span> answered
            </div>

            <button
              onClick={() => { recordQuestionTime(); setPhase("confirm_submit"); }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase tracking-wider shadow-lg shadow-emerald-600/20 transition-all focus:outline-none"
            >
              <Send className="h-4 w-4" /> Submit Exam
            </button>
          </div>
        </div>
      </header>

      {/* Main content area */}
      <div className="flex flex-1 flex-col lg:flex-row mx-auto max-w-7xl w-full px-4 sm:px-6 py-6 gap-6">

        {/* Left: Question Navigator Grid */}
        <aside className="w-full lg:w-64 shrink-0">
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-5 sticky top-20 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-slate-400">Question Map</span>
              <span className="text-[10px] font-bold bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-500">{questions.length} Qs</span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {questions.map((q, i) => {
                const isAnswered = selectedAnswers[q.id] !== null && selectedAnswers[q.id] !== undefined;
                const isFlagged = flaggedQuestions.has(q.id);
                const isCurrent = i === currentIdx;

                return (
                  <button
                    key={q.id}
                    onClick={() => goToQuestion(i)}
                    className={`relative h-10 w-full rounded-xl text-xs font-black flex items-center justify-center transition-all focus:outline-none border ${
                      isCurrent
                        ? "bg-indigo-600 text-white border-indigo-500 ring-2 ring-indigo-400 shadow-lg shadow-indigo-600/30 scale-110"
                        : isAnswered
                          ? "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800"
                          : "bg-slate-50 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750"
                    }`}
                    title={`Q${i + 1}${isAnswered ? " (Answered)" : " (Unanswered)"}${isFlagged ? " [Flagged]" : ""}`}
                  >
                    {i + 1}
                    {isFlagged && <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-amber-500 border border-white dark:border-slate-900" />}
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="space-y-1.5 pt-3 border-t border-slate-100 dark:border-slate-800 text-[10px] font-bold text-slate-400">
              <div className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-indigo-600 shrink-0" /> Current</div>
              <div className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-emerald-100 dark:bg-emerald-950 border border-emerald-300 dark:border-emerald-800 shrink-0" /> Answered</div>
              <div className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0" /> Not Answered</div>
              <div className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-amber-500 shrink-0" /> Flagged</div>
            </div>
          </div>
        </aside>

        {/* Right: Active Question Card */}
        <main className="flex-1 flex flex-col justify-between min-h-[500px]">
          {currentQ && (
            <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col justify-between flex-1">

              {/* Question Header */}
              <div className="p-6 sm:p-8 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-black text-sm">
                    {currentIdx + 1}
                  </span>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Question {currentIdx + 1} of {questions.length}</span>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                        currentQ.difficulty === "easy" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300" :
                        currentQ.difficulty === "medium" ? "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300" :
                        "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                      }`}>{currentQ.difficulty}</span>
                      <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[10px] font-bold">{currentQ.topic}</span>
                      <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400">{currentQ.points} pts</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => toggleFlag(currentQ.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors focus:outline-none border ${
                    flaggedQuestions.has(currentQ.id)
                      ? "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800"
                      : "bg-slate-50 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700 hover:bg-amber-50"
                  }`}
                >
                  <Flag className="h-3.5 w-3.5" /> {flaggedQuestions.has(currentQ.id) ? "Flagged" : "Flag for Review"}
                </button>
              </div>

              {/* Question Body */}
              <div className="p-6 sm:p-8 flex-1 space-y-8">
                <p className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white leading-snug">
                  {currentQ.question}
                </p>

                {/* Options Grid */}
                <div className="grid grid-cols-1 gap-3">
                  {currentQ.options.map((opt, oIdx) => {
                    const isSelected = selectedAnswers[currentQ.id] === oIdx;
                    const optLabel = String.fromCharCode(65 + oIdx); // A, B, C, D

                    return (
                      <button
                        key={oIdx}
                        onClick={() => selectOption(currentQ.id, oIdx)}
                        className={`w-full p-5 rounded-2xl text-left transition-all border-2 flex items-center gap-4 focus:outline-none group ${
                          isSelected
                            ? "bg-indigo-50 border-indigo-500 dark:bg-indigo-950/40 dark:border-indigo-500 ring-1 ring-indigo-400 shadow-lg shadow-indigo-500/10"
                            : "bg-white border-slate-200 dark:bg-slate-800/50 dark:border-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50 dark:hover:border-indigo-700 dark:hover:bg-slate-800"
                        }`}
                      >
                        <div className={`flex h-10 w-10 items-center justify-center rounded-xl font-black text-sm shrink-0 transition-all ${
                          isSelected
                            ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                            : "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300 group-hover:bg-indigo-100 group-hover:text-indigo-600 dark:group-hover:bg-indigo-900 dark:group-hover:text-indigo-300"
                        }`}>
                          {isSelected ? <CheckCircle2 className="h-5 w-5" /> : optLabel}
                        </div>
                        <span className={`text-sm font-semibold flex-1 ${
                          isSelected ? "text-indigo-900 dark:text-indigo-200 font-bold" : "text-slate-700 dark:text-slate-200"
                        }`}>
                          {opt}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Navigation Buttons */}
              <div className="p-6 sm:p-8 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <button
                  onClick={() => goToQuestion(Math.max(0, currentIdx - 1))}
                  disabled={currentIdx === 0}
                  className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors disabled:opacity-40 focus:outline-none"
                >
                  <ChevronLeft className="h-4 w-4" /> Previous
                </button>

                <span className="text-xs font-bold text-slate-400 hidden sm:block">
                  {answeredCount} of {questions.length} answered
                </span>

                {currentIdx < questions.length - 1 ? (
                  <button
                    onClick={() => goToQuestion(currentIdx + 1)}
                    className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors shadow-md focus:outline-none"
                  >
                    Next <ChevronRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    onClick={() => { recordQuestionTime(); setPhase("confirm_submit"); }}
                    className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase tracking-wider shadow-lg shadow-emerald-600/20 transition-all focus:outline-none"
                  >
                    <Send className="h-4 w-4" /> Finish & Submit
                  </button>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
