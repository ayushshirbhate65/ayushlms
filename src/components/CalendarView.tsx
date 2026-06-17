"use client";

import React, { useState } from "react";
import { Calendar as CalIcon, Clock, Award, Video, ChevronLeft, ChevronRight, CheckCircle2, AlertCircle, PlusCircle } from "lucide-react";

interface CalendarViewProps {
  assignments: any[];
  liveClasses: any[];
}

export default function CalendarView({ assignments, liveClasses }: CalendarViewProps) {
  const [currentMonthDate, setCurrentMonthDate] = useState(new Date(2026, 9, 1)); // Oct 2026

  const daysInMonth = new Date(currentMonthDate.getFullYear(), currentMonthDate.getMonth() + 1, 0).getDate();
  const firstDayIndex = new Date(currentMonthDate.getFullYear(), currentMonthDate.getMonth(), 1).getDay();

  const monthNames = [
    "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"
  ];

  const handlePrevMonth = () => {
    setCurrentMonthDate(new Date(currentMonthDate.getFullYear(), currentMonthDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonthDate(new Date(currentMonthDate.getFullYear(), currentMonthDate.getMonth() + 1, 1));
  };

  // Map events by day
  const eventsByDay: Record<number, any[]> = {};
  for (let i = 1; i <= daysInMonth; i++) {
    eventsByDay[i] = [];
  }

  // Populate assignments
  assignments.forEach((ass) => {
    const d = ass.deadline ? new Date(ass.deadline) : new Date(2026, 9, 15);
    if (d.getFullYear() === currentMonthDate.getFullYear() && d.getMonth() === currentMonthDate.getMonth()) {
      eventsByDay[d.getDate()]?.push({
        id: `ass-${ass.id}`,
        title: ass.title,
        type: "assignment",
        time: d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
    }
  });

  // Populate live classes
  liveClasses.forEach((lc) => {
    const d = lc.scheduleTime ? new Date(lc.scheduleTime) : new Date(2026, 9, 20);
    if (d.getFullYear() === currentMonthDate.getFullYear() && d.getMonth() === currentMonthDate.getMonth()) {
      eventsByDay[d.getDate()]?.push({
        id: `lc-${lc.id}`,
        title: lc.title,
        type: "live",
        time: d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
    }
  });

  // Also add some sample study events
  eventsByDay[10]?.push({ id: "ev-1", title: "Study Goal Sprint", type: "event", time: "10:00 AM" });
  eventsByDay[25]?.push({ id: "ev-2", title: "React 19 Workshop", type: "event", time: "2:00 PM" });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 animate-fadeIn">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-850 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl">
        <div>
          <div className="flex items-center gap-2 text-xs font-black uppercase text-indigo-600 dark:text-indigo-400">
            <CalIcon className="h-4 w-4" /> Comprehensive Academic Timeline
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1">
            {monthNames[currentMonthDate.getMonth()]} {currentMonthDate.getFullYear()}
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handlePrevMonth}
            className="p-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors focus:outline-none"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          
          <button
            onClick={() => setCurrentMonthDate(new Date(2026, 9, 1))}
            className="px-4 py-2.5 rounded-2xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:hover:bg-indigo-900 dark:text-indigo-300 text-xs font-black uppercase tracking-wider transition-colors focus:outline-none"
          >
            Go to Active Demo Month (Oct 2026)
          </button>

          <button
            onClick={handleNextMonth}
            className="p-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors focus:outline-none"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Grid of Days */}
      <div className="rounded-3xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl overflow-hidden">
        
        {/* Day labels */}
        <div className="grid grid-cols-7 text-center pb-4 border-b border-slate-100 dark:border-slate-800 text-[11px] font-black tracking-widest uppercase text-slate-400">
          <div>Sun</div><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div>
        </div>

        {/* Days cells */}
        <div className="grid grid-cols-7 gap-px bg-slate-200 dark:bg-slate-800 pt-px">
          
          {/* Fill blank initial squares */}
          {[...Array(firstDayIndex)].map((_, idx) => (
            <div key={`blank-${idx}`} className="bg-white dark:bg-slate-900 min-h-[100px] sm:min-h-[120px] opacity-40"></div>
          ))}

          {/* Actual current month days */}
          {[...Array(daysInMonth)].map((_, dIdx) => {
            const dayNum = dIdx + 1;
            const events = eventsByDay[dayNum] || [];
            const isToday = dayNum === 15 && currentMonthDate.getMonth() === 9; // Mock October 15th as today

            return (
              <div
                key={dayNum}
                className={`bg-white dark:bg-slate-850 p-2 sm:p-3 min-h-[100px] sm:min-h-[130px] flex flex-col justify-between transition-colors hover:bg-slate-50 dark:hover:bg-slate-800 ${
                  isToday ? "ring-2 ring-indigo-600 bg-indigo-50/20 dark:bg-indigo-950/20 font-bold" : ""
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-black rounded-full h-6 w-6 flex items-center justify-center ${
                    isToday ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30" : "text-slate-700 dark:text-slate-300"
                  }`}>
                    {dayNum}
                  </span>
                  {events.length > 0 && <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-ping"></span>}
                </div>

                {/* Events list */}
                <div className="space-y-1 mt-2 overflow-y-auto max-h-[80px] no-scrollbar">
                  {events.map((ev) => (
                    <div
                      key={ev.id}
                      className={`p-1.5 rounded-xl text-[10px] font-black truncate flex items-center gap-1 transition-all hover:scale-[1.02] cursor-pointer ${
                        ev.type === "assignment" ? "bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200 dark:border-purple-800" :
                        ev.type === "live" ? "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200 dark:border-rose-800 animate-pulse" :
                        "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                      }`}
                      title={`${ev.title} @ ${ev.time}`}
                    >
                      {ev.type === "assignment" && <Award className="h-2.5 w-2.5 shrink-0" />}
                      {ev.type === "live" && <Video className="h-2.5 w-2.5 shrink-0" />}
                      <span className="truncate">{ev.title}</span>
                    </div>
                  ))}
                </div>

              </div>
            );
          })}

        </div>

      </div>

    </div>
  );
}
