import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface ShortlistState {
  items: string[];
  sessionId: string;
  isAuthenticated: boolean;
  userId: string | null;
}

interface ShortlistActions {
  addToShortlist: (carId: string) => void;
  removeFromShortlist: (carId: string) => void;
  isShortlisted: (carId: string) => boolean;
  clearShortlist: () => void;
  setAuthenticated: (userId: string) => void;
  logout: () => void;
  setSessionId: (id: string) => void;
  getCount: () => number;
  mergeAndSyncToServer: () => Promise<void>;
}

function generateSessionId(): string {
  if (typeof window !== "undefined") {
    const existing = localStorage.getItem("cardekho-session-id");
    if (existing) return existing;
    const id = crypto.randomUUID();
    localStorage.setItem("cardekho-session-id", id);
    return id;
  }
  return "server-session";
}

async function saveToServer(carId: string, sessionId: string, userId: string | null) {
  try {
    const res = await fetch("/api/shortlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ carId, sessionId: userId ? null : sessionId, userId }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      console.warn("[Shortlist] Save failed:", data.error || res.statusText);
    }
  } catch (e) {
    console.warn("[Shortlist] Network error on save:", e);
  }
}

async function removeFromServer(carId: string, sessionId: string, userId: string | null) {
  try {
    const res = await fetch("/api/shortlist", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ carId, sessionId: userId ? null : sessionId, userId }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      console.warn("[Shortlist] Remove failed:", data.error || res.statusText);
    }
  } catch (e) {
    console.warn("[Shortlist] Network error on remove:", e);
  }
}

async function clearAllFromServer(userId: string) {
  try {
    const res = await fetch("/api/shortlist", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, clearAll: true }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      console.warn("[Shortlist] Clear all failed:", data.error || res.statusText);
    }
  } catch (e) {
    console.warn("[Shortlist] Network error on clear all:", e);
  }
}

export const useShortlistStore = create<ShortlistState & ShortlistActions>()(
  persist(
    (set, get) => ({
      items: [],
      sessionId: typeof window !== "undefined" ? generateSessionId() : "server-session",
      isAuthenticated: false,
      userId: null,

      addToShortlist: (carId) => {
        const state = get();
        if (state.items.includes(carId)) return;
        set({ items: [...state.items, carId] });
        // Only sync to server if authenticated
        if (state.isAuthenticated && state.userId) {
          saveToServer(carId, state.sessionId, state.userId);
        }
      },

      removeFromShortlist: (carId) => {
        const state = get();
        set({ items: state.items.filter((id) => id !== carId) });
        if (state.isAuthenticated && state.userId) {
          removeFromServer(carId, state.sessionId, state.userId);
        }
      },

      isShortlisted: (carId) => get().items.includes(carId),

      clearShortlist: () => {
        const state = get();
        set({ items: [] });
        if (state.isAuthenticated && state.userId) {
          clearAllFromServer(state.userId);
        }
      },

      setAuthenticated: (userId) => set({ isAuthenticated: true, userId }),

      logout: () => set({ isAuthenticated: false, userId: null }),

      setSessionId: (id) => set({ sessionId: id }),

      getCount: () => get().items.length,

      mergeAndSyncToServer: async () => {
        const state = get();
        if (!state.isAuthenticated || !state.userId) return;

        // Push all local items to server under user_id
        const promises = state.items.map((carId) =>
          saveToServer(carId, state.sessionId, state.userId)
        );
        await Promise.allSettled(promises);

        // Pull server items by userId (items from another device/session)
        try {
          const res = await fetch(`/api/shortlist?userId=${state.userId}`);
          const data = await res.json();
          if (data.items && Array.isArray(data.items)) {
            const merged = Array.from(new Set([...state.items, ...data.items]));
            set({ items: merged });
          }
        } catch {
          // Keep local state
        }
      },
    }),
    {
      name: "cardekho-shortlist",
      partialize: (state) => ({ items: state.items, sessionId: state.sessionId }),
    }
  )
);
