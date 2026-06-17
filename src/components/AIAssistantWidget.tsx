"use client";

import React, { useState } from "react";
import { Sparkles, X, Send, Bot, User, HelpCircle, ChevronUp, ChevronDown, CheckCircle2 } from "lucide-react";

interface AIAssistantProps {
  currentUser: any;
}

export default function AIAssistantWidget({ currentUser }: AIAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ id: number; role: "ai" | "user"; text: string }[]>([
    {
      id: 1,
      role: "ai",
      text: `Hello ${currentUser?.name?.split(' ')[0] || 'Engineer'}! I am your 24/7 dedicated AyushLMS AI Study Assistant, trained directly on our Next.js 16/19, LangChain, Drizzle ORM, and Tailwind masterclasses. What technical topic can I demystify for you today?`
    }
  ]);
  const [inputVal, setInputVal] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const quickPrompts = [
    "Explain Next.js Server Actions",
    "Give me 3 tips for LangChain RAG agents",
    "How do I make accessible Figma tokens?",
    "Explain Drizzle ORM cascade delete"
  ];

  const handleSend = (textToSend: string) => {
    if (!textToSend.trim()) return;

    const newUsrMsg = { id: Date.now(), role: "user" as const, text: textToSend };
    setMessages((prev) => [...prev, newUsrMsg]);
    setInputVal("");
    setIsTyping(true);

    // Simulate smart tailored AI Tutor responses based on query keywords
    setTimeout(() => {
      let aiReply = "That is an exceptional engineering query! In our professional architectures, we emphasize strict server-side validation using libraries like Zod and keeping our database transactions atomic.";
      const qLower = textToSend.toLowerCase();

      if (qLower.includes("server actions") || qLower.includes("next.js")) {
        aiReply = "💡 **Next.js Server Actions**: Form submissions and mutations execute JavaScript asynchronously directly on the server without needing manually constructed API endpoints. Simply mark your async function with `\"use server\"` and pass it to your form's `action` prop!";
      } else if (qLower.includes("langchain") || qLower.includes("rag")) {
        aiReply = "🧠 **Retrieval-Augmented Generation (RAG)**: To build accurate LLM agents, first chunk your raw PDF/Text documents, compute text embeddings via OpenAI `text-embedding-3-small`, store them in a Vector store (like Pinecone/Qdrant), and perform semantic cosine similarity searches before passing context to the LLM system prompt!";
      } else if (qLower.includes("figma") || qLower.includes("tokens")) {
        aiReply = "🎨 **Design Tokens & High-Fidelity Prototyping**: Always establish semantic color primitives (e.g. `slate-900`, `indigo-600`) and typography scales in Figma variables. This maps 1-to-1 with your `@tailwindcss/postcss` configuration theme definitions!";
      } else if (qLower.includes("drizzle") || qLower.includes("cascade")) {
        aiReply = "⚡ **Drizzle ORM Relational Rules**: When attaching foreign keys (e.g. `references(() => courses.id, { onDelete: 'cascade' })`), PostgreSQL automatically purges orphaned child rows when the parent course is deleted, preserving database integrity incredibly cleanly!";
      }

      setMessages((prev) => [...prev, { id: Date.now() + 1, role: "ai", text: aiReply }]);
      setIsTyping(false);
    }, 1500);
  };

  const onSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    handleSend(inputVal);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end animate-fadeIn print:hidden">
      
      {/* Closed Floating Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="group flex items-center gap-2.5 px-5 py-3.5 rounded-full bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 text-white font-black text-xs uppercase tracking-wider shadow-2xl shadow-indigo-600/40 hover:scale-110 transition-all duration-300 focus:outline-none ring-4 ring-white/20 dark:ring-slate-800/80 animate-bounce"
        >
          <Sparkles className="h-4 w-4 text-amber-300 animate-spin" />
          <span>✨ Ask AI Study Assistant</span>
        </button>
      )}

      {/* Open Interactive AI Chat Window */}
      {isOpen && (
        <div className="w-80 sm:w-96 h-[500px] rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col justify-between overflow-hidden text-slate-900 dark:text-white transition-all animate-slideUp">
          
          {/* Header */}
          <div className="px-5 py-4 bg-gradient-to-r from-indigo-900 via-slate-900 to-purple-950 text-white flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-500/30 text-indigo-300 border border-indigo-400/30">
                <Bot className="h-4 w-4 animate-pulse" />
              </div>
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider block">AyushLMS AI Study Assistant</span>
                <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping"></span> 100% Course Knowledge
                </span>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-full hover:bg-white/10 transition-colors text-slate-400 hover:text-white focus:outline-none"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Quick Prompts Box */}
          <div className="px-4 py-2 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800/80 overflow-x-auto no-scrollbar flex items-center gap-1.5">
            {quickPrompts.map((qp) => (
              <button
                key={qp}
                onClick={() => handleSend(qp)}
                className="whitespace-nowrap px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 text-[10px] font-bold text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/60 hover:bg-indigo-50 dark:hover:bg-slate-750 transition-colors"
              >
                {qp}
              </button>
            ))}
          </div>

          {/* Messages Area */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 divide-y divide-slate-100 dark:divide-slate-800/60 bg-slate-50/30 dark:bg-slate-900/40">
            {messages.map((msg) => (
              <div key={msg.id} className={`pt-3 flex items-start gap-2.5 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
                <div className={`flex h-7 w-7 items-center justify-center rounded-full text-xs shrink-0 ${
                  msg.role === "user" ? "bg-indigo-600 text-white" : "bg-gradient-to-tr from-purple-600 to-indigo-600 text-white"
                }`}>
                  {msg.role === "user" ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
                </div>

                <div className={`max-w-[75%] p-3 rounded-2xl text-xs sm:text-sm leading-relaxed font-medium ${
                  msg.role === "user"
                    ? "bg-indigo-600 text-white rounded-tr-none shadow-sm"
                    : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700/80 rounded-tl-none"
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="pt-3 flex items-center gap-2 text-xs text-slate-400 italic">
                <Bot className="h-4 w-4 animate-spin text-indigo-500" /> AI Assistant is reasoning and generating...
              </div>
            )}
          </div>

          {/* Input Form */}
          <form onSubmit={onSubmitForm} className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex items-center gap-2">
            <input
              type="text"
              placeholder="Ask your query here..."
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              className="flex-1 pl-3 pr-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            <button
              type="submit"
              disabled={isTyping || !inputVal.trim()}
              className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition-colors shadow-md disabled:opacity-50 focus:outline-none"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>

        </div>
      )}

    </div>
  );
}
