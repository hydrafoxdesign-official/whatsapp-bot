"use client";

import React, { useEffect, useState, useRef } from "react";
import { useAppStore, Lead, Course, Message } from "../../store/useAppStore";
import {
  Sparkles,
  Search,
  Plus,
  MessageSquare,
  Phone,
  Trash2,
  Send,
  User,
  GraduationCap,
  TrendingUp,
  DollarSign,
  Users,
  CheckCircle2,
  Calendar,
  Layers,
  Clock,
  ArrowRightLeft,
  X,
  Zap,
  Edit2
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from "recharts";

export default function DashboardPage() {
  const {
    leads,
    courses,
    messages,
    activePhone,
    takeoverMap,
    activeTab,
    fetchLeads,
    fetchCourses,
    fetchMessages,
    createLead,
    updateLeadStatus,
    updateLeadDetails,
    createCourse,
    updateCourse,
    sendManualMessage,
    toggleTakeover,
    setActivePhone
  } = useAppStore();

  const [crmSearch, setCrmSearch] = useState("");
  const [showAddLeadModal, setShowAddLeadModal] = useState(false);
  const [showAddCourseModal, setShowAddCourseModal] = useState(false);
  const [showEditLeadModal, setShowEditLeadModal] = useState(false);
  
  // Forms state
  const [newLeadForm, setNewLeadForm] = useState({ name: "", phone: "", courseId: "", status: "NEW" });
  const [newCourseForm, setNewCourseForm] = useState({ title: "", description: "", duration: "", fees: "" });
  const [selectedLeadForEdit, setSelectedLeadForEdit] = useState<Lead | null>(null);

  // Active Chat Message Input
  const [manualMessageInput, setManualMessageInput] = useState("");
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Sandbox Simulator State
  const [simName, setSimName] = useState("");
  const [simPhone, setSimPhone] = useState("+923001234567");
  const [simMessage, setSimMessage] = useState("");
  const [simChatHistory, setSimChatHistory] = useState<Array<{ sender: "STUDENT" | "AI"; text: string }>>([
    { sender: "AI", text: "Hello! 👋 I am WhatBot, your intelligent academic coach. Ask me anything about our programs! 😊" }
  ]);
  const [simLoading, setSimLoading] = useState(false);

  // Analytics Metrics State
  const [analyticsData, setAnalyticsData] = useState<any>(null);

  // Fetch initial CRM details
  useEffect(() => {
    fetchLeads();
    fetchCourses();
  }, [fetchLeads, fetchCourses]);

  // Scroll to bottom on new messages
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  // Fetch analytics metrics
  const fetchAnalytics = async () => {
    const token = useAppStore.getState().token;
    if (!token) return;
    try {
      const response = await fetch("http://localhost:5000/api/analytics", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setAnalyticsData(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (activeTab === "analytics") {
      fetchAnalytics();
    }
  }, [activeTab, leads]);

  // Handle Counselor manually typing a message to a student
  const handleSendManualMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualMessageInput.trim() || !activePhone) return;
    
    await sendManualMessage(activePhone, manualMessageInput);
    setManualMessageInput("");
  };

  // Handle Counselor clicking inside the WhatsApp Simulator (pre-populating simulator details)
  const handleSimulatorOpen = (phone: string, name: string) => {
    setSimPhone(phone);
    setSimName(name);
    // Fetch simulator chat history
    setSimChatHistory([
      { sender: "AI", text: `I am WhatBot, the coaching assistant. Let's simulate WhatsApp chat history for lead ${name} (${phone}):` }
    ]);
  };

  // Handle Simulation Student sending a message
  const handleSimulateMessageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!simMessage.trim() || simLoading) return;

    const studentText = simMessage;
    setSimChatHistory(prev => [...prev, { sender: "STUDENT", text: studentText }]);
    setSimMessage("");
    setSimLoading(true);

    try {
      const response = await fetch("http://localhost:5000/api/webhook/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: simPhone,
          message: studentText,
          name: simName || undefined
        })
      });

      const data = await response.json();
      if (response.ok && data.success) {
        if (data.aiReplied) {
          setSimChatHistory(prev => [...prev, { sender: "AI", text: data.reply }]);
        } else {
          setSimChatHistory(prev => [...prev, { sender: "AI", text: "[AI deactivated: Counselor takeover active on dashboard. You must reply manually as the counselor below!]" }]);
        }
        // Instantly refresh leads list
        fetchLeads();
      }
    } catch (error) {
      console.error(error);
    } finally {
      setSimLoading(false);
    }
  };

  const handleCreateLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const created = await createLead({
      name: newLeadForm.name,
      phone: newLeadForm.phone,
      interestedCourseId: newLeadForm.courseId || undefined,
      status: newLeadForm.status
    });
    if (created) {
      setShowAddLeadModal(false);
      setNewLeadForm({ name: "", phone: "", courseId: "", status: "NEW" });
      fetchLeads();
    }
  };

  const handleCreateCourseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await createCourse({
      title: newCourseForm.title,
      description: newCourseForm.description,
      duration: newCourseForm.duration,
      fees: parseFloat(newCourseForm.fees)
    });
    setShowAddCourseModal(false);
    setNewCourseForm({ title: "", description: "", duration: "", fees: "" });
  };

  const handleEditLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLeadForEdit) return;
    await updateLeadDetails(selectedLeadForEdit.id, {
      name: selectedLeadForEdit.name,
      phone: selectedLeadForEdit.phone,
      interestedCourseId: selectedLeadForEdit.interestedCourseId || undefined
    });
    setShowEditLeadModal(false);
    setSelectedLeadForEdit(null);
  };

  // Status mapping
  const crmColumns = [
    { id: "NEW", label: "New Lead", bg: "bg-blue-900/10 border-blue-900/40 text-blue-400" },
    { id: "INTERESTED", label: "Interested", bg: "bg-yellow-900/10 border-yellow-900/40 text-yellow-400" },
    { id: "DEMO_SCHEDULED", label: "Demo Scheduled", bg: "bg-purple-900/10 border-purple-900/40 text-purple-400" },
    { id: "CONVERTED", label: "Converted", bg: "bg-emerald-900/10 border-emerald-900/40 text-emerald-400" }
  ];

  const filteredLeads = leads.filter(l =>
    l.name.toLowerCase().includes(crmSearch.toLowerCase()) ||
    l.phone.includes(crmSearch)
  );

  return (
    <div className="h-full select-none">
      {/* ---------------------------------------------------- */}
      {/* TAB 1: LEADS KANBAN CRM                              */}
      {/* ---------------------------------------------------- */}
      {activeTab === "crm" && (
        <div className="space-y-6">
          {/* Header Action Bar */}
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-zinc-950/20 border border-zinc-900/60 p-4 rounded-2xl">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="Search leads by name or phone..."
                value={crmSearch}
                onChange={(e) => setCrmSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-zinc-900/40 hover:bg-zinc-900/60 focus:bg-zinc-950/80 border border-zinc-800/80 focus:border-violet-500/50 rounded-xl text-xs outline-none transition-all"
              />
            </div>
            <button
              onClick={() => setShowAddLeadModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-violet-500 text-xs font-bold text-white rounded-xl shadow-md transition-all cursor-pointer w-full sm:w-auto justify-center"
            >
              <Plus className="w-4 h-4" /> Add Lead Manually
            </button>
          </div>

          {/* Kanban Columns */}
          <div className="grid md:grid-cols-4 gap-6 items-start h-[calc(100vh-230px)] overflow-y-auto pr-1">
            {crmColumns.map((col) => {
              const colLeads = filteredLeads.filter(l => l.status === col.id);
              return (
                <div key={col.id} className="flex flex-col bg-zinc-950/30 border border-zinc-900/50 rounded-2xl p-4 h-full min-h-[400px]">
                  {/* Column Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-zinc-900 mb-4 px-1">
                    <span className="text-xs font-extrabold tracking-wider uppercase text-zinc-300">{col.label}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${col.bg}`}>
                      {colLeads.length}
                    </span>
                  </div>

                  {/* Lead Cards list */}
                  <div className="flex-1 space-y-4 overflow-y-auto pr-1">
                    {colLeads.length === 0 ? (
                      <div className="text-center py-8 text-[10px] font-medium text-zinc-600 uppercase tracking-widest">
                        Empty Column
                      </div>
                    ) : (
                      colLeads.map((lead) => (
                        <div
                          key={lead.id}
                          className="bg-zinc-900/40 hover:bg-zinc-900/80 border border-zinc-900 rounded-xl p-4 shadow-sm transition-all group relative flex flex-col justify-between min-h-[140px] hover:border-zinc-800"
                        >
                          <div>
                            <div className="flex items-start justify-between">
                              <h4 className="text-xs font-bold text-zinc-200 truncate pr-6">{lead.name}</h4>
                              <button
                                onClick={() => {
                                  setSelectedLeadForEdit(lead);
                                  setShowEditLeadModal(true);
                                }}
                                className="opacity-0 group-hover:opacity-100 transition-opacity absolute right-3.5 top-3.5 p-1 text-zinc-500 hover:text-violet-400"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <span className="text-[10px] text-zinc-500 font-mono block mt-1 flex items-center gap-1">
                              <Phone className="w-3 h-3 text-zinc-600" /> {lead.phone}
                            </span>
                            
                            {lead.interestedCourse && (
                              <div className="mt-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-violet-950/20 border border-violet-500/10 text-[9px] font-bold text-violet-400 uppercase tracking-wider">
                                <GraduationCap className="w-3 h-3" /> {lead.interestedCourse.title.substring(0, 18)}...
                              </div>
                            )}
                          </div>

                          {/* Quick Actions (Change Status & Go to Chat) */}
                          <div className="mt-4 pt-3 border-t border-zinc-900/60 flex items-center justify-between text-[10px]">
                            <span className="text-zinc-600 font-bold uppercase tracking-wider">
                              Src: {lead.source}
                            </span>
                            <div className="flex gap-2.5">
                              {/* Left arrow to move back status */}
                              {col.id !== "NEW" && (
                                <button
                                  onClick={() => {
                                    const statuses = ["NEW", "INTERESTED", "DEMO_SCHEDULED", "CONVERTED"];
                                    const curIdx = statuses.indexOf(col.id);
                                    updateLeadStatus(lead.id, statuses[curIdx - 1]);
                                  }}
                                  className="text-zinc-500 hover:text-zinc-300 font-bold px-1.5 py-0.5 border border-zinc-800 rounded bg-zinc-950/20 cursor-pointer"
                                >
                                  ←
                                </button>
                              )}
                              
                              {/* Go to Chat */}
                              <button
                                onClick={() => {
                                  setActivePhone(lead.phone);
                                  useAppStore.getState().setActiveTab("chats");
                                }}
                                className="text-violet-400 hover:text-violet-300 font-bold px-2 py-0.5 border border-violet-500/20 hover:border-violet-500/40 rounded bg-violet-950/10 cursor-pointer"
                              >
                                Chat
                              </button>

                              {/* Right arrow to move forward status */}
                              {col.id !== "CONVERTED" && (
                                <button
                                  onClick={() => {
                                    const statuses = ["NEW", "INTERESTED", "DEMO_SCHEDULED", "CONVERTED"];
                                    const curIdx = statuses.indexOf(col.id);
                                    updateLeadStatus(lead.id, statuses[curIdx + 1]);
                                  }}
                                  className="text-zinc-500 hover:text-zinc-300 font-bold px-1.5 py-0.5 border border-zinc-800 rounded bg-zinc-950/20 cursor-pointer"
                                >
                                  →
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* TAB 2: LIVE CHATS & INTEGRATED SIMULATOR              */}
      {/* ---------------------------------------------------- */}
      {activeTab === "chats" && (
        <div className="grid md:grid-cols-12 gap-8 h-[calc(100vh-120px)] items-stretch">
          {/* A. Left Pane: Chat Sessions list */}
          <div className="md:col-span-3 bg-zinc-950/30 border border-zinc-900 rounded-2xl p-4 flex flex-col h-full overflow-hidden">
            <h3 className="text-xs font-extrabold tracking-wider uppercase text-zinc-400 mb-4 pb-2 border-b border-zinc-900">
              Active Sessions
            </h3>
            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {leads.length === 0 ? (
                <div className="text-center py-12 text-xs text-zinc-600 uppercase tracking-widest font-semibold">
                  No Active Leads
                </div>
              ) : (
                leads.map((lead) => {
                  const isActive = activePhone === lead.phone;
                  return (
                    <button
                      key={lead.id}
                      onClick={() => {
                        setActivePhone(lead.phone);
                        handleSimulatorOpen(lead.phone, lead.name);
                      }}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all flex flex-col justify-between cursor-pointer ${
                        isActive
                          ? "bg-violet-600/10 border-violet-500/50 text-white shadow-sm"
                          : "bg-zinc-900/20 hover:bg-zinc-900/50 border-zinc-900 hover:border-zinc-800 text-zinc-400"
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <h4 className="text-xs font-bold truncate pr-3">{lead.name}</h4>
                        <span className="text-[9px] text-zinc-500 font-mono">{lead.phone.substring(0, 7)}...</span>
                      </div>
                      <div className="flex justify-between items-center mt-2.5">
                        <span className="text-[8px] font-extrabold tracking-wider uppercase border border-zinc-800 px-1.5 py-0.5 rounded text-zinc-500">
                          {lead.status.replace("_", " ")}
                        </span>
                        
                        {takeoverMap[lead.phone] ? (
                          <span className="text-[8px] font-bold text-yellow-500 uppercase tracking-widest">Human Active</span>
                        ) : (
                          <span className="text-[8px] font-bold text-violet-400 uppercase tracking-widest flex items-center gap-1">
                            <Zap className="w-2.5 h-2.5 text-violet-500" /> AI Active
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* B. Center Pane: Message feed & Counselor text box */}
          <div className="md:col-span-5 bg-zinc-950/30 border border-zinc-900 rounded-2xl flex flex-col h-full overflow-hidden">
            {activePhone ? (
              <>
                {/* Chat Feed Header (with AI takeover toggle) */}
                <div className="p-4 border-b border-zinc-900 flex items-center justify-between bg-zinc-900/10">
                  <div>
                    <h3 className="text-xs font-bold text-white">
                      {leads.find(l => l.phone === activePhone)?.name}
                    </h3>
                    <span className="text-[10px] text-zinc-500 font-mono">{activePhone}</span>
                  </div>

                  {/* AI Takeover Toggle Button */}
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">AI Assistant</span>
                    <button
                      onClick={() => toggleTakeover(activePhone, !takeoverMap[activePhone])}
                      className={`relative inline-flex h-5 w-10 items-center rounded-full transition-colors cursor-pointer outline-none border border-zinc-800 ${
                        !takeoverMap[activePhone] ? "bg-violet-600" : "bg-zinc-800"
                      }`}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                          !takeoverMap[activePhone] ? "translate-x-5.5" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {/* Chat Messages */}
                <div ref={chatContainerRef} className="flex-1 overflow-y-auto space-y-3.5 p-4 select-text">
                  {messages.length === 0 ? (
                    <div className="text-center py-16 text-[10px] font-bold text-zinc-600 uppercase tracking-wider">
                      Start of conversation thread
                    </div>
                  ) : (
                    messages.map((msg) => {
                      const isStudent = msg.senderType === "LEAD";
                      const isAi = msg.senderType === "AI";
                      return (
                        <div key={msg.id} className={`flex ${isStudent ? "justify-start" : "justify-end"}`}>
                          <div className={`max-w-[85%] rounded-xl px-4 py-2.5 leading-relaxed text-xs shadow-sm flex flex-col ${
                            isStudent
                              ? "bg-zinc-900 text-zinc-200 rounded-bl-none border border-zinc-800/80"
                              : isAi
                                ? "bg-violet-950/20 text-violet-300 border border-violet-500/20 rounded-br-none"
                                : "bg-violet-600 text-white rounded-br-none"
                          }`}>
                            <p>{msg.content}</p>
                            <span className="text-[8px] text-zinc-500 mt-1 text-right block uppercase font-extrabold tracking-wider">
                              {isAi ? "🤖 AI Coach" : isStudent ? "💬 Student" : " Zara Counselor"}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Counselor Manual message submit box */}
                <form onSubmit={handleSendManualMessage} className="p-4 border-t border-zinc-900 bg-zinc-900/10 flex gap-2">
                  <input
                    type="text"
                    placeholder={
                      takeoverMap[activePhone]
                        ? "Type a manual reply to student as counselor..."
                        : "Enable Counselor Takeover above to reply manually..."
                    }
                    value={manualMessageInput}
                    disabled={!takeoverMap[activePhone]}
                    onChange={(e) => setManualMessageInput(e.target.value)}
                    className="flex-1 bg-zinc-950/80 border border-zinc-800 focus:border-violet-500/50 rounded-xl px-4 py-3 text-xs text-white placeholder-zinc-500 outline-none transition-all disabled:opacity-50"
                  />
                  <button
                    type="submit"
                    disabled={!takeoverMap[activePhone] || !manualMessageInput.trim()}
                    className="bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white px-5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    Send <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                <MessageSquare className="w-10 h-10 text-zinc-700 mb-3" />
                <h4 className="text-sm font-bold text-zinc-400">No Chat Selected</h4>
                <p className="text-[11px] text-zinc-600 mt-1 max-w-xs">
                  Click on an active chat session in the left panel to review or takeover chat.
                </p>
              </div>
            )}
          </div>

          {/* C. Right Pane: Interactive WhatsApp Simulator sandbox */}
          <div className="md:col-span-4 bg-zinc-950/30 border border-zinc-900 rounded-2xl p-4 flex flex-col h-full overflow-hidden">
            <h3 className="text-xs font-extrabold tracking-wider uppercase text-zinc-400 mb-4 pb-2 border-b border-zinc-900 flex items-center justify-between">
              <span>WhatsApp Mock Sandbox</span>
              <span className="text-[9px] bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 px-1.5 py-0.5 rounded font-bold uppercase">Simulator</span>
            </h3>

            {/* Sim configuration */}
            <div className="space-y-3.5 mb-4 p-3 border border-zinc-900 rounded-xl bg-zinc-900/10">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500">Student Phone (Unique)</label>
                <input
                  type="text"
                  value={simPhone}
                  onChange={(e) => setSimPhone(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-900 focus:border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-white outline-none mt-1"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500">Student Name (Anonymous Fallback)</label>
                <input
                  type="text"
                  placeholder="Ali"
                  value={simName}
                  onChange={(e) => setSimName(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-900 focus:border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-white outline-none mt-1"
                />
              </div>
            </div>

            {/* Sim chat viewport */}
            <div className="flex-1 overflow-y-auto space-y-3 p-3 border border-zinc-900 rounded-xl bg-zinc-950/80 mb-3 select-text">
              {simChatHistory.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.sender === "STUDENT" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] rounded-xl px-3.5 py-2 leading-relaxed text-xs shadow-sm ${
                    msg.sender === "STUDENT"
                      ? "bg-violet-600 text-white rounded-br-none"
                      : "bg-zinc-900 text-zinc-200 rounded-bl-none border border-zinc-800/80"
                  }`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {simLoading && (
                <div className="flex justify-start">
                  <div className="bg-zinc-900 rounded-xl rounded-bl-none px-3.5 py-2 border border-zinc-800/80 flex gap-1">
                    <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce" />
                    <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              )}
            </div>

            {/* Sim typing box */}
            <form onSubmit={handleSimulateMessageSubmit} className="flex gap-2">
              <input
                type="text"
                placeholder="Type a message as if you are the WhatsApp Student..."
                value={simMessage}
                disabled={simLoading}
                onChange={(e) => setSimMessage(e.target.value)}
                className="flex-1 bg-zinc-950 border border-zinc-900 focus:border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-600 outline-none"
              />
              <button
                type="submit"
                disabled={simLoading || !simMessage.trim()}
                className="bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white px-4 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Send
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* TAB 3: COURSE MANAGER CRUD                           */}
      {/* ---------------------------------------------------- */}
      {activeTab === "courses" && (
        <div className="space-y-6">
          {/* Header Action Bar */}
          <div className="flex justify-between items-center bg-zinc-950/20 border border-zinc-900/60 p-4 rounded-2xl">
            <span className="text-xs font-extrabold tracking-wider uppercase text-zinc-400 px-1">Academy Offerings</span>
            <button
              onClick={() => setShowAddCourseModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-violet-500 text-xs font-bold text-white rounded-xl shadow-md transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add New Course
            </button>
          </div>

          {/* Courses grid */}
          <div className="grid md:grid-cols-2 gap-6 h-[calc(100vh-230px)] overflow-y-auto pr-1 items-start">
            {courses.length === 0 ? (
              <div className="text-center py-16 text-xs text-zinc-600 uppercase tracking-widest font-semibold col-span-2">
                No Courses Configured
              </div>
            ) : (
              courses.map((course) => (
                <div
                  key={course.id}
                  className="bg-zinc-900/20 hover:bg-zinc-900/40 border border-zinc-900 rounded-2xl p-6 shadow-sm flex flex-col justify-between h-[180px]"
                >
                  <div>
                    <div className="flex items-start justify-between">
                      <h3 className="text-sm font-extrabold text-zinc-100">{course.title}</h3>
                      <span className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                        course.isActive
                          ? "bg-emerald-950/20 border-emerald-500/20 text-emerald-400"
                          : "bg-red-950/20 border-red-500/20 text-red-400"
                      }`}>
                        {course.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-2 line-clamp-3 leading-relaxed">
                      {course.description || "No description provided."}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-zinc-900/60 mt-4 text-xs font-bold uppercase tracking-wider text-zinc-500">
                    <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-zinc-600" /> {course.duration}</span>
                    <span className="text-zinc-200">{course.fees.toLocaleString()} PKR</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* TAB 4: ANALYTICS & METRICS                          */}
      {/* ---------------------------------------------------- */}
      {activeTab === "analytics" && (
        <div className="space-y-8 h-[calc(100vh-120px)] overflow-y-auto pr-1">
          {analyticsData ? (
            <>
              {/* Metrics cards grid */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-zinc-900/20 border border-zinc-900 rounded-2xl p-5 shadow-sm flex flex-row items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Total Leads</span>
                    <h3 className="text-xl font-extrabold text-white mt-1">{analyticsData.metrics.totalLeads}</h3>
                  </div>
                </div>

                <div className="bg-zinc-900/20 border border-zinc-900 rounded-2xl p-5 shadow-sm flex flex-row items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-emerald-600/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Converted</span>
                    <h3 className="text-xl font-extrabold text-white mt-1">{analyticsData.metrics.convertedLeads}</h3>
                  </div>
                </div>

                <div className="bg-zinc-900/20 border border-zinc-900 rounded-2xl p-5 shadow-sm flex flex-row items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-purple-600/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Conv. Rate</span>
                    <h3 className="text-xl font-extrabold text-white mt-1">{analyticsData.metrics.conversionRate}%</h3>
                  </div>
                </div>

                <div className="bg-zinc-900/20 border border-zinc-900 rounded-2xl p-5 shadow-sm flex flex-row items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-yellow-600/10 border border-yellow-500/20 flex items-center justify-center text-yellow-400">
                    <DollarSign className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Revenue</span>
                    <h3 className="text-xl font-extrabold text-white mt-1">{analyticsData.metrics.totalRevenue.toLocaleString()} PKR</h3>
                  </div>
                </div>
              </div>

              {/* Recharts Graphical charts */}
              <div className="grid md:grid-cols-12 gap-8 items-start">
                {/* 1. Bar Chart: Weekly lead growth */}
                <div className="md:col-span-8 bg-zinc-950/20 border border-zinc-900 rounded-2xl p-6 h-[360px] flex flex-col justify-between">
                  <h4 className="text-xs font-extrabold text-zinc-300 uppercase tracking-wider mb-4">Lead Conversion Growth</h4>
                  <div className="flex-1 w-full text-xs">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={analyticsData.leadGrowthData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorConverted" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10B981" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                        <XAxis dataKey="name" stroke="#71717a" />
                        <YAxis stroke="#71717a" />
                        <Tooltip contentStyle={{ backgroundColor: "#18181b", borderColor: "#27272a", borderRadius: "8px", color: "#f4f4f5" }} />
                        <Area type="monotone" dataKey="Leads" stroke="#3B82F6" fillOpacity={1} fill="url(#colorLeads)" />
                        <Area type="monotone" dataKey="Converted" stroke="#10B981" fillOpacity={1} fill="url(#colorConverted)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* 2. Pie Chart: Lead distribution by status */}
                <div className="md:col-span-4 bg-zinc-950/20 border border-zinc-900 rounded-2xl p-6 h-[360px] flex flex-col justify-between">
                  <h4 className="text-xs font-extrabold text-zinc-300 uppercase tracking-wider mb-4">Leads by Status</h4>
                  <div className="flex-1 w-full relative flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={analyticsData.statusDistribution}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={90}
                          paddingAngle={5}
                          dataKey="count"
                        >
                          {analyticsData.statusDistribution.map((entry: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ backgroundColor: "#18181b", borderColor: "#27272a", borderRadius: "8px", color: "#f4f4f5" }} />
                      </PieChart>
                    </ResponsiveContainer>

                    {/* Legends overlay */}
                    <div className="absolute flex flex-col gap-2.5 text-[10px] font-bold text-zinc-400 items-start right-0 top-1/2 -translate-y-1/2">
                      {analyticsData.statusDistribution.map((item: any, idx: number) => (
                        <div key={idx} className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                          <span>{item.status}: {item.count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-zinc-500 uppercase tracking-widest text-[10px] font-bold">
              Aggregating Analytics Report...
            </div>
          )}
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* MODAL WINDOWS FOR POPUPS                             */}
      {/* ---------------------------------------------------- */}
      {/* 1. Modal: Add Lead */}
      {showAddLeadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-zinc-950 border border-zinc-900 rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
            <button
              onClick={() => setShowAddLeadModal(false)}
              className="absolute right-4 top-4 text-zinc-500 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-sm font-extrabold text-white uppercase tracking-wider mb-6 pb-2 border-b border-zinc-900">
              Create New Lead Card
            </h3>
            
            <form onSubmit={handleCreateLeadSubmit} className="space-y-4 text-xs font-semibold text-zinc-400">
              <div>
                <label className="block uppercase tracking-wider text-zinc-500">Student Name</label>
                <input
                  type="text"
                  required
                  value={newLeadForm.name}
                  onChange={(e) => setNewLeadForm(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-violet-500/50 rounded-xl px-4 py-2.5 text-white outline-none mt-2"
                  placeholder="Usman Ghani"
                />
              </div>

              <div>
                <label className="block uppercase tracking-wider text-zinc-500">Student Phone (with Country Code)</label>
                <input
                  type="text"
                  required
                  value={newLeadForm.phone}
                  onChange={(e) => setNewLeadForm(prev => ({ ...prev, phone: e.target.value }))}
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-violet-500/50 rounded-xl px-4 py-2.5 text-white outline-none mt-2 font-mono"
                  placeholder="+923001112223"
                />
              </div>

              <div>
                <label className="block uppercase tracking-wider text-zinc-500">Academic Target Course</label>
                <select
                  value={newLeadForm.courseId}
                  onChange={(e) => setNewLeadForm(prev => ({ ...prev, courseId: e.target.value }))}
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-violet-500/50 rounded-xl px-4 py-2.5 text-white outline-none mt-2 cursor-pointer"
                >
                  <option value="">Select Target Offerings</option>
                  {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
              </div>

              <div className="pt-4 border-t border-zinc-900 flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowAddLeadModal(false)}
                  className="px-4 py-2 bg-zinc-900 hover:bg-zinc-850 border border-zinc-850 rounded-xl text-zinc-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-violet-600 hover:bg-violet-500 text-white font-bold rounded-xl cursor-pointer"
                >
                  Create Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Modal: Edit Lead */}
      {showEditLeadModal && selectedLeadForEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-zinc-950 border border-zinc-900 rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
            <button
              onClick={() => {
                setShowEditLeadModal(false);
                setSelectedLeadForEdit(null);
              }}
              className="absolute right-4 top-4 text-zinc-500 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-sm font-extrabold text-white uppercase tracking-wider mb-6 pb-2 border-b border-zinc-900">
              Edit Lead Details
            </h3>

            <form onSubmit={handleEditLeadSubmit} className="space-y-4 text-xs font-semibold text-zinc-400">
              <div>
                <label className="block uppercase tracking-wider text-zinc-500">Student Name</label>
                <input
                  type="text"
                  required
                  value={selectedLeadForEdit.name}
                  onChange={(e) => setSelectedLeadForEdit({ ...selectedLeadForEdit, name: e.target.value })}
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-violet-500/50 rounded-xl px-4 py-2.5 text-white outline-none mt-2"
                />
              </div>

              <div>
                <label className="block uppercase tracking-wider text-zinc-500">Student Phone</label>
                <input
                  type="text"
                  required
                  value={selectedLeadForEdit.phone}
                  onChange={(e) => setSelectedLeadForEdit({ ...selectedLeadForEdit, phone: e.target.value })}
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-violet-500/50 rounded-xl px-4 py-2.5 text-white outline-none mt-2 font-mono"
                />
              </div>

              <div>
                <label className="block uppercase tracking-wider text-zinc-500">Course Preference</label>
                <select
                  value={selectedLeadForEdit.interestedCourseId || ""}
                  onChange={(e) => setSelectedLeadForEdit({ ...selectedLeadForEdit, interestedCourseId: e.target.value })}
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-violet-500/50 rounded-xl px-4 py-2.5 text-white outline-none mt-2 cursor-pointer"
                >
                  <option value="">No Course preference</option>
                  {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
              </div>

              <div className="pt-4 border-t border-zinc-900 flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditLeadModal(false);
                    setSelectedLeadForEdit(null);
                  }}
                  className="px-4 py-2 bg-zinc-900 hover:bg-zinc-850 border border-zinc-850 rounded-xl text-zinc-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-violet-600 hover:bg-violet-500 text-white font-bold rounded-xl cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. Modal: Add Course */}
      {showAddCourseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-zinc-950 border border-zinc-900 rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
            <button
              onClick={() => setShowAddCourseModal(false)}
              className="absolute right-4 top-4 text-zinc-500 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-sm font-extrabold text-white uppercase tracking-wider mb-6 pb-2 border-b border-zinc-900">
              Create New Offering Course
            </h3>

            <form onSubmit={handleCreateCourseSubmit} className="space-y-4 text-xs font-semibold text-zinc-400">
              <div>
                <label className="block uppercase tracking-wider text-zinc-500">Course Title</label>
                <input
                  type="text"
                  required
                  value={newCourseForm.title}
                  onChange={(e) => setNewCourseForm(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-violet-500/50 rounded-xl px-4 py-2.5 text-white outline-none mt-2"
                  placeholder="Advanced Cybersecurity & Hacking"
                />
              </div>

              <div>
                <label className="block uppercase tracking-wider text-zinc-500">Course description</label>
                <textarea
                  value={newCourseForm.description}
                  onChange={(e) => setNewCourseForm(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-violet-500/50 rounded-xl px-4 py-2.5 text-white outline-none mt-2 h-20 resize-none"
                  placeholder="Explain syllabus outlines, target audiences..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block uppercase tracking-wider text-zinc-500">Duration (Weeks)</label>
                  <input
                    type="text"
                    required
                    value={newCourseForm.duration}
                    onChange={(e) => setNewCourseForm(prev => ({ ...prev, duration: e.target.value }))}
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-violet-500/50 rounded-xl px-4 py-2.5 text-white outline-none mt-2"
                    placeholder="12 Weeks"
                  />
                </div>
                <div>
                  <label className="block uppercase tracking-wider text-zinc-500">Total Fees (PKR)</label>
                  <input
                    type="number"
                    required
                    value={newCourseForm.fees}
                    onChange={(e) => setNewCourseForm(prev => ({ ...prev, fees: e.target.value }))}
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-violet-500/50 rounded-xl px-4 py-2.5 text-white outline-none mt-2"
                    placeholder="35000"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-900 flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowAddCourseModal(false)}
                  className="px-4 py-2 bg-zinc-900 hover:bg-zinc-850 border border-zinc-850 rounded-xl text-zinc-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-violet-600 hover:bg-violet-500 text-white font-bold rounded-xl cursor-pointer"
                >
                  Create Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
