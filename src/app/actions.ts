"use server";

import { db } from "@/db";
import {
  users, courses, modules, lessons, quizzes, assignments,
  enrollments, lessonProgress, bookmarks, assignmentSubmissions,
  certificates, reviews, announcements, discussions, notifications, liveClasses, badges,
  exams, examAttempts
} from "@/db/schema";
import type { ExamAnswerRecord } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { cookies } from "next/headers";
import { hashPassword, signSessionToken, verifySessionToken } from "@/db/auth-utils";

// 🚀 Fetch Complete Platform Data
export async function getPlatformData() {
  const allUsers = await db.select().from(users).orderBy(users.id);
  const allCourses = await db.select().from(courses).orderBy(desc(courses.createdAt));
  const allModules = await db.select().from(modules).orderBy(modules.orderIndex);
  const allLessons = await db.select().from(lessons).orderBy(lessons.orderIndex);
  const allQuizzes = await db.select().from(quizzes);
  const allAssignments = await db.select().from(assignments);
  const allEnrollments = await db.select().from(enrollments);
  const allProgress = await db.select().from(lessonProgress);
  const allBookmarks = await db.select().from(bookmarks);
  const allSubmissions = await db.select().from(assignmentSubmissions);
  const allCertificates = await db.select().from(certificates);
  const allReviews = await db.select().from(reviews).orderBy(desc(reviews.createdAt));
  const allAnnouncements = await db.select().from(announcements).orderBy(desc(announcements.createdAt));
  const allDiscussions = await db.select().from(discussions).orderBy(desc(discussions.createdAt));
  const allNotifications = await db.select().from(notifications).orderBy(desc(notifications.createdAt));
  const allLiveClasses = await db.select().from(liveClasses);
  const allBadges = await db.select().from(badges).orderBy(desc(badges.earnedAt));
  const allExams = await db.select().from(exams).orderBy(desc(exams.createdAt));
  const allExamAttempts = await db.select().from(examAttempts).orderBy(desc(examAttempts.completedAt));

  return {
    users: allUsers,
    courses: allCourses,
    modules: allModules,
    lessons: allLessons,
    quizzes: allQuizzes,
    assignments: allAssignments,
    enrollments: allEnrollments,
    lessonProgress: allProgress,
    bookmarks: allBookmarks,
    assignmentSubmissions: allSubmissions,
    certificates: allCertificates,
    reviews: allReviews,
    announcements: allAnnouncements,
    discussions: allDiscussions,
    notifications: allNotifications,
    liveClasses: allLiveClasses,
    badges: allBadges,
    exams: allExams,
    examAttempts: allExamAttempts,
  };
}

// 🎓 Enroll in a Course
export async function enrollInCourseAction(userId: number, courseId: number) {
  // Check if already enrolled
  const existing = await db
    .select()
    .from(enrollments)
    .where(and(eq(enrollments.userId, userId), eq(enrollments.courseId, courseId)));

  if (existing.length > 0) return { success: true };

  await db.insert(enrollments).values({
    userId,
    courseId,
    progressPercent: 5,
  });

  // Get course title
  const [course] = await db.select().from(courses).where(eq(courses.id, courseId));

  // Add Notification
  await db.insert(notifications).values({
    userId,
    title: "🎓 Successfully Enrolled!",
    message: `You are now enrolled in "${course?.title || 'Course'}". Happy learning!`,
    type: "enrollment",
  });

  return { success: true };
}

