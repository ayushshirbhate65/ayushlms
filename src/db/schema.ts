import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

// 👤 Users Table
export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  role: text('role').notNull().default('student'), // 'admin' | 'instructor' | 'student'
  avatar: text('avatar').notNull().default('https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80'),
  passwordHash: text('password_hash').notNull(),
  isVerified: integer('is_verified', { mode: 'boolean' }).default(true),
  status: text('status').default('active'), // 'active' | 'inactive'
  bio: text('bio').default('Enthusiastic lifelong learner passionate about mastering new technologies.'),
  title: text('title').default('Student / Tech Enthusiast'),
  language: text('language').default('en'), // 'en' | 'es' | 'fr' | 'de'
  theme: text('theme').default('light'), // 'light' | 'dark'
  streakDays: integer('streak_days').default(3),
  lastActive: integer('last_active', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`),
  studyGoalMins: integer('study_goal_mins').default(45),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`),
});

// 📚 Courses Table
export const courses = sqliteTable('courses', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description').notNull(),
  category: text('category').notNull().default('Web Development'), // 'Web Development' | 'Data Science' | 'Design' | 'Business' | 'AI & ML'
  level: text('level').notNull().default('Beginner'), // 'Beginner' | 'Intermediate' | 'Advanced'
  price: real('price').notNull().default(0), // 0 means Free
  thumbnail: text('thumbnail').notNull(),
  instructorId: integer('instructor_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  isPublished: integer('is_published', { mode: 'boolean' }).default(true),
  prerequisites: text('prerequisites'),
  tags: text('tags', { mode: 'json' }).$type<string[]>().default(sql`'[]'`),
  durationHours: real('duration_hours').default(10),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`),
});

// 📚 Modules (Chapters)
export const modules = sqliteTable('modules', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  courseId: integer('course_id').notNull().references(() => courses.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  description: text('description'),
  orderIndex: integer('order_index').notNull().default(0),
});

// 🎥 Lessons Table
export const lessons = sqliteTable('lessons', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  moduleId: integer('module_id').notNull().references(() => modules.id, { onDelete: 'cascade' }),
  courseId: integer('course_id').notNull().references(() => courses.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  orderIndex: integer('order_index').notNull().default(0),
  type: text('type').notNull().default('video'), // 'video' | 'pdf' | 'text' | 'quiz' | 'assignment'
  content: text('content'), // lesson notes or rich text description
  videoUrl: text('video_url'), // embed link or direct MP4
  pdfUrl: text('pdf_url'), // downloadable PDF reference
  isPreview: integer('is_preview', { mode: 'boolean' }).default(false),
  durationMins: integer('duration_mins').default(15),
  dripDays: integer('drip_days').default(0), // Days required after enrollment to unlock
});

// 📝 Quizzes Table
export interface QuizQuestion {
  id: string;
  question: string;
  type: 'mcq' | 'tf' | 'blanks';
  options?: string[];
  correctAnswer: string | number;
  points: number;
}

export const quizzes = sqliteTable('quizzes', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  lessonId: integer('lesson_id').notNull().references(() => lessons.id, { onDelete: 'cascade' }),
  questions: text('questions', { mode: 'json' }).$type<QuizQuestion[]>().notNull(),
  passingScore: integer('passing_score').default(70),
});

// 📝 Assignments Table
export const assignments = sqliteTable('assignments', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  lessonId: integer('lesson_id').notNull().references(() => lessons.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  description: text('description').notNull(),
  maxScore: integer('max_score').default(100),
  deadline: integer('deadline', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`),
});

// 🎓 Enrollments Table
export const enrollments = sqliteTable('enrollments', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  courseId: integer('courseId').notNull().references(() => courses.id, { onDelete: 'cascade' }),
  enrolledAt: integer('enrolled_at', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`),
  progressPercent: integer('progress_percent').default(0),
  completedAt: integer('completed_at', { mode: 'timestamp' }),
});

// 🎓 Lesson Progress Table
export const lessonProgress = sqliteTable('lesson_progress', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  lessonId: integer('lesson_id').notNull().references(() => lessons.id, { onDelete: 'cascade' }),
  courseId: integer('course_id').notNull().references(() => courses.id, { onDelete: 'cascade' }),
  isCompleted: integer('is_completed', { mode: 'boolean' }).default(false),
  completedAt: integer('completed_at', { mode: 'timestamp' }),
  notes: text('notes'), // Student's personal study notes for this lesson
});

// 📌 Bookmarks Table
export const bookmarks = sqliteTable('bookmarks', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  lessonId: integer('lesson_id').notNull().references(() => lessons.id, { onDelete: 'cascade' }),
  note: text('note'),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`),
});

// 📝 Assignment Submissions
export const assignmentSubmissions = sqliteTable('assignment_submissions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  assignmentId: integer('assignment_id').notNull().references(() => assignments.id, { onDelete: 'cascade' }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  submittedAt: integer('submitted_at', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`),
  fileUrl: text('file_url'),
  textSubmission: text('text_submission'),
  status: text('status').default('submitted'), // 'submitted' | 'graded' | 'needs_revision'
  score: integer('score'),
  feedback: text('feedback'),
});

