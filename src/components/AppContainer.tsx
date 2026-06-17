"use client";

import React, { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import CourseCatalog from "@/components/CourseCatalog";
import CourseDetailModal from "@/components/CourseDetailModal";
import ClassroomView from "@/components/ClassroomView";
import StudentDashboard from "@/components/StudentDashboard";
import InstructorDashboard from "@/components/InstructorDashboard";
import AdminDashboard from "@/components/AdminDashboard";
import LiveWebinarsView from "@/components/LiveWebinarsView";
import CalendarView from "@/components/CalendarView";
import AuthModal from "@/components/AuthModal";
import AIAssistantWidget from "@/components/AIAssistantWidget";
import ExamCenter from "@/components/ExamCenter";
import MCQExamView from "@/components/MCQExamView";
import type { ExamSubmitPayload } from "@/components/MCQExamView";
import ExamResultsDashboard from "@/components/ExamResultsDashboard";

import {
  enrollInCourseAction,
  toggleLessonCompleteAction,
  submitQuizAction,
  submitAssignmentAction,
  gradeSubmissionAction,
  saveStudyNoteAction,
  postDiscussionAction,
  postAnnouncementAction,
  createCourseAction,
  addReviewAction,
  updateUserStatusAction,
  registerMockUserAction,
  submitExamAttemptAction,
  createExamAction,
  deleteExamAction,
  logoutUserAction,
  loginDemoUserAction,
  updateUserAvatarAction,
  createInstructorAction
} from "@/app/actions";

interface AppContainerProps {
  initialData: any;
  initialUser: any;
}

export default function AppContainer({ initialData, initialUser }: AppContainerProps) {
  // App state
  const [platformData, setPlatformData] = useState(initialData);
  
  // Selected user demo persona
  const [currentUser, setCurrentUser] = useState<any>(initialUser);

  // Active Main Navigation tab
  // 'catalog' | 'detail' | 'classroom' | 'student_dashboard' | 'instructor_dashboard' | 'admin_dashboard' | 'live' | 'calendar'
  const [activeTab, setActiveTab] = useState<string>(
    initialUser
      ? initialUser.role === "admin"
        ? "admin_dashboard"
        : initialUser.role === "instructor"
        ? "instructor_dashboard"
        : "student_dashboard"
      : "catalog"
  );
  
  // Specific inspect states
  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  
  // Exam states
  const [selectedExam, setSelectedExam] = useState<any>(null);
  const [selectedExamResultId, setSelectedExamResultId] = useState<number | null>(null);

  // UI toggles
  const [theme, setTheme] = useState<string>("light");
  const [language, setLanguage] = useState<string>("en");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);

  // Apply dark mode class to HTML element
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  // Navigate handler
  const handleNavigate = (tab: string) => {
    if (!currentUser) {
      if (tab !== "catalog" && tab !== "detail") {
        setShowAuthModal(true);
        return;
      }
    } else {
      // Role checking
      if (tab === "admin_dashboard" && currentUser.role !== "admin") {
        return;
      }
      if (tab === "instructor_dashboard" && currentUser.role !== "instructor") {
        return;
      }
      if (tab === "student_dashboard" && currentUser.role !== "student") {
        return;
      }
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Logout handler
  const handleLogout = async () => {
    await logoutUserAction();
    setCurrentUser(null);
    setActiveTab("catalog");
  };

  // Course select from catalog
  const handleSelectCourse = (course: any) => {
    setSelectedCourse(course);
    setActiveTab("detail");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Student Enrollment Action
  const handleEnrollInCourse = async (courseId: number) => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    await enrollInCourseAction(currentUser.id, courseId);
    // Optimistically add enrollment
    const newEnr = {
      id: Date.now(),
      userId: currentUser.id,
      courseId,
      progressPercent: 5,
      enrolledAt: new Date(),
    };
    setPlatformData((prev: any) => ({
      ...prev,
      enrollments: [...prev.enrollments, newEnr],
    }));
    setActiveTab("classroom");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Jump to actual learning studio
  const handleStartLearning = (courseOrId: any) => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    const cid = typeof courseOrId === "object" ? courseOrId?.id : courseOrId;
    const c = platformData.courses.find((item: any) => item.id === cid);
    if (c) setSelectedCourse(c);
    setActiveTab("classroom");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Add Course review
  const handlePostReview = async (courseId: number, rating: number, comment: string) => {
    if (!currentUser) {
      setShowAuthModal(true);
      return false;
    }
    await addReviewAction(courseId, currentUser.id, rating, comment);
    const newRev = {
      id: Date.now(),
      courseId,
      userId: currentUser.id,
      rating,
      comment,
      createdAt: new Date()
    };
    setPlatformData((prev: any) => ({
      ...prev,
      reviews: [newRev, ...prev.reviews]
    }));
    return true;
  };

  // Classroom Actions
  const handleToggleLessonComplete = async (lessonId: number, completed: boolean) => {
    if (!selectedCourse) return { success: false, percent: 0 };
    const res = await toggleLessonCompleteAction(currentUser.id, lessonId, selectedCourse.id, completed);
    // Update progress state
    setPlatformData((prev: any) => {
      const ex = prev.lessonProgress.find((item: any) => item.userId === currentUser.id && item.lessonId === lessonId);
      let nextProg = [...prev.lessonProgress];
      if (ex) {
        nextProg = nextProg.map((item: any) => item.id === ex.id ? { ...item, isCompleted: completed } : item);
      } else {
        nextProg.push({ id: Date.now(), userId: currentUser.id, lessonId, courseId: selectedCourse.id, isCompleted: completed });
      }

      // Also update enrollment percent
      const nextEnrs = prev.enrollments.map((enr: any) => {
        if (enr.userId === currentUser.id && enr.courseId === selectedCourse.id) {
          return { ...enr, progressPercent: res.percent };
        }
        return enr;
      });

      return { ...prev, lessonProgress: nextProg, enrollments: nextEnrs };
    });
    return res;
  };

  const handleSubmitQuiz = async (lessonId: number, score: number, passed: boolean) => {
    await submitQuizAction(currentUser.id, lessonId, score, passed);
    if (passed && score === 100) {
      // Check for Quiz Master badge
      const hasQMBadge = platformData.badges.some((b: any) => b.userId === currentUser.id && b.badgeName === "Quiz Master");
      if (!hasQMBadge) {
        const nb = { id: Date.now(), userId: currentUser.id, badgeName: "Quiz Master", icon: "Award", description: "Scored a flawless 100% on a challenging course quiz." };
        setPlatformData((prev: any) => ({ ...prev, badges: [nb, ...prev.badges] }));
      }
    }
    return true;
  };

  const handleSubmitAssignment = async (assignmentId: number, textSubmission: string, fileUrl?: string) => {
    await submitAssignmentAction(currentUser.id, assignmentId, textSubmission, fileUrl);
    const nSub = { id: Date.now(), assignmentId, userId: currentUser.id, textSubmission, fileUrl, status: "submitted" };
    setPlatformData((prev: any) => ({ ...prev, assignmentSubmissions: [...prev.assignmentSubmissions, nSub] }));
    return true;
  };

  const handleSaveNote = async (lessonId: number, notes: string) => {
    if (!selectedCourse) return false;
    await saveStudyNoteAction(currentUser.id, lessonId, selectedCourse.id, notes);
    setPlatformData((prev: any) => {
      const ex = prev.lessonProgress.find((item: any) => item.userId === currentUser.id && item.lessonId === lessonId);
      let nextProg = [...prev.lessonProgress];
      if (ex) {
        nextProg = nextProg.map((item: any) => item.id === ex.id ? { ...item, notes } : item);
      } else {
        nextProg.push({ id: Date.now(), userId: currentUser.id, lessonId, courseId: selectedCourse.id, notes });
      }
      return { ...prev, lessonProgress: nextProg };
    });
    return true;
  };

  const handlePostDiscussion = async (lessonId: number | null, title: string, content: string, parentId?: number) => {
    if (!selectedCourse) return false;
    await postDiscussionAction(selectedCourse.id, lessonId, currentUser.id, title, content, parentId);
    const nd = {
      id: Date.now(),
      courseId: selectedCourse.id,
      lessonId,
      userId: currentUser.id,
      title,
      content,
      parentId: parentId || null,
      createdAt: new Date()
    };
    setPlatformData((prev: any) => ({ ...prev, discussions: [nd, ...prev.discussions] }));
    return true;
  };

  // Instructor Actions
  const handleCreateCourse = async (courseData: any) => {
    const res = await createCourseAction(courseData);
    if (res?.course) {
      setPlatformData((prev: any) => ({ ...prev, courses: [res.course, ...prev.courses] }));
    }
    return true;
  };

  const handleGradeSubmission = async (submissionId: number, score: number, feedback: string) => {
    await gradeSubmissionAction(submissionId, score, feedback);
    setPlatformData((prev: any) => {
      const nSubs = prev.assignmentSubmissions.map((s: any) => s.id === submissionId ? { ...s, status: "graded", score, feedback } : s);
      return { ...prev, assignmentSubmissions: nSubs };
    });
    return true;
  };

  const handlePostAnnouncement = async (courseId: number, title: string, content: string) => {
    await postAnnouncementAction(courseId, currentUser.id, title, content);
    const na = { id: Date.now(), courseId, instructorId: currentUser.id, title, content, createdAt: new Date() };
    setPlatformData((prev: any) => ({ ...prev, announcements: [na, ...prev.announcements] }));
    return true;
  };

  // Admin Actions
  const handleToggleUserStatus = async (userId: number, nextStatus: string) => {
    await updateUserStatusAction(userId, nextStatus);
    setPlatformData((prev: any) => ({
      ...prev,
      users: prev.users.map((u: any) => u.id === userId ? { ...u, status: nextStatus } : u)
    }));
    return true;
  };

  const handleCreateInstructor = async (name: string, email: string, passwordPlain: string) => {
    const res = await createInstructorAction(name, email, passwordPlain);
    if (res?.success && res.user) {
      setPlatformData((prev: any) => ({
        ...prev,
        users: [...prev.users, res.user]
      }));
      return true;
    }
    return false;
  };

  // ========= EXAM HANDLERS =========
  const handleCreateExam = async (examData: any) => {
    const res = await createExamAction(examData);
    if (res?.exam) {
      setPlatformData((prev: any) => ({ ...prev, exams: [res.exam, ...prev.exams] }));
    }
    return true;
  };

  const handleDeleteExam = async (examId: number) => {
    await deleteExamAction(examId);
    setPlatformData((prev: any) => ({
      ...prev,
      exams: prev.exams.filter((e: any) => e.id !== examId),
      examAttempts: prev.examAttempts.filter((a: any) => a.examId !== examId),
    }));
    return true;
  };

  const handleUpdateAvatar = async (avatarUrl: string) => {
    if (!currentUser) return;
    await updateUserAvatarAction(currentUser.id, avatarUrl);
    setCurrentUser((prev: any) => ({ ...prev, avatar: avatarUrl }));
    setPlatformData((prev: any) => ({
      ...prev,
      users: prev.users.map((u: any) => u.id === currentUser.id ? { ...u, avatar: avatarUrl } : u)
    }));
  };

  const handleStartExam = (exam: any) => {
    setSelectedExam(exam);
    setActiveTab("exam_take");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmitExam = async (payload: ExamSubmitPayload) => {
    const res = await submitExamAttemptAction({
      examId: payload.examId,
      userId: currentUser.id,
      answers: payload.answers,
      score: payload.score,
      totalMarks: payload.totalMarks,
      percentage: payload.percentage,
      passed: payload.passed,
      timeTakenSecs: payload.timeTakenSecs,
      startedAt: payload.startedAt,
      grade: payload.grade,
    });
    if (res?.attempt) {
      setPlatformData((prev: any) => ({
        ...prev,
        examAttempts: [res.attempt, ...prev.examAttempts],
      }));
    }
    return true;
  };

  const handleViewExamResults = (examId: number) => {
    setSelectedExamResultId(examId);
    // Find the exam object
    const examObj = platformData.exams.find((e: any) => e.id === examId);
    if (examObj) setSelectedExam(examObj);
    setActiveTab("exam_results");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleRetakeExam = () => {
    if (selectedExam) {
      setActiveTab("exam_take");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Check enrollment status for detail modal
  const isCurrentlyEnrolled = selectedCourse && currentUser ? platformData.enrollments.some((e: any) => e.userId === currentUser.id && e.courseId === selectedCourse.id) : false;

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white font-sans transition-colors duration-200 ${
      activeTab === "classroom" ? "bg-slate-900" : ""
    }`}>
      
      {/* Dynamic Navbar (Hidden if inside Classroom studio or exam to maximize focus area) */}
      {activeTab !== "classroom" && activeTab !== "exam_take" && (
        <Navbar
          users={platformData.users}
          currentUser={currentUser}
          onSelectUser={async (u) => {
            await loginDemoUserAction(u.id);
            setCurrentUser(u);
            // Automatically jump to appropriate dashboard if switching persona
            if (u.role === "admin") setActiveTab("admin_dashboard");
            else if (u.role === "instructor") setActiveTab("instructor_dashboard");
            else setActiveTab("student_dashboard");
          }}
          notifications={currentUser ? platformData.notifications.filter((n: any) => n.userId === currentUser.id) : []}
          theme={theme}
          onToggleTheme={() => setTheme(theme === "light" ? "dark" : "light")}
          language={language}
          onChangeLanguage={setLanguage}
          searchQuery={searchQuery}
          onSearchChange={(q) => {
            setSearchQuery(q);
            if (activeTab !== "catalog") setActiveTab("catalog");
          }}
          onOpenAuthModal={() => setShowAuthModal(true)}
          activeTab={activeTab}
          onNavigate={handleNavigate}
          onLogout={handleLogout}
        />
      )}

      {/* VIEW 1: COURSE EXPLORE & CATALOG */}
      {activeTab === "catalog" && (
        <CourseCatalog
          courses={platformData.courses}
          instructors={platformData.users.filter((u: any) => u.role === "instructor" || u.role === "admin")}
          reviews={platformData.reviews}
          onSelectCourse={handleSelectCourse}
          searchQuery={searchQuery}
        />
      )}

      {/* VIEW 2: COURSE DETAILED SYLLABUS INSPECTION */}
      {activeTab === "detail" && selectedCourse && (
        <CourseDetailModal
          course={selectedCourse}
          modules={platformData.modules}
          lessons={platformData.lessons}
          instructor={platformData.users.find((u: any) => u.id === selectedCourse.instructorId) || platformData.users[0]}
          reviews={platformData.reviews}
          allUsers={platformData.users}
          isEnrolled={isCurrentlyEnrolled}
          onEnroll={handleEnrollInCourse}
          onStartLearning={handleStartLearning}
          onBack={() => handleNavigate("catalog")}
          onPostReview={handlePostReview}
        />
      )}

      {/* VIEW 3: ACTIVE CLASSROOM MULTIMEDIA STUDIO */}
      {activeTab === "classroom" && selectedCourse && (
        <ClassroomView
          course={selectedCourse}
          modules={platformData.modules}
          lessons={platformData.lessons}
          quizzes={platformData.quizzes}
          assignments={platformData.assignments}
          progress={platformData.lessonProgress}
          discussions={platformData.discussions}
          allUsers={platformData.users}
          currentUser={currentUser}
          onToggleComplete={handleToggleLessonComplete}
          onSubmitQuiz={handleSubmitQuiz}
          onSubmitAssignment={handleSubmitAssignment}
          onSaveNote={handleSaveNote}
          onPostDiscussion={handlePostDiscussion}
          onBack={() => handleNavigate("student_dashboard")}
          onNavigateToCertificates={() => handleNavigate("student_dashboard")}
        />
      )}

      {/* VIEW 4: STUDENT DASHBOARD */}
      {activeTab === "student_dashboard" && currentUser?.role === "student" && (
        <StudentDashboard
          currentUser={currentUser}
          courses={platformData.courses}
          enrollments={platformData.enrollments}
          assignments={platformData.assignments}
          submissions={platformData.assignmentSubmissions}
          certificates={platformData.certificates}
          badges={platformData.badges}
          exams={platformData.exams || []}
          examAttempts={platformData.examAttempts || []}
          onSelectCourse={handleSelectCourse}
          onResumeCourse={handleStartLearning}
          onStartExam={handleStartExam}
          onViewExamResults={handleViewExamResults}
          onUpdateAvatar={handleUpdateAvatar}
          language={language}
        />
      )}

      {/* VIEW 5: INSTRUCTOR DASHBOARD STUDIO */}
      {activeTab === "instructor_dashboard" && currentUser?.role === "instructor" && (
        <InstructorDashboard
          currentUser={currentUser}
          courses={platformData.courses}
          enrollments={platformData.enrollments}
          submissions={platformData.assignmentSubmissions}
          assignments={platformData.assignments}
          discussions={platformData.discussions}
          allUsers={platformData.users}
          onCreateCourse={handleCreateCourse}
          onGradeSubmission={handleGradeSubmission}
          onPostAnnouncement={handlePostAnnouncement}
        />
      )}

      {/* VIEW 6: ADMIN PLATFORM EXECUTIVE DASHBOARD */}
      {activeTab === "admin_dashboard" && currentUser?.role === "admin" && (
        <AdminDashboard
          users={platformData.users}
          courses={platformData.courses}
          enrollments={platformData.enrollments}
          exams={platformData.exams || []}
          examAttempts={platformData.examAttempts || []}
          onToggleUserStatus={handleToggleUserStatus}
          onCreateExam={handleCreateExam}
          onDeleteExam={handleDeleteExam}
          onCreateInstructor={handleCreateInstructor}
        />
      )}

      {/* VIEW 7: INTERACTIVE WEBRTC LIVE WEBINARS STUDIO */}
      {activeTab === "live" && currentUser && (
        <LiveWebinarsView
          liveClasses={platformData.liveClasses}
          currentUser={currentUser}
          allUsers={platformData.users}
          onBack={() => handleNavigate("catalog")}
        />
      )}

      {/* VIEW 8: ACADEMIC CALENDAR SYSTEM */}
      {activeTab === "calendar" && (
        <CalendarView
          assignments={platformData.assignments}
          liveClasses={platformData.liveClasses}
        />
      )}

      {/* VIEW 9: EXAM CENTER — browse available exams */}
      {activeTab === "exams" && currentUser && (
        <ExamCenter
          exams={platformData.exams || []}
          courses={platformData.courses}
          attempts={platformData.examAttempts || []}
          currentUserId={currentUser.id}
          onStartExam={handleStartExam}
          onViewResults={handleViewExamResults}
        />
      )}

      {/* VIEW 10: TAKE MCQ EXAM */}
      {activeTab === "exam_take" && selectedExam && currentUser && (
        <MCQExamView
          exam={selectedExam}
          course={platformData.courses.find((c: any) => c.id === selectedExam.courseId) || { id: 0, title: "", thumbnail: "", category: "" }}
          previousAttempts={(platformData.examAttempts || []).filter(
            (a: any) => a.examId === selectedExam.id && a.userId === currentUser.id
          )}
          onSubmitExam={handleSubmitExam}
          onViewResults={handleViewExamResults}
          onBack={() => handleNavigate("exams")}
        />
      )}

      {/* VIEW 11: EXAM RESULTS DASHBOARD */}
      {activeTab === "exam_results" && selectedExam && currentUser && (() => {
        const userAttemptsForExam = (platformData.examAttempts || []).filter(
          (a: any) => a.examId === selectedExam.id && a.userId === currentUser.id
        );
        const latestAttempt = userAttemptsForExam.length > 0
          ? [...userAttemptsForExam].sort((a: any, b: any) => new Date(b.completedAt || 0).getTime() - new Date(a.completedAt || 0).getTime())[0]
          : null;
        if (!latestAttempt) return null;

        return (
          <ExamResultsDashboard
            exam={selectedExam}
            attempt={latestAttempt}
            allAttempts={userAttemptsForExam}
            course={platformData.courses.find((c: any) => c.id === selectedExam.courseId) || { id: 0, title: "", category: "" }}
            onRetakeExam={handleRetakeExam}
            onBack={() => handleNavigate("exams")}
          />
        );
      })()}

      {/* FLOATING AI STUDY ASSISTANT TUTOR WIDGET */}
      {activeTab !== "classroom" && activeTab !== "exam_take" && currentUser && (
        <AIAssistantWidget currentUser={currentUser} />
      )}

      {/* AUTHENTICATION & SECURE OTP MODAL */}
      {showAuthModal && (
        <AuthModal
          onClose={() => setShowAuthModal(false)}
          onLoginSuccess={(usr) => {
            setCurrentUser(usr);
            setPlatformData((prev: any) => {
              if (prev.users.some((u: any) => u.id === usr.id)) return prev;
              return { ...prev, users: [...prev.users, usr] };
            });
            if (usr.role === "admin") setActiveTab("admin_dashboard");
            else if (usr.role === "instructor") setActiveTab("instructor_dashboard");
            else setActiveTab("student_dashboard");
          }}
          existingUsers={platformData.users}
        />
      )}

    </div>
  );
}
