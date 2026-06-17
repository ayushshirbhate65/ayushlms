import { db } from './index';
import {
  users, courses, modules, lessons, quizzes, assignments,
  enrollments, lessonProgress, bookmarks, certificates,
  reviews, announcements, discussions, notifications, liveClasses, badges,
  exams, examAttempts
} from './schema';
import { eq } from 'drizzle-orm';
import type { ExamQuestion, ExamAnswerRecord } from './schema';
import { hashPassword } from './auth-utils';

export async function seedDatabase() {
  // Check if users already exist
  const existingUsers = await db.select().from(users).limit(1);
  if (existingUsers.length > 0) {
    return { status: 'already_seeded', message: 'Database already contains data.' };
  }

  console.log('🌱 Starting comprehensive LMS database seed...');

  // 1. 👤 Create Users (Admin, Instructor, Student)
  const [admin] = await db.insert(users).values({
    name: 'Elena Vance',
    email: 'admin@lms2026.com',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=250&q=80',
    passwordHash: hashPassword('admin'),
    bio: 'Chief Learning Officer and LMS Platform Administrator.',
    title: 'Platform Administrator',
    language: 'en',
    theme: 'light',
    streakDays: 14,
  }).returning();

  const [instructor1] = await db.insert(users).values({
    name: 'Dr. Marcus Chen',
    email: 'instructor@lms2026.com',
    role: 'instructor',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
    passwordHash: hashPassword('instructor'),
    bio: 'Former Stanford Research Fellow and Senior AI & Web Architect with 15+ years of teaching experience.',
    title: 'Senior Lead Instructor',
    language: 'en',
    theme: 'light',
    streakDays: 28,
  }).returning();

  const [instructor2] = await db.insert(users).values({
    name: 'Sarah Jenkins',
    email: 'sarah@lms2026.com',
    role: 'instructor',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=250&q=80',
    passwordHash: hashPassword('instructor'),
    bio: 'Design Director & Creator of world-class UI/UX design systems used by Fortune 500 companies.',
    title: 'Design Director & Instructor',
    language: 'en',
    theme: 'light',
    streakDays: 19,
  }).returning();

  const [student] = await db.insert(users).values({
    name: 'Alex Rivera',
    email: 'student@lms2026.com',
    role: 'student',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=250&q=80',
    passwordHash: hashPassword('student'),
    bio: 'Full-stack software developer aiming to master generative AI and distributed architectures.',
    title: 'Active Student',
    language: 'en',
    theme: 'light',
    streakDays: 5,
    studyGoalMins: 60,
  }).returning();

  // 2. 📚 Create Courses
  const c1 = await db.insert(courses).values({
    title: 'Full-Stack Next.js 16 & Modern TypeScript Masterclass',
    slug: 'nextjs-typescript-masterclass',
    description: 'Master enterprise-grade web applications using Next.js App Router, React 19, Server Actions, Drizzle ORM, and PostgreSQL.',
    category: 'Web Development',
    level: 'Advanced',
    price: 99.99,
    thumbnail: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80',
    instructorId: instructor1.id,
    isPublished: true,
    prerequisites: 'Basic understanding of JavaScript and React component lifecycle.',
    tags: ['Next.js', 'TypeScript', 'React 19', 'Drizzle', 'Bestseller'],
    durationHours: 15.5,
  }).returning();

  const c2 = await db.insert(courses).values({
    title: 'Applied AI Study & LLM Engineering with Python',
    slug: 'applied-ai-llm-engineering',
    description: 'Build production-ready LLM agents, Retrieval-Augmented Generation (RAG) systems, and AI assistants using OpenAI API and LangChain.',
    category: 'AI & ML',
    level: 'Intermediate',
    price: 0, // Free
    thumbnail: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&w=800&q=80',
    instructorId: instructor1.id,
    isPublished: true,
    prerequisites: 'Fundamental Python programming skills.',
    tags: ['AI', 'LLM', 'Python', 'LangChain', 'Popular', 'Free'],
    durationHours: 9.0,
  }).returning();

  const c3 = await db.insert(courses).values({
    title: 'UI/UX Design Systems & High-Fidelity Prototyping',
    slug: 'ui-ux-design-systems',
    description: 'Create gorgeous, accessible, semantic design systems in Figma and translate them into impeccable Tailwind CSS tokens.',
    category: 'Design',
    level: 'Beginner',
    price: 49.99,
    thumbnail: 'https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?auto=format&fit=crop&w=800&q=80',
    instructorId: instructor2.id,
    isPublished: true,
    prerequisites: 'No prior experience required! Open curiosity for design.',
    tags: ['UI/UX', 'Figma', 'Tailwind', 'Design System'],
    durationHours: 12.0,
  }).returning();

  const c4 = await db.insert(courses).values({
    title: 'Data Science & Statistical Machine Learning',
    slug: 'data-science-machine-learning',
    description: 'From exploratory data analysis to training predictive XGBoost, Random Forest, and neural network models.',
    category: 'Data Science',
    level: 'Advanced',
    price: 119.99,
    thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
    instructorId: instructor1.id,
    isPublished: true,
    prerequisites: 'High school college-level algebra and basic Python.',
    tags: ['Data Science', 'Machine Learning', 'Python'],
    durationHours: 20.0,
  }).returning();

  const c5 = await db.insert(courses).values({
    title: 'Tech Entrepreneurship & Startup Product Management',
    slug: 'tech-entrepreneurship-startup-pm',
    description: 'Learn how to validate product ideas, discover product-market fit, construct financial models, and pitch Silicon Valley VCs.',
    category: 'Business',
    level: 'Intermediate',
    price: 0, // Free
    thumbnail: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=800&q=80',
    instructorId: instructor2.id,
    isPublished: true,
    prerequisites: 'None. Suitable for aspiring founders and builders.',
    tags: ['Business', 'Product Management', 'Startup', 'Free'],
    durationHours: 6.5,
  }).returning();

  const courseList = [c1[0], c2[0], c3[0], c4[0], c5[0]];

  // 3. 📚 Create Modules & Lessons for Course 1 (Next.js)
  const m1 = await db.insert(modules).values({
    courseId: c1[0].id,
    title: 'Module 1: Foundation & App Router Deep Dive',
    description: 'Understand the mental model of Server Components vs Client Components, routing hierarchies, and advanced layouts.',
    orderIndex: 1,
  }).returning();

  const m2 = await db.insert(modules).values({
    courseId: c1[0].id,
    title: 'Module 2: Database Layer with Drizzle ORM & Postgres',
    description: 'Master type-safe SQL schemas, migrations, relational query building, and efficient indexing strategies.',
    orderIndex: 2,
  }).returning();

  const m3 = await db.insert(modules).values({
    courseId: c1[0].id,
    title: 'Module 3: Authentication, Security & Production Deployment',
    description: 'Implement JWT/Cookie sessions, OAuth flows, automated tests, and Vercel high-performance edge caching.',
    orderIndex: 3,
  }).returning();

  // Lessons in Module 1
  const l1 = await db.insert(lessons).values({
    moduleId: m1[0].id,
    courseId: c1[0].id,
    title: '1.1 Welcome to the Full-Stack Masterclass',
    orderIndex: 1,
    type: 'video',
    content: 'Welcome! In this lesson, we cover the architecture of our application and configure our Next.js sandbox environment.',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    isPreview: true,
    durationMins: 12,
  }).returning();

  const l2 = await db.insert(lessons).values({
    moduleId: m1[0].id,
    courseId: c1[0].id,
    title: '1.2 Server vs Client Components Architecture',
    orderIndex: 2,
    type: 'video',
    content: 'An extensive breakdown of hydration boundaries, data fetching optimizations, and passing serializable props.',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    isPreview: true,
    durationMins: 18,
  }).returning();

  const l3 = await db.insert(lessons).values({
    moduleId: m1[0].id,
    courseId: c1[0].id,
    title: '1.3 App Router Cheat Sheet & Architecture Diagrams',
    orderIndex: 3,
    type: 'pdf',
    content: 'Download this comprehensive high-resolution PDF reference handbook for all Next.js file conventions.',
    pdfUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    durationMins: 10,
  }).returning();

  const l4 = await db.insert(lessons).values({
    moduleId: m1[0].id,
    courseId: c1[0].id,
    title: '1.4 Assessment: App Router Essentials Quiz',
    orderIndex: 4,
    type: 'quiz',
    content: 'Test your retention of Server Component paradigms and Next.js rendering strategies.',
    durationMins: 15,
  }).returning();

  // Lessons in Module 2
  const l5 = await db.insert(lessons).values({
    moduleId: m2[0].id,
    courseId: c1[0].id,
    title: '2.1 Initializing Drizzle & Postgres Connection Pool',
    orderIndex: 5,
    type: 'video',
    content: 'Step-by-step setup of your pg Pool, drizzle connection object, and environment variables.',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    durationMins: 22,
  }).returning();

  const l6 = await db.insert(lessons).values({
    moduleId: m2[0].id,
    courseId: c1[0].id,
    title: '2.2 Capstone Hands-on Assignment: Schema Design',
    orderIndex: 6,
    type: 'assignment',
    content: 'Design an elegant multi-table e-commerce schema in Drizzle ORM with foreign keys and cascade delete rules.',
    durationMins: 30,
  }).returning();

  // Add a quiz for Lesson 4
  await db.insert(quizzes).values({
    lessonId: l4[0].id,
    passingScore: 75,
    questions: [
      {
        id: 'q1',
        question: 'Which Next.js directive is required at the top of a file to declare a boundary for interactivity?',
        type: 'mcq',
        options: ['"use client"', '"use server"', '"use interactivity"', '"use browser"'],
        correctAnswer: '"use client"',
        points: 40,
      },
      {
        id: 'q2',
        question: 'Server Components in Next.js 16/19 execute JavaScript in the browser by default.',
        type: 'tf',
        options: ['True', 'False'],
        correctAnswer: 'False',
        points: 30,
      },
      {
        id: 'q3',
        question: 'In Drizzle ORM, you use the ______ function to construct PostgreSQL tables.',
        type: 'blanks',
        correctAnswer: 'pgTable',
        points: 30,
      }
    ]
  });

  // Add Assignment for Lesson 6
  const assign1 = await db.insert(assignments).values({
    lessonId: l6[0].id,
    title: 'Design an Enterprise Relational Schema',
    description: 'Submit your schema.ts file or a textual representation containing at least 3 relational tables (users, orders, items). Include appropriate indexes and timestamps.',
    maxScore: 100,
  }).returning();

  // Similar robust module for Course 2 (AI)
  const aiMod1 = await db.insert(modules).values({
    courseId: c2[0].id,
    title: 'Module 1: Introduction to Generative AI & Prompt Engineering',
    description: 'Master temperature controls, system prompts, role specifications, and structured JSON output.',
    orderIndex: 1,
  }).returning();

  const aiLes1 = await db.insert(lessons).values({
    moduleId: aiMod1[0].id,
    courseId: c2[0].id,
    title: '1.1 Deep Learning vs Transformers Overview',
    orderIndex: 1,
    type: 'video',
    content: 'Discover the self-attention mechanism that powers modern LLMs.',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    isPreview: true,
    durationMins: 20,
  }).returning();

  // 4. 🎓 Enroll Student in Course 1 and Course 2
  await db.insert(enrollments).values({
    userId: student.id,
    courseId: c1[0].id,
    progressPercent: 65,
  });

  await db.insert(enrollments).values({
    userId: student.id,
    courseId: c2[0].id,
    progressPercent: 100,
    completedAt: new Date(),
  });

  // Lesson progress for student
  await db.insert(lessonProgress).values([
    { userId: student.id, lessonId: l1[0].id, courseId: c1[0].id, isCompleted: true, notes: 'Super clear intro! Need to review hydration again.' },
    { userId: student.id, lessonId: l2[0].id, courseId: c1[0].id, isCompleted: true, notes: 'Great comparison between Client and Server rendering.' },
    { userId: student.id, lessonId: l3[0].id, courseId: c1[0].id, isCompleted: true },
    { userId: student.id, lessonId: aiLes1[0].id, courseId: c2[0].id, isCompleted: true },
  ]);

  // Bookmarks
  await db.insert(bookmarks).values({
    userId: student.id,
    lessonId: l2[0].id,
    note: 'Important discussion on passing Data Objects across network boundary.',
  });

  // 🏆 Create Certificates
  await db.insert(certificates).values({
    certificateId: 'CERT-2026-8941',
    userId: student.id,
    courseId: c2[0].id,
    gradeSummary: 'Completed with Distinction (100% Score)',
  });

  // 🏆 Create Gamification Badges for Student
  await db.insert(badges).values([
    { userId: student.id, badgeName: 'First Login', icon: 'Zap', description: 'Joined the elite community of modern tech learners.' },
    { userId: student.id, badgeName: 'Course Conqueror', icon: 'Trophy', description: 'Successfully finished your first complete course.' },
    { userId: student.id, badgeName: 'Streak Champion', icon: 'Flame', description: 'Maintained a 5-day continuous learning streak.' },
    { userId: student.id, badgeName: 'Fast Learner', icon: 'Target', description: 'Scored 100% on your first assessment.' },
  ]);

  // ⭐ Reviews
  await db.insert(reviews).values([
    { courseId: c1[0].id, userId: student.id, rating: 5, comment: 'Hands down the most practical Next.js 16/19 course I have ever taken. Dr. Chen explains complex topics seamlessly.' },
    { courseId: c2[0].id, userId: student.id, rating: 5, comment: 'Absolutely mind-blowing that this AI RAG course is completely free. Invaluable knowledge.' },
  ]);

  // 💬 Announcements
  await db.insert(announcements).values([
    { courseId: c1[0].id, instructorId: instructor1.id, title: '🔥 React 19 Server Actions Module Update!', content: 'Hey team, I just uploaded fresh supplemental video breakdowns covering optimistic UI updates and new form hooks. Check Lesson 2.2!' },
    { courseId: c2[0].id, instructorId: instructor1.id, title: 'Live Q&A Workshop this Friday', content: 'Bring your LangChain and OpenAI API scripts. We will debug them live in our WebRTC webinar room!' },
  ]);

  // 💬 Discussions
  await db.insert(discussions).values([
    { courseId: c1[0].id, lessonId: l2[0].id, userId: student.id, title: 'Handling Environment Variables on Edge?', content: 'When deploying on Cloudflare or Vercel Edge, how do we best read database secrets safely?' },
    { courseId: c1[0].id, lessonId: l2[0].id, userId: instructor1.id, title: 'Re: Handling Environment Variables on Edge?', content: 'Excellent query Alex! You should use process.env or Next.js Runtime Environment variables with strict validation libraries like Zod.', parentId: 1 },
  ]);

  // 🔔 Notifications
  await db.insert(notifications).values([
    { userId: student.id, title: '🎉 New Badge Earned!', message: 'You unlocked the "Streak Champion" badge for 5 consecutive days of study.', type: 'system' },
    { userId: student.id, title: '📢 Course Announcement', message: 'Dr. Marcus Chen posted an update in "Full-Stack Next.js 16 Masterclass".', type: 'announcement' },
  ]);

  // 📅 Live Classes
  await db.insert(liveClasses).values([
    {
      courseId: c1[0].id,
      instructorId: instructor1.id,
      title: 'Next.js App Router Masterclass Live Office Hours',
      topic: 'Optimizing Server Actions and Caching Strategies with React 19',
      scheduleTime: new Date(Date.now() + 86400000 * 2), // 2 days from now
      meetingLink: 'https://meet.google.com/mock-lms-room',
      isActive: true,
      platform: 'Live Studio',
    },
    {
      courseId: c2[0].id,
      instructorId: instructor1.id,
      title: 'Advanced AI Architectures & Vector Databases',
      topic: 'Pinecone and Qdrant integration with Python LangChain',
      scheduleTime: new Date(Date.now() + 86400000 * 5), // 5 days from now
      meetingLink: 'https://meet.google.com/mock-lms-ai',
      isActive: false,
      platform: 'Google Meet',
    }
  ]);

  // ===================================================
  // 📝 COMPREHENSIVE MCQ EXAMS SEED
  // ===================================================

  // Exam 1 — Next.js Full-Stack (Course 1) — 15 MCQ questions
  const nextjsExamQuestions: ExamQuestion[] = [
    { id: 'nq1', question: 'Which directive must appear at the very top of a file to declare a Client Component in Next.js?', options: ['"use client"', '"use server"', '"use browser"', '"use interactive"'], correctIndex: 0, explanation: '"use client" is the official React/Next.js directive that marks the boundary for client-side interactivity.', points: 10, difficulty: 'easy', topic: 'App Router' },
    { id: 'nq2', question: 'In the Next.js App Router, what is the purpose of a layout.tsx file?', options: ['It defines API routes', 'It wraps child routes with shared persistent UI like headers and sidebars', 'It handles form submissions', 'It defines database migrations'], correctIndex: 1, explanation: 'layout.tsx provides persistent UI that wraps all nested routes without re-rendering on navigation.', points: 10, difficulty: 'easy', topic: 'App Router' },
    { id: 'nq3', question: 'Which of the following is NOT a valid special file in the Next.js App Router?', options: ['page.tsx', 'loading.tsx', 'controller.tsx', 'error.tsx'], correctIndex: 2, explanation: 'controller.tsx is not a recognized Next.js convention. Valid files include page.tsx, layout.tsx, loading.tsx, error.tsx, and not-found.tsx.', points: 10, difficulty: 'easy', topic: 'App Router' },
    { id: 'nq4', question: 'Server Components in Next.js can directly:', options: ['Use useState and useEffect hooks', 'Access the browser DOM directly', 'Query databases and read server-side environment variables', 'Attach onClick event listeners'], correctIndex: 2, explanation: 'Server Components execute on the server and can directly access databases, file systems, and env vars without exposing them to the client.', points: 10, difficulty: 'medium', topic: 'Server Components' },
    { id: 'nq5', question: 'What function does Drizzle ORM provide to define a PostgreSQL table schema?', options: ['createTable()', 'pgTable()', 'defineSchema()', 'sqlTable()'], correctIndex: 1, explanation: 'pgTable() from drizzle-orm/pg-core is used to declaratively define PostgreSQL table structures in TypeScript.', points: 10, difficulty: 'easy', topic: 'Drizzle ORM' },
    { id: 'nq6', question: 'Which caching strategy does Next.js use by default for fetch() calls in Server Components?', options: ['no-store (never cache)', 'force-cache (cache indefinitely)', 'stale-while-revalidate', 'service-worker cache'], correctIndex: 0, explanation: 'Since Next.js 15+, fetch requests in Server Components default to no-store, meaning they are not cached by default.', points: 10, difficulty: 'medium', topic: 'Data Fetching' },
    { id: 'nq7', question: 'What is the primary benefit of React Server Components?', options: ['They run in Web Workers', 'They reduce client-side JavaScript bundle size and execute on the server', 'They replace CSS stylesheets', 'They eliminate the need for HTML'], correctIndex: 1, explanation: 'RSCs run on the server, sending only the rendered output to the client, which dramatically reduces the JS payload.', points: 5, difficulty: 'easy', topic: 'Server Components' },
    { id: 'nq8', question: 'In Next.js, how do you create a dynamic route segment?', options: ['Using angle brackets like <id>', 'Using square brackets like [id]', 'Using curly braces like {id}', 'Using colons like :id'], correctIndex: 1, explanation: 'Dynamic segments are created using square bracket notation in folder names, e.g., [id] or [slug].', points: 5, difficulty: 'easy', topic: 'Routing' },
    { id: 'nq9', question: 'What does the "onDelete: cascade" option do in a Drizzle foreign key reference?', options: ['Prevents deletion of the parent row', 'Automatically deletes child rows when the parent is deleted', 'Logs the deletion to a separate audit table', 'Sets the foreign key column to NULL'], correctIndex: 1, explanation: 'CASCADE means when the referenced parent row is deleted, all child rows with that foreign key are also automatically deleted.', points: 10, difficulty: 'medium', topic: 'Drizzle ORM' },
    { id: 'nq10', question: 'Which React 19 feature allows form submissions to call server-side functions directly?', options: ['React Portals', 'Server Actions', 'Suspense Boundaries', 'Error Boundaries'], correctIndex: 1, explanation: 'Server Actions (marked with "use server") allow forms to invoke server-side logic without manual API route creation.', points: 5, difficulty: 'medium', topic: 'Server Actions' },
    { id: 'nq11', question: 'What is the correct way to read an environment variable in a Next.js API route?', options: ['window.env.MY_VAR', 'import.meta.env.MY_VAR', 'process.env.MY_VAR', 'globalThis.env.MY_VAR'], correctIndex: 2, explanation: 'Server-side code in Next.js accesses environment variables through the standard Node.js process.env object.', points: 5, difficulty: 'easy', topic: 'Environment' },
    { id: 'nq12', question: 'Which PostgreSQL data type should you use for storing JSON data with query support in Drizzle ORM?', options: ['text', 'varchar', 'jsonb', 'blob'], correctIndex: 2, explanation: 'jsonb stores JSON in a binary format that supports indexing and efficient querying, unlike plain text storage.', points: 5, difficulty: 'medium', topic: 'Drizzle ORM' },
    { id: 'nq13', question: 'What does the generateStaticParams() function do in Next.js?', options: ['Generates CSS variables at build time', 'Pre-renders dynamic routes at build time by providing parameter values', 'Creates URL query strings', 'Validates form inputs'], correctIndex: 1, explanation: 'generateStaticParams specifies which dynamic route parameters should be statically generated at build time.', points: 5, difficulty: 'hard', topic: 'Static Generation' },
    { id: 'nq14', question: 'In a Next.js middleware.ts file, which object do you return to rewrite a request?', options: ['Response.redirect()', 'NextResponse.rewrite()', 'Request.forward()', 'NextRequest.proxy()'], correctIndex: 1, explanation: 'NextResponse.rewrite() in middleware.ts transparently rewrites the request to a different URL without changing the browser URL.', points: 5, difficulty: 'hard', topic: 'Middleware' },
    { id: 'nq15', question: 'Which tool does Drizzle ORM provide to push schema changes directly to the database without migration files?', options: ['drizzle-kit migrate', 'drizzle-kit push', 'drizzle-kit sync', 'drizzle-kit deploy'], correctIndex: 1, explanation: 'drizzle-kit push analyzes your schema definitions and directly applies changes to the database, ideal for rapid prototyping.', points: 5, difficulty: 'medium', topic: 'Drizzle ORM' },
  ];

  const [exam1] = await db.insert(exams).values({
    courseId: c1[0].id,
    title: 'Next.js 16 & Full-Stack Architecture Final Examination',
    description: 'Comprehensive 15-question MCQ assessment covering App Router, Server Components, Drizzle ORM, Server Actions, and production deployment strategies.',
    timeLimitMins: 20,
    passingPercent: 60,
    totalMarks: 100,
    questions: nextjsExamQuestions,
    shuffleQuestions: true,
    showResultsImmediately: true,
    maxAttempts: 3,
  }).returning();

  // Exam 2 — AI & LLM Engineering (Course 2) — 10 MCQ questions
  const aiExamQuestions: ExamQuestion[] = [
    { id: 'aq1', question: 'What does RAG stand for in the context of LLM applications?', options: ['Random Access Generation', 'Retrieval-Augmented Generation', 'Recursive Algorithm Graph', 'Real-time API Gateway'], correctIndex: 1, explanation: 'RAG combines information retrieval from external knowledge bases with LLM generation to produce more accurate and grounded responses.', points: 10, difficulty: 'easy', topic: 'RAG' },
    { id: 'aq2', question: 'Which OpenAI model is commonly used for generating text embeddings?', options: ['gpt-4o', 'text-embedding-3-small', 'dall-e-3', 'whisper-1'], correctIndex: 1, explanation: 'text-embedding-3-small is OpenAI\'s efficient embedding model that converts text into numerical vectors for similarity search.', points: 10, difficulty: 'easy', topic: 'Embeddings' },
    { id: 'aq3', question: 'In a vector database, what mathematical operation is typically used to measure similarity between embeddings?', options: ['Matrix multiplication', 'Cosine similarity', 'Euclidean modulus', 'Fourier transform'], correctIndex: 1, explanation: 'Cosine similarity measures the angle between two vectors — closer to 1.0 means more similar content.', points: 10, difficulty: 'medium', topic: 'Vector Search' },
    { id: 'aq4', question: 'What is the purpose of "chunking" documents before creating embeddings?', options: ['To encrypt the documents', 'To split large documents into smaller, meaningful segments that fit within embedding model token limits', 'To compress file sizes', 'To convert documents to PDF format'], correctIndex: 1, explanation: 'Chunking breaks documents into manageable pieces so each chunk can be independently embedded and retrieved with high relevance.', points: 10, difficulty: 'medium', topic: 'RAG' },
    { id: 'aq5', question: 'Which Python framework is most popular for building LLM agent pipelines?', options: ['Django', 'Flask', 'LangChain', 'FastAPI'], correctIndex: 2, explanation: 'LangChain provides abstractions for chains, agents, tools, memory, and retrieval — making it the de facto standard for LLM application development.', points: 10, difficulty: 'easy', topic: 'LangChain' },
    { id: 'aq6', question: 'What does the "temperature" parameter control in an LLM API call?', options: ['Processing speed', 'Randomness/creativity of the output', 'Maximum token count', 'Model version selection'], correctIndex: 1, explanation: 'Temperature controls output randomness — 0.0 is deterministic, while higher values (e.g., 1.0+) produce more creative/varied responses.', points: 10, difficulty: 'easy', topic: 'LLM Basics' },
    { id: 'aq7', question: 'Which of these is a popular open-source vector database?', options: ['MongoDB', 'Redis', 'Pinecone', 'Qdrant'], correctIndex: 3, explanation: 'Qdrant is a fully open-source vector similarity search engine. Pinecone is popular but fully managed/proprietary.', points: 10, difficulty: 'medium', topic: 'Vector Search' },
    { id: 'aq8', question: 'What is a "system prompt" in the context of ChatGPT-style APIs?', options: ['A log file for debugging', 'An instruction message that sets the behavior and persona of the AI assistant', 'A database query', 'A CSS stylesheet'], correctIndex: 1, explanation: 'The system prompt defines the AI\'s role, behavior constraints, and response formatting rules before user interaction begins.', points: 10, difficulty: 'easy', topic: 'LLM Basics' },
    { id: 'aq9', question: 'What technique helps prevent LLM hallucinations in production systems?', options: ['Increasing temperature to maximum', 'Grounding responses with retrieved context documents (RAG)', 'Removing all system prompts', 'Using smaller models only'], correctIndex: 1, explanation: 'RAG grounds the LLM\'s responses in factual retrieved documents, significantly reducing fabricated/hallucinated information.', points: 10, difficulty: 'hard', topic: 'RAG' },
    { id: 'aq10', question: 'In LangChain, what is an "Agent"?', options: ['A static template for text generation', 'A component that dynamically decides which tools to use based on user input', 'A database connection pool', 'A type of neural network layer'], correctIndex: 1, explanation: 'Agents use LLMs as reasoning engines to dynamically select and execute tools (search, calculator, APIs) based on the user\'s query.', points: 10, difficulty: 'hard', topic: 'LangChain' },
  ];

  const [exam2] = await db.insert(exams).values({
    courseId: c2[0].id,
    title: 'Applied AI & LLM Engineering Certification Exam',
    description: 'Test your mastery of Retrieval-Augmented Generation, embeddings, vector databases, LangChain agents, and prompt engineering fundamentals.',
    timeLimitMins: 15,
    passingPercent: 70,
    totalMarks: 100,
    questions: aiExamQuestions,
    shuffleQuestions: true,
    showResultsImmediately: true,
    maxAttempts: 3,
  }).returning();

  // Seed a completed exam attempt for the student (Alex Rivera) on Course 2 exam
  const sampleAnswers: ExamAnswerRecord[] = aiExamQuestions.map((q, i) => ({
    questionId: q.id,
    selectedIndex: i < 8 ? q.correctIndex : (q.correctIndex + 1) % q.options.length, // 8 correct, 2 wrong
    isCorrect: i < 8,
    timeTakenSecs: Math.floor(30 + Math.random() * 60),
  }));

  await db.insert(examAttempts).values({
    examId: exam2.id,
    userId: student.id,
    answers: sampleAnswers,
    score: 80,
    totalMarks: 100,
    percentage: 80.0,
    passed: true,
    timeTakenSecs: 540,
    startedAt: new Date(Date.now() - 86400000),
    grade: 'A',
  });

  console.log('✅ LMS database seeding successfully completed!');
  return { status: 'success', message: 'Seeded sample users, courses, lessons, quizzes, exams, and gamification data.' };
}
