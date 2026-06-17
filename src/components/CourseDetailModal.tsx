"use client";

import React, { useState } from "react";
import {
  BookOpen, Star, Clock, Sparkles, CheckCircle2, DollarSign, Layers, ChevronRight, User, Tag,
  ArrowLeft, FileText, Video, HelpCircle, Award, MessageSquare, Send, ThumbsUp, Lock, Play, ShieldAlert
} from "lucide-react";

interface Lesson {
  id: number;
  moduleId: number;
  courseId: number;
  title: string;
  type: string; // 'video' | 'pdf' | 'text' | 'quiz' | 'assignment'
  isPreview: boolean | null;
  durationMins: number | null;
}

interface Module {
  id: number;
  courseId: number;
  title: string;
  description: string | null;
  orderIndex: number;
}

interface Course {
  id: number;
  title: string;
  slug: string;
  description: string;
  category: string;
  level: string;
  price: number;
  thumbnail: string;
  instructorId: number;
  prerequisites: string | null;
  tags: string[] | null;
  durationHours: number | null;
  createdAt: string | Date | null;
}

interface UserItem {
  id: number;
  name: string;
  avatar: string;
  bio: string | null;
  title: string | null;
}

interface ReviewItem {
  id: number;
  courseId: number;
  userId: number;
  rating: number;
  comment: string;
  createdAt: string | Date | null;
}

interface CourseDetailProps {
  course: Course;
  modules: Module[];
  lessons: Lesson[];
  instructor: UserItem;
  reviews: ReviewItem[];
  allUsers: UserItem[];
  isEnrolled: boolean;
  onEnroll: (courseId: number) => void;
  onStartLearning: (courseId: number) => void;
  onBack: () => void;
  onPostReview: (courseId: number, rating: number, comment: string) => Promise<boolean>;
}