// 🎓 Mark Lesson as Complete
export async function toggleLessonCompleteAction(userId: number, lessonId: number, courseId: number, completed: boolean) {
  const existing = await db
    .select()
    .from(lessonProgress)
    .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.lessonId, lessonId)));

  if (existing.length > 0) {
    await db
      .update(lessonProgress)
      .set({ isCompleted: completed, completedAt: completed ? new Date() : null })
      .where(eq(lessonProgress.id, existing[0].id));
  } else {
    await db.insert(lessonProgress).values({
      userId,
      lessonId,
      courseId,
      isCompleted: completed,
      completedAt: completed ? new Date() : null,
    });
  }

  // Recalculate progress percent for this course
  const courseLessons = await db.select().from(lessons).where(eq(lessons.courseId, courseId));
  const userCompleted = await db
    .select()
    .from(lessonProgress)
    .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.courseId, courseId), eq(lessonProgress.isCompleted, true)));

  const percent = courseLessons.length > 0 ? Math.round((userCompleted.length / courseLessons.length) * 100) : 100;

  await db
    .update(enrollments)
    .set({ progressPercent: percent, completedAt: percent === 100 ? new Date() : null })
    .where(and(eq(enrollments.userId, userId), eq(enrollments.courseId, courseId)));

  // If 100%, check if certificate exists
  if (percent === 100) {
    const exCert = await db
      .select()
      .from(certificates)
      .where(and(eq(certificates.userId, userId), eq(certificates.courseId, courseId)));

    if (exCert.length === 0) {
      const randomId = "CERT-2026-" + Math.floor(1000 + Math.random() * 9000);
      await db.insert(certificates).values({
        certificateId: randomId,
        userId,
        courseId,
        gradeSummary: "Completed with Excellence",
      });

      await db.insert(notifications).values({
        userId,
        title: "🏆 New Certificate Unlocked!",
        message: `Congratulations! You unlocked your official verified certificate for completing the course!`,
        type: "system",
      });
    }
  }

  return { success: true, percent };
}

// 📝 Submit Quiz Score
export async function submitQuizAction(userId: number, lessonId: number, score: number, passed: boolean) {
  if (passed && score === 100) {
    // Check if user has Quiz Master badge
    const existingBadge = await db
      .select()
      .from(badges)
      .where(and(eq(badges.userId, userId), eq(badges.badgeName, "Quiz Master")));

    if (existingBadge.length === 0) {
      await db.insert(badges).values({
        userId,
        badgeName: "Quiz Master",
        icon: "Award",
        description: "Scored a flawless 100% on a challenging course quiz.",
      });

      await db.insert(notifications).values({
        userId,
        title: "🏅 Achievement Unlocked!",
        message: 'You earned the "Quiz Master" badge for a perfect 100% quiz score!',
        type: "system",
      });
    }
  }
  return { success: true };
}

// 📝 Submit Assignment
export async function submitAssignmentAction(userId: number, assignmentId: number, textSubmission: string, fileUrl?: string) {
  await db.insert(assignmentSubmissions).values({
    userId,
    assignmentId,
    textSubmission,
    fileUrl,
    status: "submitted",
  });

  await db.insert(notifications).values({
    userId,
    title: "📝 Assignment Submitted",
    message: "Your assignment submission was successfully received and is awaiting review.",
    type: "system",
  });

  return { success: true };
}

// 📝 Grade Assignment Submission (Instructor / Admin)
export async function gradeSubmissionAction(submissionId: number, score: number, feedback: string) {
  const [sub] = await db
    .update(assignmentSubmissions)
    .set({ status: "graded", score, feedback })
    .where(eq(assignmentSubmissions.id, submissionId))
    .returning();

  if (sub) {
    await db.insert(notifications).values({
      userId: sub.userId,
      title: "✅ Assignment Graded",
      message: `Your assignment submission received a grade of ${score}/100. Check feedback!`,
      type: "grade",
    });
  }

  return { success: true };
}

// 💬 Add Discussion / Lesson Comment
export async function postDiscussionAction(courseId: number, lessonId: number | null, userId: number, title: string, content: string, parentId?: number) {
  await db.insert(discussions).values({
    courseId,
    lessonId: lessonId || null,
    userId,
    title,
    content,
    parentId: parentId || null,
  });

  return { success: true };
}

// 📌 Save Bookmark & Study Notes
export async function saveStudyNoteAction(userId: number, lessonId: number, courseId: number, notes: string) {
  const existing = await db
    .select()
    .from(lessonProgress)
    .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.lessonId, lessonId)));

  if (existing.length > 0) {
    await db.update(lessonProgress).set({ notes }).where(eq(lessonProgress.id, existing[0].id));
  } else {
    await db.insert(lessonProgress).values({
      userId,
      lessonId,
      courseId,
      notes,
    });
  }

  return { success: true };
}

