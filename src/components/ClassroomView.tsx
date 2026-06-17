"use client";

import React, { useState, useEffect } from "react";
import {
  BookOpen, CheckCircle2, Circle, Play, FileText, HelpCircle, Award, ArrowLeft, ChevronRight, ChevronDown,
  Clock, Sparkles, MessageSquare, Save, Send, UploadCloud, Download, AlertCircle, RefreshCw, ThumbsUp, Trophy
} from "lucide-react";
import confetti from "canvas-confetti";

interface Lesson {
  id: number;
  moduleId: number;
  courseId: number;
  title: string;
  type: string; // 'video' | 'pdf' | 'text' | 'quiz' | 'assignment'
  content: string | null;
  videoUrl: string | null;
  pdfUrl: string | null;
  isPreview: boolean | null;
  durationMins: number | null;
  dripDays: number | null;
}

interface Module {
  id: number;
  courseId: number;
  title: string;
  description: string | null;
  orderIndex: number;
}

interface QuizQuestion {
  id: string;
  question: string;
  type: 'mcq' | 'tf' | 'blanks';
  options?: string[];
  correctAnswer: string | number;
  points: number;
}

interface Quiz {
  id: number;
  lessonId: number;
  questions: QuizQuestion[];
  passingScore: number | null;
}

interface Assignment {
  id: number;
  lessonId: number;
  title: string;
  description: string;
  maxScore: number | null;
}

interface LessonProgress {
  id: number;
  userId: number;
  lessonId: number;
  isCompleted: boolean | null;
  notes: string | null;
}

interface Discussion {
  id: number;
  courseId: number;
  lessonId: number | null;
  userId: number;
  title: string | null;
  content: string;
  parentId: number | null;
  createdAt: string | Date | null;
}

interface UserItem {
  id: number;
  name: string;
  avatar: string;
  role: string;
}

interface ClassroomProps {
  course: any;
  modules: Module[];
  lessons: Lesson[];
  quizzes: Quiz[];
  assignments: Assignment[];
  progress: LessonProgress[];
  discussions: Discussion[];
  allUsers: UserItem[];
  currentUser: UserItem;
  onToggleComplete: (lessonId: number, completed: boolean) => Promise<{ success: boolean; percent: number }>;
  onSubmitQuiz: (lessonId: number, score: number, passed: boolean) => Promise<boolean>;
  onSubmitAssignment: (assignmentId: number, textSubmission: string, fileUrl?: string) => Promise<boolean>;
  onSaveNote: (lessonId: number, notes: string) => Promise<boolean>;
  onPostDiscussion: (lessonId: number | null, title: string, content: string, parentId?: number) => Promise<boolean>;
  onBack: () => void;
  onNavigateToCertificates?: () => void;
}