export default function CourseDetailModal({
  course, modules: rawModules, lessons: rawLessons,
  instructor, reviews: rawReviews, allUsers,
  isEnrolled, onEnroll, onStartLearning, onBack, onPostReview
}: CourseDetailProps) {
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [newReviewComment, setNewReviewComment] = useState("");
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [showSuccessBanner, setShowSuccessBanner] = useState(false);

  // Filter modules and lessons for this course
  const courseModules = rawModules.filter((m) => m.courseId === course.id);
  const courseLessons = rawLessons.filter((l) => l.courseId === course.id);
  const courseReviews = rawReviews.filter((r) => r.courseId === course.id);

  const userMap: Record<number, UserItem> = {};
  allUsers.forEach((u) => {
    userMap[u.id] = u;
  });

  // Calculate average rating
  const avgRating = courseReviews.length > 0
    ? (courseReviews.reduce((acc, r) => acc + r.rating, 0) / courseReviews.length).toFixed(1)
    : "5.0";

  const handleEnrollClick = () => {
    onEnroll(course.id);
  };

  const submitReviewHandler = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewComment.trim()) return;
    setIsSubmittingReview(true);
    const ok = await onPostReview(course.id, newReviewRating, newReviewComment);
    setIsSubmittingReview(false);
    if (ok) {
      setNewReviewComment("");
      setShowSuccessBanner(true);
      setTimeout(() => setShowSuccessBanner(false), 4000);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 animate-fadeIn">
      
      {/* Top Back Navigation Bar */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 text-xs font-bold transition-colors mb-8 focus:outline-none"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Course Catalog
      </button>

      {/* Main Grid: Left Hero & Tabs / Right Sticky Action Box */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        
        {/* Left 2 Columns */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Hero Header */}
          <div className="space-y-4">
            
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-xs font-bold uppercase tracking-wider">
                {course.category}
              </span>
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                course.level === "Advanced" ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300" :
                course.level === "Intermediate" ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300" :
                "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
              }`}>
                {course.level} Level
              </span>
              {course.tags?.map((t) => (
                <span key={t} className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center gap-1">
                  <Tag className="h-3 w-3" /> {t}
                </span>
              ))}
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
              {course.title}
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
              {course.description}
            </p>

            <div className="flex flex-wrap items-center gap-6 text-sm font-semibold text-slate-700 dark:text-slate-300 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <img
                  src={instructor?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80"}
                  alt={instructor?.name}
                  className="h-9 w-9 rounded-full object-cover ring-2 ring-indigo-500"
                />
                <div>
                  <span className="block text-xs font-medium text-slate-500 dark:text-slate-400">Instructed by</span>
                  <span className="text-slate-900 dark:text-white font-bold">{instructor?.name || "Dr. Marcus Chen"}</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-amber-500 bg-amber-50 dark:bg-amber-950/40 px-3 py-1.5 rounded-2xl border border-amber-200 dark:border-amber-900/60 font-bold">
                <Star className="h-4 w-4 fill-amber-500" />
                <span>{avgRating} Average Rating</span>
                <span className="text-slate-500 dark:text-slate-400 font-normal">({courseReviews.length} Student Reviews)</span>
              </div>

              <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-2xl">
                <Clock className="h-4 w-4 text-indigo-500" />
                <span>{course.durationHours || 10} Hours On-Demand</span>
              </div>
            </div>

          </div>

          {/* Detailed Syllabus Tabs */}
          <div className="border-b border-slate-200 dark:border-slate-800">
            <nav className="flex items-center gap-8 text-sm font-bold">
              <button
                onClick={() => setActiveTab("overview")}
                className={`pb-4 border-b-2 transition-colors focus:outline-none ${
                  activeTab === "overview"
                    ? "border-indigo-600 text-indigo-600 dark:text-indigo-400 font-extrabold"
                    : "border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                Overview & Objectives
              </button>
              <button
                onClick={() => setActiveTab("curriculum")}
                className={`pb-4 border-b-2 transition-colors focus:outline-none flex items-center gap-2 ${
                  activeTab === "curriculum"
                    ? "border-indigo-600 text-indigo-600 dark:text-indigo-400 font-extrabold"
                    : "border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <span>Complete Curriculum</span>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {courseLessons.length}
                </span>
              </button>
              <button
                onClick={() => setActiveTab("instructor")}
                className={`pb-4 border-b-2 transition-colors focus:outline-none ${
                  activeTab === "instructor"
                    ? "border-indigo-600 text-indigo-600 dark:text-indigo-400 font-extrabold"
                    : "border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                Instructor Credentials
              </button>
              <button
                onClick={() => setActiveTab("reviews")}
                className={`pb-4 border-b-2 transition-colors focus:outline-none flex items-center gap-1.5 ${
                  activeTab === "reviews"
                    ? "border-indigo-600 text-indigo-600 dark:text-indigo-400 font-extrabold"
                    : "border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <span>Student Reviews</span>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {courseReviews.length}
                </span>
              </button>
            </nav>
          </div>

          {/* TAB 1: OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-8 text-slate-700 dark:text-slate-300">
              
              {/* What you will learn */}
              <div className="rounded-3xl bg-indigo-50/50 dark:bg-slate-800/50 border border-indigo-100 dark:border-slate-800 p-8">
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2 mb-6">
                  <Sparkles className="h-5 w-5 text-indigo-600 dark:text-indigo-400" /> What You Will Master
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                  {[
                    "Architect multi-tier enterprise web applications.",
                    "Build Production-ready SQL queries and automated schema migrations.",
                    "Integrate robust authentication and role-based access control.",
                    "Deploy highly performant Edge cached apps on modern cloud platforms.",
                    "Build fully type-safe server actions and client state managers.",
                    "Validate your proficiency with automated multi-format assessment quizzes."
                  ].map((item, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                      <span className="font-semibold">{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Course Description Long */}
              <div>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mb-4">Course Description</h3>
                <p className="text-sm sm:text-base leading-relaxed">
                  Welcome to the industry-leading learning masterclass designed specifically to bridge the gap between theoretical tutorials and real-world enterprise software architecture. Whether you are an aspiring full-stack engineer, an established developer seeking to upgrade your mental model to the modern App Router, or an entrepreneur building resilient technical foundations, this course is tailored exactly for your success.
                </p>
                <p className="text-sm sm:text-base leading-relaxed mt-4">
                  Throughout this rigorous, project-driven curriculum, we construct a fully featured, impeccably styled web application from scratch. You will gain hands-on expertise manipulating PostgreSQL relational tables, compiling precise TypeScript interfaces, and ensuring rock-solid fullstack security.
                </p>
              </div>

              {/* Prerequisites */}
              <div>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mb-3">Course Prerequisites & Requirements</h3>
                <div className="flex items-center gap-3 p-5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 text-amber-900 dark:text-amber-200 text-sm font-semibold">
                  <ShieldAlert className="h-6 w-6 text-amber-500 shrink-0" />
                  <span>{course.prerequisites || "No special hardware required! Just a web browser, an eager curiosity, and a willingness to write modern code."}</span>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: CURRICULUM */}
          {activeTab === "curriculum" && (
            <div className="space-y-6">
              
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Curriculum Outline</h3>
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {courseModules.length} Modules • {courseLessons.length} Lessons • {course.durationHours || 10} Hours Total
                </span>
              </div>

              {/* Modules List Accordion Simulation */}
              {courseModules.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400 border border-dashed rounded-3xl">
                  Curriculum is currently being finalized by the instructor.
                </div>
              ) : (
                <div className="space-y-4">
                  {courseModules.map((mod, mIdx) => {
                    const modLessons = courseLessons.filter((l) => l.moduleId === mod.id);

                    return (
                      <div key={mod.id} className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850/90 overflow-hidden shadow-sm">
                        
                        {/* Module Header */}
                        <div className="p-6 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                          <div>
                            <span className="text-xs font-extrabold uppercase text-indigo-600 dark:text-indigo-400 tracking-wider block mb-1">
                              Section {mIdx + 1}
                            </span>
                            <h4 className="text-lg font-extrabold text-slate-900 dark:text-white">
                              {mod.title}
                            </h4>
                            {mod.description && (
                              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 max-w-xl">
                                {mod.description}
                              </p>
                            )}
                          </div>
                          <span className="text-xs font-bold bg-white dark:bg-slate-900 px-3 py-1 rounded-full text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                            {modLessons.length} items
                          </span>
                        </div>

                        {/* Lessons inside Module */}
                        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                          {modLessons.length === 0 ? (
                            <div className="p-4 text-center text-xs text-slate-400">No lessons uploaded yet</div>
                          ) : (
                            modLessons.map((les, lIdx) => (
                              <div key={les.id} className="p-4 sm:px-6 flex items-center justify-between hover:bg-indigo-50/40 dark:hover:bg-slate-750/50 transition-colors">
                                <div className="flex items-center gap-3.5">
                                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400">
                                    {les.type === "video" && <Video className="h-4 w-4" />}
                                    {les.type === "pdf" && <FileText className="h-4 w-4" />}
                                    {les.type === "quiz" && <HelpCircle className="h-4 w-4 text-emerald-500" />}
                                    {les.type === "assignment" && <Award className="h-4 w-4 text-purple-500" />}
                                  </div>
                                  <div>
                                    <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                      <span>{les.title}</span>
                                      {les.isPreview && (
                                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400 text-[10px] font-extrabold uppercase tracking-wider">
                                          Free Preview
                                        </span>
                                      )}
                                    </p>
                                    <span className="text-[11px] font-medium text-slate-400 capitalize">
                                      {les.type === "video" ? `${les.durationMins || 15} Mins Video` : `${les.type} assessment`}
                                    </span>
                                  </div>
                                </div>

                                <div>
                                  {isEnrolled ? (
                                    <button
                                      onClick={() => onStartLearning(course.id)}
                                      className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
                                    >
                                      <span>Play</span> <Play className="h-3.5 w-3.5 fill-current" />
                                    </button>
                                  ) : les.isPreview ? (
                                    <button
                                      onClick={() => onStartLearning(course.id)}
                                      className="px-3 py-1 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition-colors shadow-sm"
                                    >
                                      Watch Preview
                                    </button>
                                  ) : (
                                    <span className="flex items-center gap-1 text-xs text-slate-400 font-semibold">
                                      <Lock className="h-3.5 w-3.5" /> Locked
                                    </span>
                                  )}
                                </div>

                              </div>
                            ))
                          )}
                        </div>

                      </div>
                    );
                  })}
                </div>
              )}

            </div>
          )}

          {/* TAB 3: INSTRUCTOR */}
          {activeTab === "instructor" && (
            <div className="rounded-3xl bg-white dark:bg-slate-850/90 border border-slate-200 dark:border-slate-800 p-8 shadow-sm">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                <img
                  src={instructor?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80"}
                  alt={instructor?.name}
                  className="h-28 w-28 rounded-3xl object-cover ring-4 ring-indigo-500/20"
                />
                <div className="space-y-2 text-center sm:text-left flex-1">
                  <span className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 block">
                    {instructor?.title || "Lead Instructor & Research Scholar"}
                  </span>
                  <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                    {instructor?.name || "Dr. Marcus Chen"}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed pt-2">
                    {instructor?.bio || "Expert software architect dedicated to developing accessible, production-ready distributed systems and sharing industry knowledge."}
                  </p>

                  <div className="flex flex-wrap justify-center sm:justify-start items-center gap-4 pt-4 text-xs font-bold text-slate-700 dark:text-slate-300">
                    <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-xl">
                      <Star className="h-4 w-4 text-amber-500 fill-amber-500" /> 4.9 Platform Rating
                    </div>
                    <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-xl">
                      <Award className="h-4 w-4 text-indigo-500" /> 15+ Years Experience
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: REVIEWS */}
          {activeTab === "reviews" && (
            <div className="space-y-8">
              
              {/* Write Review Form */}
              {isEnrolled && (
                <form onSubmit={submitReviewHandler} className="rounded-3xl bg-indigo-50/40 dark:bg-slate-800/60 border border-indigo-100 dark:border-slate-700/80 p-6 sm:p-8 space-y-4">
                  <h4 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <MessageSquare className="h-5 w-5 text-indigo-600 dark:text-indigo-400" /> Write a Customer Review
                  </h4>

                  {showSuccessBanner && (
                    <div className="p-3 rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4" /> Thank you! Your review was verified and successfully posted.
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Select Star Rating
                    </label>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setNewReviewRating(star)}
                          className="p-1 focus:outline-none"
                        >
                          <Star className={`h-6 w-6 ${
                            star <= newReviewRating ? "text-amber-500 fill-amber-500" : "text-slate-300 dark:text-slate-700"
                          }`} />
                        </button>
                      ))}
                      <span className="text-xs font-extrabold ml-2 text-slate-800 dark:text-slate-200">
                        {newReviewRating} out of 5 Stars
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Your Constructive Feedback & Experience
                    </label>
                    <textarea
                      rows={3}
                      value={newReviewComment}
                      onChange={(e) => setNewReviewComment(e.target.value)}
                      placeholder="What did you love about this course? How did the App Router projects help your career?"
                      className="w-full p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-medium dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all placeholder:text-slate-400"
                      required
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingReview || !newReviewComment.trim()}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-indigo-600 text-white text-xs font-extrabold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-500/25 disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" /> {isSubmittingReview ? "Posting Review..." : "Publish Verified Review"}
                  </button>
                </form>
              )}

              {/* Existing Reviews List */}
              <div className="space-y-4">
                <h4 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center justify-between">
                  <span>Student Testimonials</span>
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{courseReviews.length} Verified Opinions</span>
                </h4>

                {courseReviews.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-400 border border-dashed rounded-3xl">
                    Be the first student to leave a review!
                  </div>
                ) : (
                  courseReviews.map((rev) => {
                    const revUser = userMap[rev.userId];

                    return (
                      <div key={rev.id} className="p-6 rounded-3xl bg-white dark:bg-slate-850/90 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <img
                              src={revUser?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"}
                              alt={revUser?.name || "Student"}
                              className="h-10 w-10 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-700"
                            />
                            <div>
                              <span className="text-sm font-bold text-slate-900 dark:text-white block">
                                {revUser?.name || "Verified Student"}
                              </span>
                              <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                <CheckCircle2 className="h-3 w-3" /> Verified Course Completion
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 text-amber-500">
                            {[...Array(rev.rating)].map((_, sI) => (
                              <Star key={sI} className="h-4 w-4 fill-amber-500" />
                            ))}
                          </div>
                        </div>

                        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed italic bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                          &ldquo;{rev.comment}&rdquo;
                        </p>

                        <div className="flex items-center justify-between text-[10px] text-slate-400 font-medium pt-1">
                          <span>{rev.createdAt ? new Date(rev.createdAt).toLocaleDateString() : 'Recently posted'}</span>
                          <button className="flex items-center gap-1 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
                            <ThumbsUp className="h-3 w-3" /> Helpful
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

        {/* Right Sticky Enrollment Column */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 rounded-3xl bg-white dark:bg-slate-850/90 border border-slate-200/80 dark:border-slate-800 shadow-2xl p-6 sm:p-8 space-y-6">
            
            {/* Thumbnail Header inside sticky card */}
            <div className="relative rounded-2xl overflow-hidden aspect-video bg-slate-100 dark:bg-slate-800">
              <img
                src={course.thumbnail}
                alt={course.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                <button
                  onClick={() => onStartLearning(course.id)}
                  className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-600/90 text-white shadow-xl hover:scale-110 transition-transform focus:outline-none"
                  title="Watch Intro Preview"
                >
                  <Play className="h-6 w-6 fill-current ml-1" />
                </button>
              </div>
            </div>

            {/* Price Breakdown */}
            <div className="space-y-1 text-center">
              {course.price === 0 ? (
                <div className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
                  Totally FREE ($0)
                </div>
              ) : (
                <div>
                  <span className="text-sm text-slate-400 line-through mr-2 font-medium">
                    ${(course.price * 1.4).toFixed(2)}
                  </span>
                  <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
                    ${course.price.toFixed(2)}
                  </span>
                  <p className="text-[11px] text-rose-600 font-bold uppercase tracking-wider mt-1">🔥 Limited Time Offer (Save 30%)</p>
                </div>
              )}
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Includes Full Lifetime On-Demand Access</p>
            </div>

            {/* Core Enroll / Continue Button */}
            <div className="pt-2">
              {isEnrolled ? (
                <button
                  onClick={() => onStartLearning(course.id)}
                  className="w-full flex items-center justify-center gap-2 py-4 px-6 rounded-2xl bg-emerald-600 text-white text-sm font-extrabold hover:bg-emerald-700 transition-colors shadow-xl shadow-emerald-600/25 focus:outline-none transform hover:-translate-y-0.5"
                >
                  <Sparkles className="h-5 w-5" /> Jump to Classroom Studio
                </button>
              ) : (
                <button
                  onClick={handleEnrollClick}
                  className="w-full flex items-center justify-center gap-2 py-4 px-6 rounded-2xl bg-indigo-600 text-white text-sm font-extrabold hover:bg-indigo-700 transition-colors shadow-xl shadow-indigo-600/25 focus:outline-none transform hover:-translate-y-0.5"
                >
                  <BookOpen className="h-5 w-5" /> Instant Verifiable Enrollment
                </button>
              )}
            </div>

            {/* What you get short list */}
            <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-2.5 font-semibold">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                <span>Unlimited on-demand HD Video downloads</span>
              </div>
              <div className="flex items-center gap-2.5 font-semibold">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                <span>Interactive Quiz Assessment Engine</span>
              </div>
              <div className="flex items-center gap-2.5 font-semibold">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                <span>Downloadable official PDF Certificate</span>
              </div>
              <div className="flex items-center gap-2.5 font-semibold">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                <span>Direct Q&A support from instructor</span>
              </div>
            </div>

            {/* Guarantee / Security Seal */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 text-[11px] text-center text-slate-500 dark:text-slate-400 font-semibold space-y-1">
              <p className="text-slate-800 dark:text-slate-200 font-bold flex items-center justify-center gap-1">
                🔒 30-Day No-Questions Risk Free
              </p>
              <p>Protected by 256-Bit SSL Mock Stripe Checkout Encrypted Security</p>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