// 🏆 Certificates Table
export const certificates = sqliteTable('certificates', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  certificateId: text('certificate_id').notNull().unique(), // e.g. CERT-2026-9823
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  courseId: integer('course_id').notNull().references(() => courses.id, { onDelete: 'cascade' }),
  issuedAt: integer('issued_at', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`),
  gradeSummary: text('grade_summary').default('Outstanding Achievement (98%)'),
});

// ⭐ Reviews Table
export const reviews = sqliteTable('reviews', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  courseId: integer('course_id').notNull().references(() => courses.id, { onDelete: 'cascade' }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  rating: integer('rating').notNull().default(5), // 1 to 5
  comment: text('comment').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`),
});

// 💬 Announcements Table
export const announcements = sqliteTable('announcements', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  courseId: integer('course_id').notNull().references(() => courses.id, { onDelete: 'cascade' }),
  instructorId: integer('instructor_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  content: text('content').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`),
});

// 💬 Course Discussions (Q&A & Lesson comments)
export const discussions = sqliteTable('discussions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  courseId: integer('course_id').notNull().references(() => courses.id, { onDelete: 'cascade' }),
  lessonId: integer('lesson_id').references(() => lessons.id, { onDelete: 'cascade' }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  title: text('title'),
  content: text('content').notNull(),
  parentId: integer('parent_id'), // Self reference for replies
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`),
});

// 🔔 Notifications Table
export const notifications = sqliteTable('notifications', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  message: text('message').notNull(),
  type: text('type').default('system'), // 'announcement' | 'grade' | 'system' | 'enrollment'
  isRead: integer('is_read', { mode: 'boolean' }).default(false),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`),
});

// 📅 Live Classes Table
export const liveClasses = sqliteTable('live_classes', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  courseId: integer('course_id').notNull().references(() => courses.id, { onDelete: 'cascade' }),
  instructorId: integer('instructor_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  topic: text('topic').notNull(),
  scheduleTime: integer('schedule_time', { mode: 'timestamp' }).notNull(),
  meetingLink: text('meeting_link').notNull(),
  durationMins: integer('duration_mins').default(60),
  isActive: integer('is_active', { mode: 'boolean' }).default(false),
  platform: text('platform').default('Google Meet'), // 'Zoom' | 'Google Meet' | 'Live Studio'
  recordingsUrl: text('recordings_url'),
});

// 🏆 Badges Table
export const badges = sqliteTable('badges', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  badgeName: text('badge_name').notNull(),
  icon: text('icon').notNull(),
  description: text('description').default('Earned for excellent dedication and milestone completion.'),
  earnedAt: integer('earned_at', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`),
});

// 📝 MCQ Exam Question interface
export interface ExamQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;    // index of the correct option (0-based)
  explanation: string;     // explanation shown after exam
  points: number;
  difficulty: 'easy' | 'medium' | 'hard';
  topic: string;           // topic/chapter tag
}

// 📝 Exams Table — standalone MCQ exams per course
export const exams = sqliteTable('exams', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  courseId: integer('course_id').notNull().references(() => courses.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  description: text('description').notNull(),
  timeLimitMins: integer('time_limit_mins').notNull().default(30),
  passingPercent: integer('passing_percent').notNull().default(60),
  totalMarks: integer('total_marks').notNull().default(100),
  questions: text('questions', { mode: 'json' }).$type<ExamQuestion[]>().notNull(),
  shuffleQuestions: integer('shuffle_questions', { mode: 'boolean' }).default(true),
  showResultsImmediately: integer('show_results_immediately', { mode: 'boolean' }).default(true),
  maxAttempts: integer('max_attempts').default(3),
  isPublished: integer('is_published', { mode: 'boolean' }).default(true),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`),
});

// 📝 Exam Attempts Table — stores each student attempt with answers & results
export interface ExamAnswerRecord {
  questionId: string;
  selectedIndex: number | null;  // null if unanswered
  isCorrect: boolean;
  timeTakenSecs: number;         // how long spent on this question
}

export const examAttempts = sqliteTable('exam_attempts', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  examId: integer('exam_id').notNull().references(() => exams.id, { onDelete: 'cascade' }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  answers: text('answers', { mode: 'json' }).$type<ExamAnswerRecord[]>().notNull(),
  score: integer('score').notNull(),              // raw score earned
  totalMarks: integer('total_marks').notNull(),   // total possible marks
  percentage: real('percentage').notNull(),
  passed: integer('passed', { mode: 'boolean' }).notNull(),
  timeTakenSecs: integer('time_taken_secs').notNull(),  // total seconds used
  startedAt: integer('started_at', { mode: 'timestamp' }).notNull(),
  completedAt: integer('completed_at', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`),
  grade: text('grade').notNull().default('F'),    // 'A+' | 'A' | 'B+' | 'B' | 'C' | 'D' | 'F'
});