export default function ClassroomView({
  course, modules: rawModules, lessons: rawLessons,
  quizzes, assignments, progress, discussions: rawDiscussions,
  allUsers, currentUser, onToggleComplete, onSubmitQuiz, onSubmitAssignment,
  onSaveNote, onPostDiscussion, onBack, onNavigateToCertificates
}: ClassroomProps) {
  // Filter for this course
  const courseModules = rawModules.filter((m) => m.courseId === course.id);
  const courseLessons = rawLessons.filter((l) => l.courseId === course.id);
  const courseDiscussions = rawDiscussions.filter((d) => d.courseId === course.id);

  // Active Lesson state
  const [activeLesson, setActiveLesson] = useState<Lesson>(courseLessons[0] || {} as Lesson);
  const [activeLowerTab, setActiveLowerTab] = useState<string>("content"); // 'content' | 'notes' | 'qa'
  
  // Progress map
  const [completedMap, setCompletedMap] = useState<Record<number, boolean>>({});
  const [personalNotes, setPersonalNotes] = useState<string>("");
  const [isSavingNote, setIsSavingNote] = useState<boolean>(false);
  const [noteSuccess, setNoteSuccess] = useState<boolean>(false);

  // Q&A input
  const [qaTitle, setQaTitle] = useState("");
  const [qaContent, setQaContent] = useState("");
  const [isPostingQa, setIsPostingQa] = useState(false);
  const [qaReplyContent, setQaReplyContent] = useState<Record<number, string>>({});

  // Quiz state
  const currentQuiz = quizzes.find((q) => q.lessonId === activeLesson.id);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [quizResult, setQuizResult] = useState<{ score: number; passed: boolean; correctCount: number } | null>(null);

  // Assignment state
  const currentAssignment = assignments.find((a) => a.lessonId === activeLesson.id);
  const [assignText, setAssignText] = useState("");
  const [assignFile, setAssignFile] = useState("");
  const [assignSubmitted, setAssignSubmitted] = useState(false);

  // Load initial completion and notes
  useEffect(() => {
    const map: Record<number, boolean> = {};
    progress.forEach((p) => {
      if (p.userId === currentUser.id) {
        map[p.lessonId] = p.isCompleted || false;
      }
    });
    setCompletedMap(map);
  }, [progress, currentUser.id]);

  useEffect(() => {
    if (activeLesson.id) {
      const p = progress.find((item) => item.userId === currentUser.id && item.lessonId === activeLesson.id);
      setPersonalNotes(p?.notes || "");
      // Reset quiz
      setQuizAnswers({});
      setQuizSubmitted(false);
      setQuizResult(null);
      // Reset assignment
      setAssignText("");
      setAssignFile("");
      setAssignSubmitted(false);
    }
  }, [activeLesson.id, progress, currentUser.id]);

  const userMap: Record<number, UserItem> = {};
  allUsers.forEach((u) => {
    userMap[u.id] = u;
  });

  // Calculate overall course progress percentage
  const completedLessonsCount = Object.values(completedMap).filter(Boolean).length;
  const courseProgressPercent = courseLessons.length > 0 ? Math.round((completedLessonsCount / courseLessons.length) * 100) : 0;

  // Toggle lesson complete action
  const handleToggleCompleted = async (lessonId: number) => {
    const nextVal = !completedMap[lessonId];
    setCompletedMap((prev) => ({ ...prev, [lessonId]: nextVal }));

    if (nextVal) {
      // Trigger gorgeous celebratory confetti!
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    }

    const res = await onToggleComplete(lessonId, nextVal);
    if (res?.percent === 100 && nextVal) {
      // Grand celebratory finale!
      setTimeout(() => {
        confetti({
          particleCount: 200,
          spread: 120,
          origin: { y: 0.4 },
        });
      }, 500);
    }
  };

  // Save specific study note
  const handleSaveNote = async () => {
    setIsSavingNote(true);
    await onSaveNote(activeLesson.id, personalNotes);
    setIsSavingNote(false);
    setNoteSuccess(true);
    setTimeout(() => setNoteSuccess(false), 3000);
  };

  // Submit Interactive Quiz
  const handleCalculateQuiz = async () => {
    if (!currentQuiz) return;
    let totalPoints = 0;
    let earnedPoints = 0;
    let correctCount = 0;

    currentQuiz.questions.forEach((q) => {
      totalPoints += q.points;
      const userAns = (quizAnswers[q.id] || "").trim().toLowerCase();
      const trueAns = String(q.correctAnswer).trim().toLowerCase();

      if (userAns === trueAns) {
        earnedPoints += q.points;
        correctCount += 1;
      }
    });

    const score = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 100;
    const passed = score >= (currentQuiz.passingScore || 70);

    setQuizResult({ score, passed, correctCount });
    setQuizSubmitted(true);

    if (passed) {
      confetti({ particleCount: 100, spread: 80, origin: { y: 0.5 } });
      // Automatically mark lesson as completed
      if (!completedMap[activeLesson.id]) {
        handleToggleCompleted(activeLesson.id);
      }
    }

    await onSubmitQuiz(activeLesson.id, score, passed);
  };

  // Submit Assignment
  const handleAssignmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentAssignment || !assignText.trim()) return;

    await onSubmitAssignment(currentAssignment.id, assignText, assignFile);
    setAssignSubmitted(true);
    confetti({ particleCount: 70, spread: 60 });
    if (!completedMap[activeLesson.id]) {
      handleToggleCompleted(activeLesson.id);
    }
  };

  // Submit new Discussion question
  const handlePostNewQa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qaContent.trim()) return;
    setIsPostingQa(true);
    await onPostDiscussion(activeLesson.id, qaTitle, qaContent);
    setIsPostingQa(false);
    setQaTitle("");
    setQaContent("");
  };

  // Submit reply
  const handlePostReply = async (parentId: number) => {
    const rep = (qaReplyContent[parentId] || "").trim();
    if (!rep) return;
    await onPostDiscussion(activeLesson.id, "Reply", rep, parentId);
    setQaReplyContent((prev) => ({ ...prev, [parentId]: "" }));
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-900 text-white animate-fadeIn">
      
      {/* Top Navbar Workspace Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6 py-3.5 bg-slate-950 border-b border-slate-800 shadow-md">
        
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white transition-colors bg-slate-900 hover:bg-slate-800 px-3 py-1.5 rounded-xl focus:outline-none"
          >
            <ArrowLeft className="h-4 w-4" /> Exit Studio
          </button>

          <div className="hidden sm:block border-l border-slate-800 pl-4">
            <h1 className="text-sm font-extrabold text-white truncate max-w-sm md:max-w-md">
              {course.title}
            </h1>
            <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1.5">
              <span>Classroom Engine</span> • 
              <span className="text-indigo-400 font-bold">{courseLessons.length} Modules</span>
            </span>
          </div>
        </div>

        {/* Top Right Course Gauge */}
        <div className="flex items-center gap-4">
          
          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="text-slate-400 hidden sm:inline">Progress:</span>
            <span className="text-emerald-400 font-extrabold text-sm">{courseProgressPercent}%</span>
            
            {/* Minimal Horizontal bar */}
            <div className="w-24 sm:w-36 h-2.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                style={{ width: `${courseProgressPercent}%` }}
              ></div>
            </div>
          </div>

          {courseProgressPercent === 100 && onNavigateToCertificates && (
            <button
              onClick={onNavigateToCertificates}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 rounded-xl text-xs font-black uppercase tracking-wider shadow-lg shadow-amber-500/20 transform hover:scale-105 transition-all focus:outline-none animate-bounce"
            >
              <Trophy className="h-4 w-4" /> Download Diploma
            </button>
          )}

        </div>

      </header>

      {/* Workspace Split Layout: Sidebar & Main Classroom Area */}
      <div className="flex flex-1 flex-col lg:flex-row overflow-hidden">
        
        {/* Left Sidebar Menu (Syllabus Navigation) */}
        <aside className="w-full lg:w-80 lg:shrink-0 bg-slate-900 border-r border-slate-800 flex flex-col justify-between max-h-[40vh] lg:max-h-[calc(100vh-60px)] overflow-y-auto">
          
          <div className="p-4 border-b border-slate-800/80">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 block">Syllabus Outline</span>
            <p className="text-xs font-bold text-slate-300 mt-0.5">Click any module lesson to load interactive engine</p>
          </div>

          <div className="flex-1 divide-y divide-slate-800/60 overflow-y-auto">
            {courseModules.map((mod, mIdx) => {
              const modLessons = courseLessons.filter((l) => l.moduleId === mod.id);

              return (
                <div key={mod.id} className="bg-slate-900/50">
                  
                  {/* Module Group Banner */}
                  <div className="px-4 py-3 bg-slate-950/60 flex items-center justify-between text-xs font-extrabold text-slate-300">
                    <span className="truncate max-w-[200px]">Section {mIdx + 1}: {mod.title}</span>
                    <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-400">{modLessons.length}</span>
                  </div>

                  {/* Lessons Inside Group */}
                  <div className="divide-y divide-slate-800/40">
                    {modLessons.map((les, lIdx) => {
                      const isComplete = completedMap[les.id];
                      const isActive = activeLesson.id === les.id;

                      return (
                        <button
                          key={les.id}
                          onClick={() => setActiveLesson(les)}
                          className={`w-full text-left px-4 py-3.5 flex items-start gap-3 transition-all focus:outline-none ${
                            isActive
                              ? "bg-indigo-600/20 border-l-4 border-indigo-500 text-white font-extrabold"
                              : "hover:bg-slate-800/60 text-slate-300 hover:text-white border-l-4 border-transparent"
                          }`}
                        >
                          {/* Completion Check Circle button */}
                          <div
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleCompleted(les.id);
                            }}
                            className="mt-0.5 cursor-pointer hover:scale-110 transition-transform"
                            title={isComplete ? "Mark as uncompleted" : "Click to mark as completed!"}
                          >
                            {isComplete ? (
                              <CheckCircle2 className="h-5 w-5 text-emerald-400 fill-emerald-400/20" />
                            ) : (
                              <Circle className="h-5 w-5 text-slate-600 hover:text-emerald-400" />
                            )}
                          </div>

                          {/* Lesson Info */}
                          <div className="flex-1 min-w-0">
                            <p className="text-xs sm:text-sm font-semibold truncate flex items-center gap-1.5">
                              <span>{les.title}</span>
                            </p>
                            
                            <div className="flex items-center gap-3 mt-1 text-[10px] text-slate-400">
                              <span className="flex items-center gap-1 capitalize font-medium">
                                {les.type === "video" && <Play className="h-3 w-3 text-indigo-400" />}
                                {les.type === "pdf" && <FileText className="h-3 w-3 text-rose-400" />}
                                {les.type === "quiz" && <HelpCircle className="h-3 w-3 text-emerald-400" />}
                                {les.type === "assignment" && <Award className="h-3 w-3 text-amber-400" />}
                                <span>{les.type} Engine</span>
                              </span>
                              <span>•</span>
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3 text-slate-500" />
                                <span>{les.durationMins || 15}m</span>
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                </div>
              );
            })}
          </div>

          {/* User Active Persona info at sidebar bottom */}
          <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <img src={currentUser.avatar} alt={currentUser.name} className="h-8 w-8 rounded-full object-cover ring-1 ring-slate-700" />
              <div>
                <span className="block text-xs font-bold text-white">{currentUser.name}</span>
                <span className="text-[10px] text-emerald-400 font-semibold capitalize flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping"></span> Active Demo Learner
                </span>
              </div>
            </div>
          </div>

        </aside>

        {/* Main Learning Classroom Display Panel */}
        <main className="flex-1 flex flex-col bg-slate-900 min-h-[60vh] lg:max-h-[calc(100vh-60px)] overflow-y-auto">
          
          {/* Active Lesson Header Panel */}
          <div className="p-6 bg-slate-950/80 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="px-2.5 py-0.5 rounded-md bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 text-[10px] font-black uppercase tracking-wider capitalize">
                  {activeLesson.type} Lesson format
                </span>
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> Estimated Study Time: {activeLesson.durationMins || 15} minutes
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                {activeLesson.title || "Classroom Overview"}
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => handleToggleCompleted(activeLesson.id)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider transition-all shadow-md focus:outline-none ${
                  completedMap[activeLesson.id]
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30"
                    : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/30 hover:scale-105"
                }`}
              >
                {completedMap[activeLesson.id] ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Completed (Click to Undo)
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" /> Mark as Successfully Completed
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Interactive Core Engine Frame (Video, PDF, Quiz Engine, Assignment Desk) */}
          <div className="p-6 sm:p-8 flex-1 bg-gradient-to-b from-slate-900 to-slate-950">
            
            {/* 🎥 FORMAT 1: VIDEO LESSON PLAYER */}
            {activeLesson.type === "video" && (
              <div className="space-y-6 max-w-4xl mx-auto">
                
                {/* Immersive HTML5 Simulated HD Player Frame */}
                <div className="relative rounded-3xl overflow-hidden aspect-video bg-black shadow-2xl border border-slate-800 flex flex-col justify-between">
                  <div className="absolute top-4 left-4 z-10 flex items-center gap-2 px-3 py-1 rounded-xl bg-slate-900/80 backdrop-blur-md text-white text-xs font-bold">
                    <span className="h-2 w-2 rounded-full bg-red-500 animate-ping"></span> Enterprise HD Video Classroom Stream
                  </div>

                  {/* Simulated Video Screen */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950/20 to-slate-950 p-8 text-center">
                    <Play className="h-20 w-20 text-indigo-500 hover:scale-125 transition-transform duration-300 cursor-pointer filter drop-shadow-[0_10px_10px_rgba(99,102,241,0.5)]" />
                    <h3 className="text-xl font-bold text-white mt-4">{activeLesson.title}</h3>
                    <p className="text-xs text-slate-400 mt-2 max-w-md leading-relaxed">
                      {activeLesson.content || "Click play above to stream this lecture directly from AyushLMS Edge Global Servers."}
                    </p>
                  </div>

                  {/* Player Video Control Bar Footer */}
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-4 z-10 flex items-center justify-between text-xs font-semibold text-slate-300">
                    <div className="flex items-center gap-3">
                      <button className="flex items-center gap-1.5 bg-white/20 hover:bg-white/30 text-white px-3 py-1.5 rounded-xl transition-colors">
                        <Play className="h-3.5 w-3.5 fill-current" /> Play / Pause
                      </button>
                      <span className="text-slate-400">02:41 / {activeLesson.durationMins || 15}:00</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[10px] font-bold">1080p Ultra HD</span>
                      <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-[10px] font-bold cursor-pointer">1.5x Speed</span>
                    </div>
                  </div>
                </div>

                {/* Video Transcript Summary / Downloads */}
                <div className="rounded-3xl bg-slate-800/40 border border-slate-800 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <FileText className="h-4 w-4 text-indigo-400" /> Download Lecture Supplemental Slides & Assets
                    </h4>
                    <p className="text-xs text-slate-400 mt-0.5">High-resolution slide deck PDF and starter code templates for this lecture.</p>
                  </div>
                  <button className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 rounded-2xl text-xs font-bold transition-colors">
                    <Download className="h-4 w-4" /> Download Zip Bundle (24.5 MB)
                  </button>
                </div>

              </div>
            )}

            {/* 📄 FORMAT 2: PDF DOCUMENT VIEWER */}
            {activeLesson.type === "pdf" && (
              <div className="space-y-6 max-w-4xl mx-auto">
                <div className="rounded-3xl bg-slate-800/50 border border-slate-700/80 p-8 sm:p-12 text-center space-y-6 shadow-2xl">
                  <FileText className="mx-auto h-20 w-20 text-rose-400 animate-pulse" />
                  <div>
                    <h3 className="text-2xl font-black text-white">{activeLesson.title} Reference Manual</h3>
                    <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-lg mx-auto leading-relaxed">
                      {activeLesson.content || "An authoritative semantic breakdown of enterprise standards available for offline study."}
                    </p>
                  </div>

                  <div className="pt-4 flex flex-wrap justify-center items-center gap-4">
                    <a
                      href={activeLesson.pdfUrl || "#"}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-rose-600 to-indigo-600 hover:from-rose-700 hover:to-indigo-700 text-white font-extrabold text-xs tracking-wider uppercase shadow-xl shadow-rose-600/20 transition-all focus:outline-none"
                    >
                      <Download className="h-4 w-4" /> Download Complete High-Res PDF (12.8 MB)
                    </a>
                  </div>
                </div>
              </div>
            )}

            {/* 📝 FORMAT 3: INTERACTIVE AUTO-GRADING QUIZ ENGINE */}
            {activeLesson.type === "quiz" && (
              <div className="space-y-6 max-w-4xl mx-auto">
                
                {!currentQuiz ? (
                  <div className="p-8 text-center text-xs text-slate-400 bg-slate-800/30 rounded-3xl border border-slate-800">
                    No active questions registered for this quiz.
                  </div>
                ) : quizSubmitted && quizResult ? (
                  /* Verified Quiz Results Panel */
                  <div className="rounded-3xl bg-slate-850 border border-slate-800 p-8 sm:p-12 text-center space-y-6 shadow-2xl">
                    <div className="inline-flex items-center justify-center p-6 rounded-full bg-slate-800">
                      {quizResult.passed ? (
                        <Trophy className="h-16 w-16 text-emerald-400 animate-bounce" />
                      ) : (
                        <AlertCircle className="h-16 w-16 text-rose-500" />
                      )}
                    </div>

                    <div>
                      <span className="text-xs font-black uppercase tracking-widest text-slate-400 block mb-1">Assessment Final Report</span>
                      <h3 className={`text-4xl font-extrabold tracking-tight ${quizResult.passed ? "text-emerald-400" : "text-rose-400"}`}>
                        {quizResult.passed ? "Assessment Passed with Excellence!" : "Assessment Needs Revision"}
                      </h3>
                      <p className="text-base text-slate-300 font-semibold mt-2">
                        You scored <span className="font-extrabold text-white text-xl">{quizResult.score}%</span> (Required passing grade is {currentQuiz.passingScore || 70}%)
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        Correctly answered {quizResult.correctCount} out of {currentQuiz.questions.length} questions.
                      </p>
                    </div>

                    <div className="pt-6 flex justify-center gap-4">
                      <button
                        onClick={() => {
                          setQuizAnswers({});
                          setQuizSubmitted(false);
                          setQuizResult(null);
                        }}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-black uppercase tracking-wider transition-colors focus:outline-none"
                      >
                        <RefreshCw className="h-4 w-4" /> Retake Interactive Assessment
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Active Quiz Engine Test Taking view */
                  <div className="rounded-3xl bg-slate-850 border border-slate-800 p-8 shadow-2xl space-y-8">
                    
                    <div className="flex items-center justify-between pb-6 border-b border-slate-800">
                      <div>
                        <span className="text-xs font-black uppercase tracking-widest text-indigo-400">Interactive Quiz Engine</span>
                        <h3 className="text-2xl font-extrabold text-white mt-0.5">{activeLesson.title}</h3>
                      </div>
                      <span className="px-3 py-1 rounded-xl bg-slate-800 text-emerald-400 text-xs font-black border border-slate-700">
                        Passing Target: {currentQuiz.passingScore || 70}%
                      </span>
                    </div>

                    {/* Questions Iteration */}
                    <div className="space-y-8">
                      {currentQuiz.questions.map((question, qIdx) => (
                        <div key={question.id} className="rounded-2xl bg-slate-900/80 border border-slate-800/80 p-6 space-y-4">
                          
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-extrabold text-indigo-400 uppercase tracking-wider">
                              Question {qIdx + 1} of {currentQuiz.questions.length}
                            </span>
                            <span className="text-[11px] bg-slate-800 px-2.5 py-0.5 rounded font-bold text-amber-400">
                              {question.points} Points
                            </span>
                          </div>

                          <p className="text-base sm:text-lg font-bold text-white leading-snug">
                            {question.question}
                          </p>

                          {/* Render Input Options based on Type */}
                          {question.type === "mcq" && question.options && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                              {question.options.map((opt) => {
                                const isSel = quizAnswers[question.id] === opt;
                                return (
                                  <button
                                    key={opt}
                                    type="button"
                                    onClick={() => setQuizAnswers((prev) => ({ ...prev, [question.id]: opt }))}
                                    className={`p-4 rounded-2xl text-xs sm:text-sm font-extrabold text-left transition-all border flex items-center justify-between focus:outline-none ${
                                      isSel
                                        ? "bg-indigo-600 text-white border-indigo-400 shadow-lg shadow-indigo-600/30 ring-2 ring-indigo-400"
                                        : "bg-slate-800/80 text-slate-200 border-slate-700/80 hover:bg-slate-800"
                                    }`}
                                  >
                                    <span>{opt}</span>
                                    {isSel && <CheckCircle2 className="h-4 w-4 text-amber-400 shrink-0" />}
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          {question.type === "tf" && (
                            <div className="grid grid-cols-2 gap-4 pt-2">
                              {["True", "False"].map((opt) => {
                                const isSel = quizAnswers[question.id] === opt;
                                return (
                                  <button
                                    key={opt}
                                    type="button"
                                    onClick={() => setQuizAnswers((prev) => ({ ...prev, [question.id]: opt }))}
                                    className={`p-4 rounded-2xl text-xs sm:text-sm font-extrabold text-center transition-all border focus:outline-none ${
                                      isSel
                                        ? "bg-indigo-600 text-white border-indigo-400 shadow-lg ring-2 ring-indigo-400"
                                        : "bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-750"
                                    }`}
                                  >
                                    {opt}
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          {question.type === "blanks" && (
                            <div className="pt-2">
                              <input
                                type="text"
                                placeholder="Type your precise correct exact answer here..."
                                value={quizAnswers[question.id] || ""}
                                onChange={(e) => setQuizAnswers((prev) => ({ ...prev, [question.id]: e.target.value }))}
                                className="w-full p-4 rounded-2xl bg-slate-800 border border-slate-700 text-sm font-bold text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder:text-slate-500"
                              />
                            </div>
                          )}

                        </div>
                      ))}
                    </div>

                    {/* Final Grade Quiz Action Button */}
                    <div className="pt-6 flex justify-end">
                      <button
                        onClick={handleCalculateQuiz}
                        disabled={Object.keys(quizAnswers).length === 0}
                        className="flex items-center gap-2 px-8 py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm uppercase tracking-wider transition-all shadow-xl shadow-emerald-600/25 disabled:opacity-50 focus:outline-none transform hover:scale-105"
                      >
                        <Award className="h-5 w-5" /> Submit Assessment & Auto-Grade
                      </button>
                    </div>

                  </div>
                )}

              </div>
            )}

            {/* 🏆 FORMAT 4: ASSIGNMENT UPLOAD SUBMISSION DESK */}
            {activeLesson.type === "assignment" && (
              <div className="space-y-6 max-w-4xl mx-auto">
                
                <div className="rounded-3xl bg-slate-850 border border-slate-800 p-8 sm:p-10 shadow-2xl space-y-6">
                  
                  <div className="flex items-center justify-between pb-6 border-b border-slate-800">
                    <div>
                      <span className="text-xs font-black uppercase tracking-widest text-purple-400">Professional Practical AssignmentDesk</span>
                      <h3 className="text-2xl font-extrabold text-white mt-0.5">{currentAssignment?.title || activeLesson.title}</h3>
                    </div>
                    <span className="px-3 py-1 rounded-xl bg-purple-500/20 text-purple-300 text-xs font-extrabold border border-purple-500/30">
                      Max Score: {currentAssignment?.maxScore || 100} Pts
                    </span>
                  </div>

                  <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 text-sm text-slate-300 leading-relaxed font-normal">
                    <span className="text-xs font-black uppercase tracking-wider text-slate-500 block mb-2">Assignment Instructions</span>
                    {currentAssignment?.description || activeLesson.content || "Please complete the practical software implementation requested. Submit your complete code repo link, database files, or comprehensive technical notes below."}
                  </div>

                  {/* Submission Status or Form */}
                  {assignSubmitted ? (
                    <div className="p-8 rounded-3xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-3">
                      <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
                      <h4 className="text-lg font-bold text-emerald-300">Assignment Submitted Successfully!</h4>
                      <p className="text-xs text-slate-400 max-w-md mx-auto">
                        Your professional instructor has received your submission and will provide manual grading scores and tailored engineering feedback shortly.
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleAssignmentSubmit} className="space-y-6">
                      
                      <div>
                        <label className="block text-xs font-extrabold uppercase text-slate-300 mb-2">
                          Your Technical Solution / Repos / Explanations
                        </label>
                        <textarea
                          rows={6}
                          value={assignText}
                          onChange={(e) => setAssignText(e.target.value)}
                          placeholder="Paste your schema.ts file, GitHub link, or write a detailed Markdown walkthrough of your architectural solution..."
                          className="w-full p-4 rounded-2xl bg-slate-900 border border-slate-700 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-purple-500 placeholder:text-slate-600"
                          required
                        ></textarea>
                      </div>

                      <div>
                        <label className="block text-xs font-extrabold uppercase text-slate-300 mb-2">
                          Attached Assets or Project ZIP URL (Optional)
                        </label>
                        <div className="flex items-center gap-3">
                          <div className="flex-1 relative">
                            <UploadCloud className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                            <input
                              type="text"
                              value={assignFile}
                              onChange={(e) => setAssignFile(e.target.value)}
                              placeholder="https://drive.google.com/open?id=your-project-zip or public s3 link"
                              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-900 border border-slate-700 text-xs font-medium text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                            />
                          </div>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={!assignText.trim()}
                        className="w-full flex items-center justify-center gap-2 py-4 px-6 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-extrabold text-xs uppercase tracking-wider transition-all shadow-xl shadow-purple-600/25 disabled:opacity-50 focus:outline-none"
                      >
                        <UploadCloud className="h-4 w-4" /> Submit Completed Assignment for Expert Feedback
                      </button>

                    </form>
                  )}

                </div>

              </div>
            )}

            {/* Default Text Lesson Reader */}
            {activeLesson.type === "text" && (
              <div className="space-y-6 max-w-4xl mx-auto rounded-3xl bg-slate-850 p-8 sm:p-12 border border-slate-800 shadow-2xl">
                <h3 className="text-3xl font-black text-white leading-tight">{activeLesson.title}</h3>
                <div className="prose prose-invert max-w-none text-slate-300 leading-relaxed text-base sm:text-lg font-normal pt-4">
                  {activeLesson.content || "In this comprehensive textual lecture, we review the precise theoretical frameworks governing high-performance enterprise systems..."}
                </div>
              </div>
            )}

          </div>

          {/* Core Interactive Workspace Footer Tabs (Content Summary, Private Notes, Q&A Thread Engine) */}
          <div className="border-t border-slate-800 bg-slate-950">
            
            <div className="border-b border-slate-800 px-6">
              <nav className="flex items-center gap-8 text-xs font-black uppercase tracking-wider">
                <button
                  onClick={() => setActiveLowerTab("content")}
                  className={`py-4 border-b-2 transition-colors focus:outline-none ${
                    activeLowerTab === "content" ? "border-indigo-500 text-indigo-400" : "border-transparent text-slate-500 hover:text-white"
                  }`}
                >
                  📖 Lesson Summary & Overview
                </button>
                <button
                  onClick={() => setActiveLowerTab("notes")}
                  className={`py-4 border-b-2 transition-colors focus:outline-none flex items-center gap-1.5 ${
                    activeLowerTab === "notes" ? "border-indigo-500 text-indigo-400" : "border-transparent text-slate-500 hover:text-white"
                  }`}
                >
                  📝 Personal Study Notes
                  {personalNotes && <span className="h-2 w-2 rounded-full bg-emerald-400"></span>}
                </button>
                <button
                  onClick={() => setActiveLowerTab("qa")}
                  className={`py-4 border-b-2 transition-colors focus:outline-none flex items-center gap-1.5 ${
                    activeLowerTab === "qa" ? "border-indigo-500 text-indigo-400" : "border-transparent text-slate-500 hover:text-white"
                  }`}
                >
                  💬 Q&A & Teacher Discussions
                  <span className="px-2 py-0.5 rounded-full bg-slate-800 text-white font-bold text-[10px]">
                    {courseDiscussions.filter((d) => d.lessonId === activeLesson.id).length}
                  </span>
                </button>
              </nav>
            </div>

            <div className="p-6 sm:p-8 max-w-5xl mx-auto">
              
              {/* LOWER TAB 1: SUMMARY */}
              {activeLowerTab === "content" && (
                <div className="space-y-4 text-xs sm:text-sm text-slate-400 leading-relaxed font-normal">
                  <h4 className="text-base font-extrabold text-white">About This Exact Lecture</h4>
                  <p>
                    {activeLesson.content || "This module segment focuses on constructing robust client boundaries, caching queries safely, and maintaining clean type generation."}
                  </p>
                  <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center gap-3 text-slate-300">
                    <Sparkles className="h-5 w-5 text-amber-400 shrink-0" />
                    <span>💡 Pro Engineering Tip: Always use transaction blocks when modifying interdependent database rows to guarantee platform atomicity.</span>
                  </div>
                </div>
              )}

              {/* LOWER TAB 2: PRIVATE STUDY NOTES */}
              {activeLowerTab === "notes" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase text-slate-400">Your Private Encrypted Database Notes</span>
                    {noteSuccess && (
                      <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 animate-pulse">
                        <CheckCircle2 className="h-4 w-4" /> Notes saved securely to PostgreSQL
                      </span>
                    )}
                  </div>

                  <textarea
                    rows={5}
                    value={personalNotes}
                    onChange={(e) => setPersonalNotes(e.target.value)}
                    placeholder="Type your personal insights, cheat sheet commands, and bookmarks for this lesson here. They are automatically tied to your active student profile..."
                    className="w-full p-4 rounded-2xl bg-slate-900 border border-slate-800 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 placeholder:text-slate-600"
                  ></textarea>

                  <div className="flex justify-end">
                    <button
                      onClick={handleSaveNote}
                      disabled={isSavingNote}
                      className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs uppercase tracking-wider transition-colors shadow-lg shadow-emerald-600/20 disabled:opacity-50 focus:outline-none"
                    >
                      <Save className="h-4 w-4" /> {isSavingNote ? "Saving database..." : "Save Notes to Active Profile"}
                    </button>
                  </div>
                </div>
              )}

              {/* LOWER TAB 3: Q&A Thread Engine */}
              {activeLowerTab === "qa" && (
                <div className="space-y-8">
                  
                  {/* Post new QA question form */}
                  <form onSubmit={handlePostNewQa} className="rounded-3xl bg-slate-900 border border-slate-800 p-6 space-y-4">
                    <h5 className="text-sm font-black uppercase text-indigo-400 flex items-center gap-2">
                      <MessageSquare className="h-4 w-4" /> Ask Instructor a Question about this Lecture
                    </h5>

                    <div>
                      <input
                        type="text"
                        value={qaTitle}
                        onChange={(e) => setQaTitle(e.target.value)}
                        placeholder="Subject summary (e.g. Hydration error on line 42?)"
                        className="w-full p-3.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs font-bold text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder:text-slate-600"
                        required
                      />
                    </div>

                    <div>
                      <textarea
                        rows={3}
                        value={qaContent}
                        onChange={(e) => setQaContent(e.target.value)}
                        placeholder="Explain your technical query in depth. Paste your code fragments or exact terminal logs..."
                        className="w-full p-3.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs font-medium text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder:text-slate-600"
                        required
                      ></textarea>
                    </div>

                    <button
                      type="submit"
                      disabled={isPostingQa || !qaContent.trim()}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-indigo-600 text-white text-xs font-extrabold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-600/20 disabled:opacity-50"
                    >
                      <Send className="h-3.5 w-3.5" /> {isPostingQa ? "Publishing..." : "Post Verified Question"}
                    </button>
                  </form>

                  {/* Threads for this lesson */}
                  <div className="space-y-6">
                    <span className="text-xs font-black uppercase tracking-wider text-slate-500 block">
                      Active Community Questions ({courseDiscussions.filter((d) => d.lessonId === activeLesson.id && !d.parentId).length})
                    </span>

                    {courseDiscussions.filter((d) => d.lessonId === activeLesson.id && !d.parentId).length === 0 ? (
                      <div className="p-8 text-center text-xs text-slate-600 bg-slate-900/40 rounded-3xl border border-slate-800/80">
                        No Q&A threads opened for this lecture yet. Be the first to ask!
                      </div>
                    ) : (
                      courseDiscussions
                        .filter((d) => d.lessonId === activeLesson.id && !d.parentId)
                        .map((thread) => {
                          const author = userMap[thread.userId];
                          const replies = courseDiscussions.filter((rep) => rep.parentId === thread.id);

                          return (
                            <div key={thread.id} className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
                              
                              <div className="flex items-start justify-between">
                                <div className="flex items-center gap-3">
                                  <img src={author?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"} alt={author?.name} className="h-9 w-9 rounded-full object-cover ring-1 ring-slate-700" />
                                  <div>
                                    <span className="text-xs font-extrabold text-white flex items-center gap-1.5">
                                      <span>{author?.name || "Student"}</span>
                                      <span className="text-[9px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded uppercase font-bold">{author?.role || "Learner"}</span>
                                    </span>
                                    <span className="text-[10px] text-slate-500">{thread.createdAt ? new Date(thread.createdAt).toLocaleDateString() : 'Just now'}</span>
                                  </div>
                                </div>
                              </div>

                              <div>
                                {thread.title && <h6 className="text-sm font-extrabold text-white mb-1">{thread.title}</h6>}
                                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80">
                                  {thread.content}
                                </p>
                              </div>

                              {/* Replies List */}
                              {replies.length > 0 && (
                                <div className="pl-6 sm:pl-10 space-y-3 pt-2 border-l-2 border-slate-800">
                                  {replies.map((reply) => {
                                    const repUser = userMap[reply.userId];
                                    return (
                                      <div key={reply.id} className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-1.5">
                                        <div className="flex items-center gap-2">
                                          <img src={repUser?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"} alt={repUser?.name} className="h-6 w-6 rounded-full object-cover" />
                                          <span className="text-xs font-extrabold text-white">{repUser?.name || "Instructor"}</span>
                                          {repUser?.role === "instructor" && <span className="text-[9px] bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 px-1.5 py-0.2 rounded font-black uppercase">Official Instructor</span>}
                                        </div>
                                        <p className="text-xs text-slate-300 leading-relaxed pl-8 font-normal">{reply.content}</p>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}

                              {/* Write Quick Reply */}
                              <div className="pt-2 flex items-center gap-2">
                                <input
                                  type="text"
                                  placeholder="Write a constructive engineering reply..."
                                  value={qaReplyContent[thread.id] || ""}
                                  onChange={(e) => setQaReplyContent((prev) => ({ ...prev, [thread.id]: e.target.value }))}
                                  className="flex-1 p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-medium text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                />
                                <button
                                  onClick={() => handlePostReply(thread.id)}
                                  className="px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors"
                                >
                                  Reply
                                </button>
                              </div>

                            </div>
                          );
                        })
                    )}
                  </div>

                </div>
              )}

            </div>

          </div>

        </main>

      </div>

    </div>
  );
}
