import { create } from "zustand";

const API_BASE_URL = "http://localhost:5000/api";
const WS_BASE_URL = "ws://localhost:5000";

export interface Course {
  id: string;
  title: string;
  description: string;
  duration: string;
  fees: number;
  isActive: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  interestedCourseId?: string;
  interestedCourse?: Course;
  status: string; // NEW, INTERESTED, DEMO_SCHEDULED, FOLLOW_UP, CONVERTED, REJECTED
  source: string;
  assignedCounselorId?: string;
  assignedCounselor?: User;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  leadPhone: string;
  senderType: "LEAD" | "AI" | "USER";
  content: string;
  timestamp: string;
  isAiGenerated: boolean;
}

interface AppState {
  token: string | null;
  user: User | null;
  leads: Lead[];
  courses: Course[];
  messages: Message[];
  activePhone: string | null;
  takeoverMap: Record<string, boolean>;
  activeTab: "crm" | "chats" | "courses" | "analytics";
  ws: WebSocket | null;
  isLoading: boolean;
  error: string | null;

  setToken: (token: string | null) => void;
  setUser: (user: User | null) => void;
  setActiveTab: (tab: "crm" | "chats" | "courses" | "analytics") => void;
  setActivePhone: (phone: string | null) => void;
  logout: () => void;

  fetchLeads: () => Promise<void>;
  fetchCourses: () => Promise<void>;
  fetchMessages: (phone: string) => Promise<void>;
  createLead: (leadData: Partial<Lead>) => Promise<Lead | null>;
  updateLeadStatus: (leadId: string, status: string) => Promise<void>;
  updateLeadDetails: (leadId: string, data: Partial<Lead>) => Promise<void>;
  createCourse: (courseData: Partial<Course>) => Promise<void>;
  updateCourse: (courseId: string, courseData: Partial<Course>) => Promise<void>;
  sendManualMessage: (phone: string, content: string) => Promise<void>;
  
  toggleTakeover: (phone: string, active: boolean) => Promise<void>;
  fetchTakeoverStatuses: (phones: string[]) => Promise<void>;
  
  initWebSocket: () => void;
  closeWebSocket: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  token: typeof window !== "undefined" ? localStorage.getItem("whatbot_token") : null,
  user: typeof window !== "undefined" && localStorage.getItem("whatbot_user") 
    ? JSON.parse(localStorage.getItem("whatbot_user") || "null") 
    : null,
  leads: [],
  courses: [],
  messages: [],
  activePhone: null,
  takeoverMap: {},
  activeTab: "crm",
  ws: null,
  isLoading: false,
  error: null,

  setToken: (token) => {
    if (token) {
      localStorage.setItem("whatbot_token", token);
    } else {
      localStorage.removeItem("whatbot_token");
    }
    set({ token });
  },