// 📢 Post Announcement (Instructor / Admin)
export async function postAnnouncementAction(courseId: number, instructorId: number, title: string, content: string) {
  await db.insert(announcements).values({
    courseId,
    instructorId,
    title,
    content,
  });

  return { success: true };
}

// 📚 Create New Course (Instructor / Admin)
export async function createCourseAction(data: {
  title: string;
  slug: string;
  description: string;
  category: string;
  level: string;
  price: number;
  thumbnail: string;
  instructorId: number;
  prerequisites: string;
  tags: string[];
}) {
  const [newCourse] = await db.insert(courses).values({
    ...data,
    isPublished: true,
  }).returning();

  return { success: true, course: newCourse };
}

// ⭐ Add Review
export async function addReviewAction(courseId: number, userId: number, rating: number, comment: string) {
  await db.insert(reviews).values({
    courseId,
    userId,
    rating,
    comment,
  });

  return { success: true };
}

// 👤 Update User Status (Admin)
export async function updateUserStatusAction(userId: number, status: string) {
  await db.update(users).set({ status }).where(eq(users.id, userId));
  return { success: true };
}

// 👤 User Verification Mock & Registration
export async function registerMockUserAction(name: string, email: string) {
  const ex = await db.select().from(users).where(eq(users.email, email));
  if (ex.length > 0) return { success: true, user: ex[0] };

  const [newUser] = await db.insert(users).values({
    name,
    email,
    role: "student",
    passwordHash: "mock_password_hash",
    isVerified: true,
    title: "Registered Student",
  }).returning();

  await db.insert(badges).values({
    userId: newUser.id,
    badgeName: "First Login",
    icon: "Zap",
    description: "Successfully registered on AyushLMS.",
  });

  return { success: true, user: newUser };
}

// 📝 Create MCQ Exam (Admin / Instructor)
export async function createExamAction(data: {
  courseId: number;
  title: string;
  description: string;
  timeLimitMins: number;
  passingPercent: number;
  totalMarks: number;
  questions: { id: string; question: string; options: string[]; correctIndex: number; explanation: string; points: number; difficulty: string; topic: string }[];
  shuffleQuestions: boolean;
  maxAttempts: number;
}) {
  const [newExam] = await db.insert(exams).values({
    courseId: data.courseId,
    title: data.title,
    description: data.description,
    timeLimitMins: data.timeLimitMins,
    passingPercent: data.passingPercent,
    totalMarks: data.totalMarks,
    questions: data.questions as any,
    shuffleQuestions: data.shuffleQuestions,
    maxAttempts: data.maxAttempts,
    isPublished: true,
  }).returning();

  return { success: true, exam: newExam };
}

// 📝 Delete Exam (Admin / Instructor)
export async function deleteExamAction(examId: number) {
  await db.delete(exams).where(eq(exams.id, examId));
  return { success: true };
}

// 📝 Submit MCQ Exam Attempt
export async function submitExamAttemptAction(data: {
  examId: number;
  userId: number;
  answers: ExamAnswerRecord[];
  score: number;
  totalMarks: number;
  percentage: number;
  passed: boolean;
  timeTakenSecs: number;
  startedAt: Date;
  grade: string;
}) {
  const [attempt] = await db.insert(examAttempts).values({
    examId: data.examId,
    userId: data.userId,
    answers: data.answers,
    score: data.score,
    totalMarks: data.totalMarks,
    percentage: data.percentage,
    passed: data.passed,
    timeTakenSecs: data.timeTakenSecs,
    startedAt: data.startedAt,
    grade: data.grade,
  }).returning();

  // Award badge for passing
  if (data.passed) {
    const existingBadge = await db
      .select()
      .from(badges)
      .where(and(eq(badges.userId, data.userId), eq(badges.badgeName, "Exam Champion")));

    if (existingBadge.length === 0) {
      await db.insert(badges).values({
        userId: data.userId,
        badgeName: "Exam Champion",
        icon: "Award",
        description: "Successfully passed a comprehensive MCQ certification exam.",
      });
    }
  }

  // Perfect score badge
  if (data.percentage === 100) {
    const existingPerfect = await db
      .select()
      .from(badges)
      .where(and(eq(badges.userId, data.userId), eq(badges.badgeName, "Perfect Score")));

    if (existingPerfect.length === 0) {
      await db.insert(badges).values({
        userId: data.userId,
        badgeName: "Perfect Score",
        icon: "Trophy",
        description: "Achieved a flawless 100% on a certification exam!",
      });
    }
  }

  // Notification
  await db.insert(notifications).values({
    userId: data.userId,
    title: data.passed ? "🎉 Exam Passed!" : "📋 Exam Completed",
    message: `You scored ${data.percentage.toFixed(0)}% (Grade: ${data.grade}) on the exam. ${data.passed ? "Congratulations!" : "Review your results and try again."}`,
    type: "system",
  });

  return { success: true, attempt };
}

