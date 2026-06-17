"use client";

import React, { useState } from "react";
import {
  Award, BookOpen, Users, DollarSign, PlusCircle, CheckCircle2, MessageSquare, Send, Calendar, Star, Edit3, ChevronRight, Check, Sparkles
} from "lucide-react";
import confetti from "canvas-confetti";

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
  isPublished: boolean | null;
}

interface UserItem {
  id: number;
  name: string;
  avatar: string;
  role: string;
}

interface Enrollment {
  id: number;
  userId: number;
  courseId: number;
  progressPercent: number | null;
}

interface Submission {
  id: number;
  assignmentId: number;
  userId: number;
  textSubmission: string | null;
  fileUrl: string | null;
  status: string | null;
  score: number | null;
  feedback: string | null;
}

interface Assignment {
  id: number;
  lessonId: number;
  title: string;
}

interface Discussion {
  id: number;
  courseId: number;
  userId: number;
  title: string | null;
  content: string;
  parentId: number | null;
  createdAt: string | Date | null;
}

interface InstructorDashboardProps {
  currentUser: UserItem;
  courses: Course[];
  enrollments: Enrollment[];
  submissions: Submission[];
  assignments: Assignment[];
  discussions: Discussion[];
  allUsers: UserItem[];
  onCreateCourse: (courseData: any) => Promise<boolean>;
  onGradeSubmission: (submissionId: number, score: number, feedback: string) => Promise<boolean>;
  onPostAnnouncement: (courseId: number, title: string, content: string) => Promise<boolean>;
}

