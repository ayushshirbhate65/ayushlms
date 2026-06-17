"use client";

import React, { useState } from "react";
import {
  BookOpen, Star, Clock, Filter, Sparkles, CheckCircle2, DollarSign, Layers, ChevronRight, User, TrendingUp, Tag
} from "lucide-react";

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
  prerequisites: string | null;
  tags: string[] | null;
  durationHours: number | null;
  createdAt: string | Date | null;
}

interface UserItem {
  id: number;
  name: string;
  avatar: string;
  title: string | null;
}

interface Review {
  courseId: number;
  rating: number;
}

interface CourseCatalogProps {
  courses: Course[];
  instructors: UserItem[];
  reviews: Review[];
  onSelectCourse: (course: Course) => void;
  searchQuery: string;
}

export default function CourseCatalog({ courses, instructors, reviews, onSelectCourse, searchQuery }: CourseCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedLevel, setSelectedLevel] = useState<string>("All");
  const [selectedPrice, setSelectedPrice] = useState<string>("All");
  const [sortBy, setSortBy] = useState<string>("newest");

  const categories = ["All", "Web Development", "AI & ML", "Design", "Data Science", "Business"];
  const levels = ["All", "Beginner", "Intermediate", "Advanced"];

  const instructorMap: Record<number, UserItem> = {};
  instructors.forEach((inst) => {
    instructorMap[inst.id] = inst;
  });

  // Calculate ratings summary
  const ratingsMap: Record<number, { count: number; sum: number; avg: number }> = {};
  courses.forEach((c) => {
    ratingsMap[c.id] = { count: 0, sum: 0, avg: 5.0 };
  });

  reviews.forEach((r) => {
    if (ratingsMap[r.courseId]) {
      ratingsMap[r.courseId].count += 1;
      ratingsMap[r.courseId].sum += r.rating;
      ratingsMap[r.courseId].avg = Number((ratingsMap[r.courseId].sum / ratingsMap[r.courseId].count).toFixed(1));
    }
  });

  // Filter logic
  const filteredCourses = courses.filter((course) => {
    if (course.isPublished === false) return false;

    // Search query match
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const titleMatch = course.title.toLowerCase().includes(q);
      const descMatch = course.description.toLowerCase().includes(q);
      const tagMatch = course.tags?.some((t) => t.toLowerCase().includes(q));
      const inst = instructorMap[course.instructorId];
      const instMatch = inst && inst.name.toLowerCase().includes(q);

      if (!titleMatch && !descMatch && !tagMatch && !instMatch) return false;
    }

    // Category
    if (selectedCategory !== "All" && course.category !== selectedCategory) return false;

    // Level
    if (selectedLevel !== "All" && course.level !== selectedLevel) return false;

    // Price
    if (selectedPrice === "Free" && course.price > 0) return false;
    if (selectedPrice === "Paid" && course.price === 0) return false;

    return true;
  });

  // Sort logic
  filteredCourses.sort((a, b) => {
    if (sortBy === "price_low") return a.price - b.price;
    if (sortBy === "price_high") return b.price - a.price;
    if (sortBy === "rating") {
      const avgA = ratingsMap[a.id]?.avg || 0;
      const avgB = ratingsMap[b.id]?.avg || 0;
      return avgB - avgA;
    }
    // Default newest
    return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-8 sm:p-12 text-white shadow-2xl mb-12">
        <div className="absolute -right-10 -top-10 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl"></div>
        <div className="absolute -left-10 -bottom-10 h-64 w-64 rounded-full bg-purple-500/10 blur-3xl"></div>
        
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-4">
            <Sparkles className="h-3.5 w-3.5 text-amber-400" /> AyushLMS Professional Catalog 2026
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Master the World&apos;s Most In-Demand Tech Skills.
          </h1>
          <p className="mt-4 text-slate-300 text-sm sm:text-base leading-relaxed">
            Learn directly from industry experts, practice with interactive App Router sandbox environments, earn official verifiable certificates, and power up your engineering career.
          </p>
        </div>
      </div>

      {/* Explore Section & Filter Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <span>Explore Courses</span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
              {filteredCourses.length} available
            </span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Filter by your desired domain, expertise level, or tuition pricing.
          </p>
        </div>

        {/* Level, Price, and Sort Selection */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Level Filter */}
          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
            <Layers className="h-4 w-4 text-slate-500" />
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="bg-transparent text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="All" className="dark:bg-slate-900">All Difficulty Levels</option>
              {levels.slice(1).map((lvl) => (
                <option key={lvl} value={lvl} className="dark:bg-slate-900">{lvl} Level</option>
              ))}
            </select>
          </div>

          {/* Price Filter */}
          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
            <DollarSign className="h-4 w-4 text-slate-500" />
            <select
              value={selectedPrice}
              onChange={(e) => setSelectedPrice(e.target.value)}
              className="bg-transparent text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="All" className="dark:bg-slate-900">All Price Types</option>
              <option value="Free" className="dark:bg-slate-900 font-bold text-emerald-600">Free Tuition ($0)</option>
              <option value="Paid" className="dark:bg-slate-900">Premium Tuition</option>
            </select>
          </div>

          {/* Sort By */}
          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
            <TrendingUp className="h-4 w-4 text-indigo-500" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="newest" className="dark:bg-slate-900">Sort by: Newest</option>
              <option value="rating" className="dark:bg-slate-900">Sort by: Highest Rated</option>
              <option value="price_low" className="dark:bg-slate-900">Sort by: Price (Low to High)</option>
              <option value="price_high" className="dark:bg-slate-900">Sort by: Price (High to Low)</option>
            </select>
          </div>

        </div>
      </div>

      {/* Category Pills Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 no-scrollbar mb-8">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`whitespace-nowrap px-4 py-2.5 rounded-2xl text-xs font-bold transition-all ${
              selectedCategory === cat
                ? "bg-slate-900 text-white dark:bg-indigo-600 dark:text-white shadow-md shadow-slate-900/20 dark:shadow-indigo-500/25 scale-105"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-750"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Courses Grid */}
      {filteredCourses.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 p-16 text-center">
          <BookOpen className="mx-auto h-12 w-12 text-slate-400 opacity-60" />
          <h3 className="mt-4 text-lg font-bold text-slate-800 dark:text-slate-200">No matching courses found</h3>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            We couldn&apos;t find any active course matching your exact filters. Try clearing your search query or selecting a broader category.
          </p>
          <button
            onClick={() => {
              setSelectedCategory("All");
              setSelectedLevel("All");
              setSelectedPrice("All");
            }}
            className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition-colors"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((course) => {
            const inst = instructorMap[course.instructorId];
            const ratingObj = ratingsMap[course.id] || { count: 2, avg: 5.0 };

            return (
              <div
                key={course.id}
                className="group flex flex-col overflow-hidden rounded-3xl bg-white dark:bg-slate-850/90 border border-slate-200/80 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none hover:shadow-2xl hover:border-indigo-500/50 dark:hover:border-indigo-500/50 transition-all duration-300 transform hover:-translate-y-1.5 cursor-pointer"
                onClick={() => onSelectCourse(course)}
              >
                
                {/* Course Thumbnail image & Overlay Tags */}
                <div className="relative h-52 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                  <img
                    src={course.thumbnail}
                    alt={course.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent opacity-80"></div>

                  {/* Top Tags */}
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
                    <span className="px-2.5 py-1 rounded-full bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-extrabold uppercase tracking-wider">
                      {course.category}
                    </span>
                    {course.tags?.map((t) => (
                      <span key={t} className="px-2.5 py-1 rounded-full bg-indigo-600/90 backdrop-blur-md text-white text-[10px] font-extrabold tracking-wider flex items-center gap-1">
                        <Tag className="h-2.5 w-2.5" /> {t}
                      </span>
                    ))}
                  </div>

                  {/* Bottom Stats inside image */}
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between z-10 text-white text-xs font-semibold">
                    <div className="flex items-center gap-1.5 bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-xl">
                      <Clock className="h-3.5 w-3.5 text-amber-400" />
                      <span>{course.durationHours || 10} hours content</span>
                    </div>

                    <div className="flex items-center gap-1 bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-xl text-amber-400 font-bold">
                      <Star className="h-3.5 w-3.5 fill-amber-400" />
                      <span>{ratingObj.avg}</span>
                      <span className="text-slate-300 font-normal text-[10px]">({ratingObj.count})</span>
                    </div>
                  </div>
                </div>

                {/* Main Card Body */}
                <div className="flex flex-1 flex-col p-6">
                  
                  {/* Level and Status */}
                  <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400 mb-2">
                    <span className={`px-2 py-0.5 rounded-md ${
                      course.level === "Advanced" ? "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400" :
                      course.level === "Intermediate" ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400" :
                      "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400"
                    }`}>
                      {course.level} Level
                    </span>
                    <span className="text-slate-400 flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3 text-emerald-500" /> Verified Auto-Grading
                    </span>
                  </div>

                  {/* Course Title */}
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-2 mt-1">
                    {course.title}
                  </h3>

                  {/* Course Description */}
                  <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed flex-1">
                    {course.description}
                  </p>

                  {/* Instructor and Price Bar */}
                  <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    
                    {inst ? (
                      <div className="flex items-center gap-2.5">
                        <img
                          src={inst.avatar}
                          alt={inst.name}
                          className="h-8 w-8 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-700"
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-900 dark:text-white max-w-[120px] truncate">
                            {inst.name}
                          </p>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400">Instructor</p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <User className="h-7 w-7 p-1 bg-slate-100 dark:bg-slate-800 rounded-full text-slate-500" />
                        <span className="text-xs font-semibold text-slate-500">Expert Instructor</span>
                      </div>
                    )}

                    {/* Pricing */}
                    <div className="text-right">
                      {course.price === 0 ? (
                        <div className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 font-extrabold text-sm border border-emerald-200 dark:border-emerald-800">
                          <Sparkles className="h-3.5 w-3.5" /> FREE
                        </div>
                      ) : (
                        <div>
                          <span className="text-xs text-slate-400 line-through mr-1.5 font-normal">
                            ${(course.price * 1.4).toFixed(2)}
                          </span>
                          <span className="text-lg font-extrabold text-slate-950 dark:text-white">
                            ${course.price.toFixed(2)}
                          </span>
                        </div>
                      )}
                    </div>

                  </div>

                </div>

                {/* Quick Action Footer Hover Banner */}
                <div className="bg-slate-50 dark:bg-slate-800/80 px-6 py-3 flex items-center justify-between text-xs font-bold text-indigo-600 dark:text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-300">
                  <span>View Complete Syllabus & Enroll</span>
                  <ChevronRight className="h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
