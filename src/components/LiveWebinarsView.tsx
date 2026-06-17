"use client";

import React, { useState } from "react";
import {
  Video, Users, MessageSquare, Send, CheckCircle2, Play, Download, Calendar, Radio, Sparkles, Clock, ShieldCheck, Smile, Disc
} from "lucide-react";
import confetti from "canvas-confetti";

interface LiveClass {
  id: number;
  courseId: number;
  instructorId: number;
  title: string;
  topic: string;
  scheduleTime: string | Date;
  meetingLink: string;
  durationMins: number | null;
  isActive: boolean | null;
  platform: string | null;
}

interface UserItem {
  id: number;
  name: string;
  avatar: string;
  role: string;
}

interface LiveWebinarsProps {
  liveClasses: LiveClass[];
  currentUser: UserItem;
  allUsers: UserItem[];
  onBack: () => void;
}

export default function LiveWebinarsView({ liveClasses, currentUser, allUsers, onBack }: LiveWebinarsProps) {
  const [activeSession, setActiveSession] = useState<LiveClass>(
    liveClasses.find((item) => item.isActive) || liveClasses[0] || ({} as LiveClass)
  );

  const [liveChatMessages, setLiveChatMessages] = useState<{ id: number; user: string; avatar: string; text: string; time: string }[]>([
    { id: 1, user: "Dr. Marcus Chen", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80", text: "Welcome everyone to our live collaborative architecture deep dive! Please type 'Ready' in chat if you can hear my audio clearly.", time: "10:02 AM" },
    { id: 2, user: "Sarah Jenkins", avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=150&q=80", text: "Audio and video streams look impeccable from Seattle!", time: "10:03 AM" },
    { id: 3, user: "Elena Vance", avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80", text: "Ready! Let's examine the Server Component serialization rules.", time: "10:04 AM" }
  ]);

  const [newChatMessage, setNewChatMessage] = useState("");
  const [attendanceMarked, setAttendanceMarked] = useState(false);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChatMessage.trim()) return;

    const newMsg = {
      id: Date.now(),
      user: currentUser.name,
      avatar: currentUser.avatar,
      text: newChatMessage,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setLiveChatMessages((prev) => [...prev, newMsg]);
    setNewChatMessage("");

    // Simulate smart interactive automated instructor reply after 2 seconds
    setTimeout(() => {
      const repMsg = {
        id: Date.now() + 1,
        user: "Dr. Marcus Chen (Host)",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
        text: `Excellent insight, ${currentUser.name.split(' ')[0]}! That is exactly how we maintain high edge scalability.`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setLiveChatMessages((prev) => [...prev, repMsg]);
    }, 2500);
  };

  const handleMarkAttendance = () => {
    setAttendanceMarked(true);
    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-10 animate-fadeIn">
      
      {/* Live Studio Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-rose-950 to-slate-900 p-8 sm:p-12 text-white shadow-2xl">
        <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full bg-rose-500/10 blur-3xl"></div>
        <div className="absolute -left-12 -bottom-12 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl"></div>

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-black uppercase tracking-wider">
              <Radio className="h-4 w-4 animate-pulse text-rose-500" /> AyushLMS WebRTC Ultra-Low Latency Live Learning
            </div>
            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
              Interactive Live Classroom & Studio
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Engage directly with legendary software architects and fellow peers in real-time. Join breakout rooms, participate in code reviews, and download 4K session recordings.
            </p>
          </div>

          <div className="flex flex-col items-center gap-3 bg-slate-950/80 p-6 rounded-3xl border border-rose-900/50 backdrop-blur-md">
            <div className="flex items-center gap-2 text-emerald-400 font-mono font-bold text-xs">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-ping"></span> Live Broadcast Active
            </div>
            <button
              onClick={handleMarkAttendance}
              disabled={attendanceMarked}
              className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-wider transition-all shadow-xl focus:outline-none ${
                attendanceMarked
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                  : "bg-rose-600 hover:bg-rose-700 text-white shadow-rose-600/30 hover:scale-105"
              }`}
            >
              {attendanceMarked ? (
                <>
                  <ShieldCheck className="h-4 w-4 text-emerald-400" /> Verified Attendance Recorded
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" /> Mark Verified Live Attendance
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: Scheduled Class Cards Grid & Active Live Broadcast Engine */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 1 Column: Webinar Sessions List */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-black text-slate-900 dark:text-white">Upcoming Calendar</h3>
            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">{liveClasses.length} Scheduled</span>
          </div>

          <div className="space-y-4">
            {liveClasses.map((lc) => {
              const isSel = activeSession?.id === lc.id;

              return (
                <div
                  key={lc.id}
                  onClick={() => setActiveSession(lc)}
                  className={`p-6 rounded-3xl border transition-all cursor-pointer flex flex-col justify-between space-y-4 ${
                    isSel
                      ? "bg-gradient-to-br from-indigo-900/90 via-slate-900 to-slate-950 text-white border-indigo-500 shadow-xl"
                      : "bg-white dark:bg-slate-850 text-slate-900 dark:text-white border-slate-200 dark:border-slate-800 hover:border-slate-400"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      lc.isActive ? "bg-rose-500/20 text-rose-300 border border-rose-500/30 animate-pulse" : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                    }`}>
                      {lc.isActive ? "🔴 Live Right Now" : lc.platform || "Google Meet"}
                    </span>

                    <span className="text-xs font-mono text-slate-400 flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {lc.durationMins || 60}m
                    </span>
                  </div>

                  <div>
                    <h4 className="text-base font-extrabold line-clamp-2">{lc.title}</h4>
                    <p className={`text-xs mt-1 line-clamp-2 ${isSel ? "text-slate-300" : "text-slate-600 dark:text-slate-400"}`}>{lc.topic}</p>
                  </div>

                  <div className="pt-2 flex items-center justify-between text-xs font-bold">
                    <span className={`flex items-center gap-1.5 ${isSel ? "text-indigo-300" : "text-slate-500"}`}>
                      <Calendar className="h-3.5 w-3.5" /> {new Date(lc.scheduleTime).toLocaleDateString()}
                    </span>

                    <span className="flex items-center gap-1 text-emerald-500 hover:underline">
                      <span>{isSel ? "Active Room" : "Join Webinar"}</span>
                      <Play className="h-3 w-3 fill-current" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Main 2 Columns: Simulated Immersive WebRTC Live Video Studio & Live Interactive Chat */}
        <div className="lg:col-span-2 space-y-6">
          
          <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-2xl flex flex-col justify-between">
            
            {/* Top Speaker Bar */}
            <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-3 w-3 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
                </span>
                <span className="text-xs font-black uppercase text-white tracking-widest">{activeSession?.title || "Active WebRTC Studio"}</span>
              </div>
              <span className="px-3 py-1 bg-slate-800 rounded-full text-white font-mono text-xs font-bold flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-indigo-400" /> 142 Active Engineers
              </span>
            </div>

            {/* Immersive Big Screen Main Live Presenter Frame */}
            <div className="relative aspect-video bg-gradient-to-b from-slate-950 via-slate-900 to-black flex items-center justify-center p-6 overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-900/20 via-transparent to-black"></div>

              {/* Central Presenter Card */}
              <div className="relative z-10 flex flex-col items-center text-center space-y-4">
                <div className="relative">
                  <img
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80"
                    alt="Presenter"
                    className="h-32 w-32 rounded-full object-cover ring-4 ring-rose-500 shadow-2xl animate-pulse"
                  />
                  <span className="absolute bottom-0 right-0 p-1.5 rounded-full bg-emerald-500 text-slate-950 font-extrabold" title="Host Speaking">🎙️</span>
                </div>
                <div>
                  <h4 className="text-2xl font-black text-white">Dr. Marcus Chen</h4>
                  <p className="text-xs font-extrabold uppercase text-indigo-400 tracking-wider">Live Presenting: &ldquo;{activeSession?.topic || "Modern Server Actions Architecture"}&rdquo;</p>
                </div>
                <p className="text-xs text-slate-400 max-w-lg leading-relaxed pt-2">
                  &ldquo;Notice how the Client Boundary executes our interactive hooks seamlessly while maintaining an edge connection pool to our underlying PostgreSQL instance.&rdquo;
                </p>
              </div>

              {/* Floating Participant Video Thumbnails Box */}
              <div className="absolute top-4 right-4 hidden sm:flex flex-col gap-2 z-20">
                <div className="h-20 w-32 rounded-2xl bg-slate-800 border-2 border-slate-700 overflow-hidden relative shadow-lg">
                  <img src="https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=150&q=80" alt="Sarah" className="h-full w-full object-cover" />
                  <span className="absolute bottom-1 left-1 bg-black/60 px-1.5 py-0.2 rounded text-[9px] text-white font-bold">Sarah J.</span>
                </div>
                <div className="h-20 w-32 rounded-2xl bg-slate-800 border-2 border-slate-700 overflow-hidden relative shadow-lg">
                  <img src={currentUser.avatar} alt="You" className="h-full w-full object-cover" />
                  <span className="absolute bottom-1 left-1 bg-indigo-600 px-1.5 py-0.2 rounded text-[9px] text-white font-black">You</span>
                </div>
              </div>
            </div>

            {/* Bottom Interactive Control Center */}
            <div className="p-4 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
                  <Disc className="h-4 w-4" /> HQ Recording Active
                </button>
                <button className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold flex items-center gap-1.5">
                  <Smile className="h-4 w-4 text-amber-400" /> Send Live Emoji Reaction
                </button>
              </div>

              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  confetti({ particleCount: 50 });
                }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 text-xs font-bold hover:bg-indigo-600/30 transition-colors"
              >
                <Download className="h-4 w-4" /> Download 4K Session MP4 Recording
              </a>
            </div>

          </div>

          {/* Core Real-time Live Interactive Chat Box */}
          <div className="rounded-3xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 p-6 shadow-xl space-y-4">
            <h4 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-indigo-500" /> WebRTC Interactive Session Chat
            </h4>

            <div className="h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 pr-2 space-y-3 pt-2">
              {liveChatMessages.map((msg) => (
                <div key={msg.id} className="pt-3 flex items-start gap-3">
                  <img src={msg.avatar} alt={msg.user} className="h-8 w-8 rounded-full object-cover shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-slate-900 dark:text-white">{msg.user}</span>
                      <span className="text-[10px] text-slate-400">{msg.time}</span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">{msg.text}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Chat Input */}
            <form onSubmit={handleSendMessage} className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
              <input
                type="text"
                placeholder="Type your question or engineering insight to the live room..."
                value={newChatMessage}
                onChange={(e) => setNewChatMessage(e.target.value)}
                className="flex-1 p-3.5 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="submit"
                disabled={!newChatMessage.trim()}
                className="p-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white transition-colors shadow-lg shadow-indigo-600/20 disabled:opacity-50 focus:outline-none"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>

        </div>

      </div>

    </div>
  );
}