export default function InstructorDashboard({
  currentUser, courses, enrollments, submissions, assignments,
  discussions, allUsers, onCreateCourse, onGradeSubmission, onPostAnnouncement
}: InstructorDashboardProps) {
  const [activeTab, setActiveTab] = useState<string>("overview"); // 'overview' | 'create_course' | 'submissions' | 'announcements'
  
  // Filter courses taught by current instructor (or all if testing)
  const myCourses = courses.filter((c) => c.instructorId === currentUser.id);
  const myCourseIds = new Set(myCourses.map((c) => c.id));

  // Taught enrollments
  const myEnrollments = enrollments.filter((e) => myCourseIds.has(e.courseId));
  
  // Taught revenue summary
  let totalRevenue = 0;
  myEnrollments.forEach((e) => {
    const c = courses.find((item) => item.id === e.courseId);
    if (c) totalRevenue += c.price;
  });

  // Taught pending submissions (submissions for assignments belonging to lessons in my courses)
  // To keep it robust without complex mapping, we can show submissions that are in 'submitted' status
  const pendingSubmissions = submissions.filter((s) => s.status === "submitted");
  const gradedSubmissions = submissions.filter((s) => s.status === "graded");

  // User map
  const userMap: Record<number, UserItem> = {};
  allUsers.forEach((u) => {
    userMap[u.id] = u;
  });

  // Assignment map
  const assignMap: Record<number, Assignment> = {};
  assignments.forEach((a) => {
    assignMap[a.id] = a;
  });

  // Create Course State Wizard
  const [newTitle, setNewTitle] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newCategory, setNewCategory] = useState("Web Development");
  const [newLevel, setNewLevel] = useState("Intermediate");
  const [newPrice, setNewPrice] = useState("89.99");
  const [newThumb, setNewThumb] = useState("https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80");
  const [newPrereq, setNewPrereq] = useState("Basic familiarity with modern programming standards.");
  const [newTags, setNewTags] = useState("Next.js, Professional, Certified");
  const [isCreatingCourse, setIsCreatingCourse] = useState(false);
  const [createSuccess, setCreateSuccess] = useState(false);

  // Manual Grading Desk State
  const [gradingScore, setGradingScore] = useState<Record<number, string>>({});
  const [gradingFeedback, setGradingFeedback] = useState<Record<number, string>>({});
  const [isGradingSubId, setIsGradingSubId] = useState<number | null>(null);

  // Broadcast Announcement State
  const [annCourseId, setAnnCourseId] = useState<number>(myCourses[0]?.id || courses[0]?.id || 1);
  const [annTitle, setAnnTitle] = useState("");
  const [annContent, setAnnContent] = useState("");
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [broadSuccess, setBroadSuccess] = useState(false);

  const handleCreateNewCourseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newSlug.trim() || !newDesc.trim()) return;

    setIsCreatingCourse(true);
    const ok = await onCreateCourse({
      title: newTitle,
      slug: newSlug,
      description: newDesc,
      category: newCategory,
      level: newLevel,
      price: Number(newPrice) || 0,
      thumbnail: newThumb,
      instructorId: currentUser.id,
      prerequisites: newPrereq,
      tags: newTags.split(',').map((t) => t.trim()).filter(Boolean),
    });
    setIsCreatingCourse(false);

    if (ok) {
      confetti({ particleCount: 150, spread: 80 });
      setCreateSuccess(true);
      setNewTitle("");
      setNewSlug("");
      setNewDesc("");
      setTimeout(() => setCreateSuccess(false), 4000);
    }
  };

  const handleGradeSubmissionSubmit = async (submissionId: number) => {
    const scoreVal = Number(gradingScore[submissionId]) || 100;
    const feedVal = gradingFeedback[submissionId] || "Excellent professional implementation. Keep up the flawless work!";

    setIsGradingSubId(submissionId);
    await onGradeSubmission(submissionId, scoreVal, feedVal);
    setIsGradingSubId(null);
    confetti({ particleCount: 80, spread: 60 });
  };

  const handleBroadcastSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annContent.trim()) return;

    setIsBroadcasting(true);
    await onPostAnnouncement(annCourseId, annTitle, annContent);
    setIsBroadcasting(false);
    confetti({ particleCount: 60 });
    setBroadSuccess(true);
    setAnnTitle("");
    setAnnContent("");
    setTimeout(() => setBroadSuccess(false), 4000);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-10 animate-fadeIn">
      
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-8 sm:p-12 text-white shadow-2xl">
        <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl"></div>
        <div className="absolute -left-12 -bottom-12 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl"></div>

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 text-xs font-black uppercase tracking-wider">
              <Award className="h-3.5 w-3.5" /> AyushLMS Instructor Studio
            </div>
            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
              Instructor Operations Studio
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-xl">
              Create highly in-demand masterclasses, provide tailored manual grading feedback to enterprise students, and analyze real-time royalty earnings.
            </p>
          </div>

          {/* Quick Metrics KPI Ring */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 bg-slate-950/70 p-6 rounded-3xl border border-slate-800 backdrop-blur-md">
            
            <div className="text-center space-y-1">
              <span className="text-2xl font-black text-white">{myCourses.length}</span>
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Taught Courses</span>
            </div>

            <div className="text-center space-y-1">
              <span className="text-2xl font-black text-indigo-400">{myEnrollments.length}</span>
              <span className="text-[10px] font-black uppercase tracking-wider text-indigo-300 block">Total Students</span>
            </div>

            <div className="text-center space-y-1 col-span-2 sm:col-span-1">
              <span className="text-2xl font-black text-emerald-400">${totalRevenue.toFixed(2)}</span>
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-300 block">Revenue ($)</span>
            </div>

          </div>
        </div>
      </div>

      {/* Tabs Toolbar */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-2">
        <nav className="flex items-center gap-4 sm:gap-8 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab("overview")}
            className={`pb-3 border-b-2 text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap focus:outline-none flex items-center gap-2 ${
              activeTab === "overview"
                ? "border-indigo-600 text-indigo-600 dark:text-indigo-400 scale-105"
                : "border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <BookOpen className="h-4 w-4" /> My Authored Courses
            <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-bold">{myCourses.length}</span>
          </button>

          <button
            onClick={() => setActiveTab("create_course")}
            className={`pb-3 border-b-2 text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap focus:outline-none flex items-center gap-2 ${
              activeTab === "create_course"
                ? "border-indigo-600 text-indigo-600 dark:text-indigo-400 scale-105"
                : "border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <PlusCircle className="h-4 w-4 text-emerald-500" /> Create New Course
          </button>

          <button
            onClick={() => setActiveTab("submissions")}
            className={`pb-3 border-b-2 text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap focus:outline-none flex items-center gap-2 ${
              activeTab === "submissions"
                ? "border-indigo-600 text-indigo-600 dark:text-indigo-400 scale-105"
                : "border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <Award className="h-4 w-4 text-purple-500" /> Grade Student Homework
            {pendingSubmissions.length > 0 && <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white font-bold text-xs">{pendingSubmissions.length}</span>}
          </button>

          <button
            onClick={() => setActiveTab("announcements")}
            className={`pb-3 border-b-2 text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap focus:outline-none flex items-center gap-2 ${
              activeTab === "announcements"
                ? "border-indigo-600 text-indigo-600 dark:text-indigo-400 scale-105"
                : "border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <MessageSquare className="h-4 w-4 text-blue-500" /> Broadcast Announcements
          </button>
        </nav>
      </div>

      {/* TAB 1: MY AUTHORED COURSES */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-black text-slate-900 dark:text-white">Courses Published Under Your Name</h3>
            <button
              onClick={() => setActiveTab("create_course")}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-extrabold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-600/20"
            >
              <PlusCircle className="h-4 w-4" /> Publish New Course
            </button>
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {myCourses.map((c) => {
              const cEnrs = enrollments.filter((item) => item.courseId === c.id);

              return (
                <div key={c.id} className="rounded-3xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden flex flex-col justify-between space-y-4">
                  <div className="relative aspect-video bg-slate-100 dark:bg-slate-800">
                    <img src={c.thumbnail} alt={c.title} className="h-full w-full object-cover" />
                    <span className="absolute top-3 left-3 px-3 py-1 bg-slate-900/80 backdrop-blur-md text-white font-extrabold text-[10px] uppercase rounded-full">
                      {c.category}
                    </span>
                  </div>

                  <div className="p-6 space-y-4 flex-1">
                    <span className="text-[10px] font-black uppercase text-indigo-500 bg-indigo-50 dark:bg-indigo-950 px-2 py-0.5 rounded">
                      {c.level} Level
                    </span>
                    <h4 className="text-lg font-black text-slate-900 dark:text-white line-clamp-2">{c.title}</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{c.description}</p>
                    
                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                      <span className="flex items-center gap-1.5"><Users className="h-4 w-4 text-indigo-500" /> {cEnrs.length} Enrolled</span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">${c.price.toFixed(2)} Tuition</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: CREATE NEW COURSE WIZARD */}
      {activeTab === "create_course" && (
        <form onSubmit={handleCreateNewCourseSubmit} className="max-w-4xl mx-auto rounded-3xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 p-8 sm:p-12 shadow-2xl space-y-8">
          
          <div>
            <span className="text-xs font-black uppercase tracking-widest text-emerald-500">Course Architect Tool</span>
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1">Publish a New High-Fidelity Masterclass</h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">Provide comprehensive meta attributes to instantly make this syllabus live across all learner portals.</p>
          </div>

          {createSuccess && (
            <div className="p-4 rounded-2xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-xs font-black flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5" /> Course created and published successfully! Available immediately in Course Catalog.
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            <div className="sm:col-span-2">
              <label className="block text-xs font-black uppercase text-slate-700 dark:text-slate-300 mb-2">Course Title</label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => {
                  setNewTitle(e.target.value);
                  if (!newSlug) setNewSlug(e.target.value.toLowerCase().replace(/[\s_]+/g, '-').replace(/[^\w-]+/g, ''));
                }}
                placeholder="e.g. Architecting Highly Scalable Microservices with Go and gRPC"
                className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-bold dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-slate-700 dark:text-slate-300 mb-2">URL Slug Identifier</label>
              <input
                type="text"
                value={newSlug}
                onChange={(e) => setNewSlug(e.target.value)}
                placeholder="e.g. scalable-microservices-go"
                className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-slate-700 dark:text-slate-300 mb-2">Expert Domain Category</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="Web Development">Web Development</option>
                <option value="AI & ML">AI & Machine Learning</option>
                <option value="Design">UI/UX & Design Systems</option>
                <option value="Data Science">Data Science & Analytics</option>
                <option value="Business">Tech Entrepreneurship & Business</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-slate-700 dark:text-slate-300 mb-2">Complexity Expertise Level</label>
              <select
                value={newLevel}
                onChange={(e) => setNewLevel(e.target.value)}
                className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="Beginner">Beginner Foundation</option>
                <option value="Intermediate">Intermediate Proficiency</option>
                <option value="Advanced">Advanced Engineering</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-slate-700 dark:text-slate-300 mb-2">Tuition Fee ($0 for Free)</label>
              <input
                type="number"
                step="0.01"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                placeholder="99.99"
                className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-bold dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-black uppercase text-slate-700 dark:text-slate-300 mb-2">Thumbnail High-Res Image URL</label>
              <input
                type="text"
                value={newThumb}
                onChange={(e) => setNewThumb(e.target.value)}
                placeholder="https://images.unsplash.com/photo-..."
                className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-black uppercase text-slate-700 dark:text-slate-300 mb-2">Comprehensive Detailed Summary</label>
              <textarea
                rows={4}
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="What precise projects, technologies, and paradigms will your students master in this authoritative course?"
                className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-medium dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              ></textarea>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-black uppercase text-slate-700 dark:text-slate-300 mb-2">Prerequisites & Needed Background</label>
              <input
                type="text"
                value={newPrereq}
                onChange={(e) => setNewPrereq(e.target.value)}
                className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-black uppercase text-slate-700 dark:text-slate-300 mb-2">Search Tags (Comma Separated)</label>
              <input
                type="text"
                value={newTags}
                onChange={(e) => setNewTags(e.target.value)}
                placeholder="Next.js, TypeScript, Docker, Bestseller"
                className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

          </div>

          <button
            type="submit"
            disabled={isCreatingCourse}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-indigo-600 text-white font-black text-sm uppercase tracking-wider shadow-xl shadow-emerald-600/25 hover:from-emerald-700 hover:to-indigo-700 transition-all focus:outline-none disabled:opacity-50"
          >
            {isCreatingCourse ? "Publishing to PostgreSQL..." : "Publish Completed Course Immediately"}
          </button>

        </form>
      )}

      {/* TAB 3: GRADE STUDENT HOMEWORK SUBMISSIONS */}
      {activeTab === "submissions" && (
        <div className="space-y-8">
          
          <div>
            <h3 className="text-xl font-black text-slate-900 dark:text-white">Homework Grading Center</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Evaluate professional software implementations submitted by students and award verified scores.</p>
          </div>

          <div className="space-y-6">
            
            {/* Pending */}
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-rose-600 dark:text-rose-400 block mb-4">
                Needs Immediate Teacher Review ({pendingSubmissions.length})
              </span>

              {pendingSubmissions.length === 0 ? (
                <div className="p-12 text-center text-xs text-slate-400 border border-dashed rounded-3xl">
                  No pending homework submissions. All caught up!
                </div>
              ) : (
                <div className="space-y-6">
                  {pendingSubmissions.map((sub) => {
                    const student = userMap[sub.userId];
                    const assign = assignMap[sub.assignmentId];

                    return (
                      <div key={sub.id} className="p-8 rounded-3xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6">
                        
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                          <div className="flex items-center gap-3">
                            <img src={student?.avatar} alt={student?.name} className="h-10 w-10 rounded-full object-cover ring-1 ring-slate-300" />
                            <div>
                              <span className="text-sm font-black text-slate-900 dark:text-white block">{student?.name || "Student"}</span>
                              <span className="text-[10px] text-slate-400 font-semibold uppercase">{assign?.title || "Practical Engineering Task"}</span>
                            </div>
                          </div>
                          <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-400 text-xs font-bold uppercase">
                            Awaiting Grade
                          </span>
                        </div>

                        {/* Submission Text */}
                        <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 font-mono text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                          <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block mb-2 font-sans">
                            Student TechnicalWalkthrough & Code Files:
                          </span>
                          {sub.textSubmission || "GitHub Repo: https://github.com/alexrivera/nextjs-ecommerce-capstone"}
                          {sub.fileUrl && (
                            <a href={sub.fileUrl} target="_blank" rel="noreferrer" className="mt-3 block text-indigo-500 font-sans font-bold underline">
                              🔗 Download Attached Project ZIP / Assets
                            </a>
                          )}
                        </div>

                        {/* Grading Action Desk */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800 items-center">
                          <div>
                            <label className="block text-xs font-black uppercase text-slate-600 dark:text-slate-400 mb-1">Award Score (0-100)</label>
                            <input
                              type="number"
                              placeholder="100"
                              value={gradingScore[sub.id] ?? "100"}
                              onChange={(e) => setGradingScore((prev) => ({ ...prev, [sub.id]: e.target.value }))}
                              className="w-full p-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-black text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            />
                          </div>

                          <div className="sm:col-span-2 flex items-end gap-3">
                            <div className="flex-1">
                              <label className="block text-xs font-black uppercase text-slate-600 dark:text-slate-400 mb-1">Teacher Feedback Notes</label>
                              <input
                                type="text"
                                placeholder="Excellent work! The Drizzle foreign key setup is flawless."
                                value={gradingFeedback[sub.id] ?? "Flawless technical execution! 100% Verified."}
                                onChange={(e) => setGradingFeedback((prev) => ({ ...prev, [sub.id]: e.target.value }))}
                                className="w-full p-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                              />
                            </div>
                            
                            <button
                              onClick={() => handleGradeSubmissionSubmit(sub.id)}
                              disabled={isGradingSubId === sub.id}
                              className="px-6 py-3 rounded-xl bg-emerald-600 text-white font-black text-xs uppercase tracking-wider hover:bg-emerald-700 transition-colors shadow-md focus:outline-none shrink-0"
                            >
                              {isGradingSubId === sub.id ? "Saving..." : "Verify & Award Grade"}
                            </button>
                          </div>
                        </div>

                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Already Graded history */}
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-slate-400 block mb-4 pt-6">
                Past Graded Evaluations History ({gradedSubmissions.length})
              </span>
              <div className="space-y-4">
                {gradedSubmissions.map((sItem) => {
                  const sUser = userMap[sItem.userId];
                  return (
                    <div key={sItem.id} className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-3">
                        <img src={sUser?.avatar} alt={sUser?.name} className="h-8 w-8 rounded-full" />
                        <div>
                          <span className="font-extrabold text-slate-900 dark:text-white block">{sUser?.name || "Student"}</span>
                          <span className="text-[10px] text-slate-400">Awarded Score: <span className="text-emerald-500 font-bold">{sItem.score}/100</span></span>
                        </div>
                      </div>
                      <span className="max-w-md truncate italic text-slate-500">&ldquo;{sItem.feedback}&rdquo;</span>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

        </div>
      )}

      {/* TAB 4: BROADCAST ANNOUNCEMENTS */}
      {activeTab === "announcements" && (
        <form onSubmit={handleBroadcastSubmit} className="max-w-3xl mx-auto rounded-3xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 p-8 sm:p-12 shadow-xl space-y-6">
          
          <div>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
              <MessageSquare className="h-6 w-6 text-indigo-500" /> Broadcast Class Announcement
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">Send priority push updates and new supplemental module notes to all enrolled students.</p>
          </div>

          {broadSuccess && (
            <div className="p-4 rounded-2xl bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 text-xs font-black flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5" /> Broadcast announcement transmitted to all learners successfully!
            </div>
          )}

          <div>
            <label className="block text-xs font-black uppercase text-slate-700 dark:text-slate-300 mb-2">Select Target Course Community</label>
            <select
              value={annCourseId}
              onChange={(e) => setAnnCourseId(Number(e.target.value))}
              className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
            >
              {myCourses.map((mc) => (
                <option key={mc.id} value={mc.id}>{mc.title}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-black uppercase text-slate-700 dark:text-slate-300 mb-2">Announcement Subject Title</label>
            <input
              type="text"
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="🔥 Live Deep Dive Webinar Tonight @ 7 PM UTC!"
              className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-bold dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-black uppercase text-slate-700 dark:text-slate-300 mb-2">Detailed Announcement Message</label>
            <textarea
              rows={5}
              value={annContent}
              onChange={(e) => setAnnContent(e.target.value)}
              placeholder="Hey team! Bring your React 19 server actions source code. We will be conducting a real-time collaborative refactoring session..."
              className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-medium dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed"
              required
            ></textarea>
          </div>

          <button
            type="submit"
            disabled={isBroadcasting}
            className="w-full py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-600/25 transition-all focus:outline-none disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <Send className="h-4 w-4" /> {isBroadcasting ? "Transmitting over WebSockets..." : "Transmit Broadcast Announcement"}
          </button>

        </form>
      )}

    </div>
  );
}