  setUser: (user) => {
    if (user) {
      localStorage.setItem("whatbot_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("whatbot_user");
    }
    set({ user });
  },

  setActiveTab: (activeTab) => set({ activeTab }),

  setActivePhone: (activePhone) => {
    set({ activePhone });
    if (activePhone) {
      get().fetchMessages(activePhone);
    } else {
      set({ messages: [] });
    }
  },

  logout: () => {
    localStorage.removeItem("whatbot_token");
    localStorage.removeItem("whatbot_user");
    get().closeWebSocket();
    set({ token: null, user: null, leads: [], messages: [], activePhone: null, ws: null });
  },

  fetchLeads: async () => {
    const { token } = get();
    if (!token) return;

    set({ isLoading: true, error: null });
    try {
      const response = await fetch(`${API_BASE_URL}/leads`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!response.ok) throw new Error("Failed to fetch leads");
      const leads = await response.json();
      set({ leads, isLoading: false });

      // Fetch AI Takeover statuses for all lead phones
      const phones = leads.map((l: Lead) => l.phone);
      if (phones.length > 0) {
        get().fetchTakeoverStatuses(phones);
      }
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
    }
  },

  fetchCourses: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch(`${API_BASE_URL}/courses`);
      if (!response.ok) throw new Error("Failed to fetch courses");
      const courses = await response.json();
      set({ courses, isLoading: false });
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
    }
  },

  fetchMessages: async (phone) => {
    const { token } = get();
    if (!token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/messages/${encodeURIComponent(phone)}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!response.ok) throw new Error("Failed to fetch messages");
      const messages = await response.json();
      set({ messages });
    } catch (err: any) {
      console.error("Fetch messages error:", err);
    }
  },

  createLead: async (leadData) => {
    const { token } = get();
    if (!token) return null;

    try {
      const response = await fetch(`${API_BASE_URL}/leads`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(leadData)
      });
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to create lead");
      }
      const lead = await response.json();
      return lead;
    } catch (err: any) {
      alert(err.message);
      return null;
    }
  },

  updateLeadStatus: async (leadId, status) => {
    const { token, leads } = get();
    if (!token) return;

    // Optimistic update
    const previousLeads = [...leads];
    set({
      leads: leads.map((l) => (l.id === leadId ? { ...l, status } : l))
    });

    try {
      const response = await fetch(`${API_BASE_URL}/leads/${leadId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      if (!response.ok) throw new Error("Failed to update status");
      const updatedLead = await response.json();
      
      // Update state with server data
      set({
        leads: get().leads.map((l) => (l.id === leadId ? updatedLead : l))
      });
    } catch (err) {
      console.error(err);
      set({ leads: previousLeads }); // Revert
    }
  },

  updateLeadDetails: async (leadId, data) => {
    const { token } = get();
    if (!token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/leads/${leadId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error("Failed to update lead details");
      const updatedLead = await response.json();
      set({
        leads: get().leads.map((l) => (l.id === leadId ? updatedLead : l))
      });
    } catch (err) {
      console.error(err);
    }
  },

  createCourse: async (courseData) => {
    const { token } = get();
    if (!token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/courses`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(courseData)
      });
      if (!response.ok) throw new Error("Failed to create course");
      get().fetchCourses();
    } catch (err) {
      console.error(err);
    }
  },

  updateCourse: async (courseId, courseData) => {
    const { token } = get();
    if (!token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/courses/${courseId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(courseData)
      });
      if (!response.ok) throw new Error("Failed to update course");
      get().fetchCourses();
    } catch (err) {
      console.error(err);
    }
  },

  sendManualMessage: async (phone, content) => {
    const { token } = get();
    if (!token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ leadPhone: phone, content })
      });
      if (!response.ok) throw new Error("Failed to send message");
      const message = await response.json();
      
      // Local state append
      set((state) => ({
        messages: [...state.messages, message]
      }));
    } catch (err) {
      console.error(err);
    }
  },

  toggleTakeover: async (phone, active) => {
    const { token } = get();
    if (!token) return;

    // Optimistic update
    set((state) => ({
      takeoverMap: { ...state.takeoverMap, [phone]: active }
    }));

    try {
      const response = await fetch(`${API_BASE_URL}/webhook/takeover`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ phone, active })
      });
      if (!response.ok) throw new Error("Failed to toggle takeover");
    } catch (err) {
      console.error(err);
      // Revert
      set((state) => ({
        takeoverMap: { ...state.takeoverMap, [phone]: !active }
      }));
    }
  },

  fetchTakeoverStatuses: async (phones) => {
    const { token } = get();
    if (!token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/webhook/takeover/status`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ phones })
      });
      if (response.ok) {
        const takeoverMap = await response.json();
        set({ takeoverMap });
      }
    } catch (err) {
      console.error("Fetch takeover statuses error:", err);
    }
  },

  initWebSocket: () => {
    const { ws, token } = get();
    if (ws || !token) return;

    console.log("Connecting WebSocket...");
    const socket = new WebSocket(WS_BASE_URL);

    socket.onmessage = (event) => {
      try {
        const { type, data } = JSON.parse(event.data);
        console.log(`WebSocket event received: ${type}`, data);

        if (type === "MESSAGE_RECEIVED") {
          // If the message is for our currently active chat thread, append it
          if (get().activePhone === data.leadPhone) {
            set((state) => ({
              messages: [...state.messages, data]
            }));
          }
          // Highlight update in Leads
          set((state) => ({
            leads: state.leads.map((l) => 
              l.phone === data.leadPhone 
                ? { ...l, updatedAt: new Date().toISOString() } 
                : l
            )
          }));
        } else if (type === "LEAD_CREATED") {
          set((state) => ({
            leads: [data, ...state.leads]
          }));
        } else if (type === "LEAD_UPDATED") {
          set((state) => ({
            leads: state.leads.map((l) => (l.id === data.id ? data : l))
          }));
        } else if (type === "LEAD_DELETED") {
          set((state) => ({
            leads: state.leads.filter((l) => l.id !== data.id),
            activePhone: get().activePhone === data.phone ? null : get().activePhone
          }));
        } else if (type === "TAKEOVER_UPDATED") {
          set((state) => ({
            takeoverMap: { ...state.takeoverMap, [data.phone]: data.takeoverActive }
          }));
        }
      } catch (err) {
        console.error("WebSocket message parsing error:", err);
      }
    };

    socket.onclose = () => {
      console.log("WebSocket connection closed. Retrying...");
      set({ ws: null });
      // Reconnect in 3 seconds
      setTimeout(() => {
        if (get().token) {
          get().initWebSocket();
        }
      }, 3000);
    };

    socket.onerror = (error) => {
      console.error("WebSocket error:", error);
    };

    set({ ws: socket });
  },

  closeWebSocket: () => {
    const { ws } = get();
    if (ws) {
      ws.close();
      set({ ws: null });
    }
  }
}));