// 👤 Log In Action
export async function loginUserAction(email: string, password: string) {
  const [user] = await db.select().from(users).where(eq(users.email, email));
  if (!user) {
    return { success: false, error: "Invalid email or password" };
  }

  // If the seeded user has 'admin' / 'instructor' / 'student' password (which we hash)
  // or a custom registered password
  const expectedHash = hashPassword(password);
  if (user.passwordHash !== expectedHash) {
    return { success: false, error: "Invalid email or password" };
  }

  const cookieStore = await cookies();
  cookieStore.set("nexus_session", signSessionToken(String(user.id)), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 1 week
  });

  return { success: true, user };
}

// 👤 Register User Action (Direct login, no OTP)
export async function registerUserAction(name: string, email: string, passwordHash: string, role: string) {
  const ex = await db.select().from(users).where(eq(users.email, email));
  if (ex.length > 0) {
    return { success: false, error: "Email already registered" };
  }

  let userRole = "student";
  let userTitle = "Student";
  let userAvatar = "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=250&q=80";

  if (role === "admin") {
    userRole = "admin";
    userTitle = "Platform Administrator";
    userAvatar = "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=250&q=80";
  } else if (role === "instructor") {
    userRole = "instructor";
    userTitle = "Lead Instructor";
    userAvatar = "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=250&q=80";
  }

  const [newUser] = await db.insert(users).values({
    name,
    email,
    role: userRole,
    passwordHash: hashPassword(passwordHash),
    isVerified: true,
    title: userTitle,
    avatar: userAvatar,
  }).returning();

  await db.insert(badges).values({
    userId: newUser.id,
    badgeName: "First Login",
    icon: "Zap",
    description: "Successfully registered on AyushLMS.",
  });

  return { success: true, user: newUser };
}

// 👤 Create Instructor Action (Admin only)
export async function createInstructorAction(name: string, email: string, passwordPlain: string) {
  const ex = await db.select().from(users).where(eq(users.email, email));
  if (ex.length > 0) {
    return { success: false, error: "Email already registered" };
  }

  const [newInstructor] = await db.insert(users).values({
    name,
    email,
    role: "instructor",
    passwordHash: hashPassword(passwordPlain),
    isVerified: true,
    title: "Lead Instructor",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=250&q=80",
    status: "active",
  }).returning();

  return { success: true, user: newInstructor };
}

// 👤 Log Out Action
export async function logoutUserAction() {
  const cookieStore = await cookies();
  cookieStore.delete("nexus_session");
  return { success: true };
}

// 👤 Get Current User Action
export async function getCurrentUserAction() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("nexus_session")?.value;
    if (!token) return null;

    const userIdStr = verifySessionToken(token);
    if (!userIdStr) return null;

    const userId = parseInt(userIdStr, 10);
    if (isNaN(userId)) return null;

    const [user] = await db.select().from(users).where(eq(users.id, userId));
    return user || null;
  } catch (error) {
    console.error("Error in getCurrentUserAction:", error);
    return null;
  }
}

// 👤 Log In Demo User Action
export async function loginDemoUserAction(userId: number) {
  const [user] = await db.select().from(users).where(eq(users.id, userId));
  if (!user) {
    return { success: false, error: "Demo user not found" };
  }

  const cookieStore = await cookies();
  cookieStore.set("nexus_session", signSessionToken(String(user.id)), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return { success: true, user };
}

// 👤 Update User Avatar
export async function updateUserAvatarAction(userId: number, avatarUrl: string) {
  await db.update(users).set({ avatar: avatarUrl }).where(eq(users.id, userId));
  return { success: true };
}


