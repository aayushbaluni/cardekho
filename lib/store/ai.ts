import { create } from "zustand";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

export interface Recommendation {
  carId: string;
  rank: number;
  matchScore: number;
  reasoning: string;
  topMatchFactors: string[];
}

interface AIState {
  chatMessages: Message[];
  recommendations: Recommendation[];
  isLoadingChat: boolean;
  isLoadingRecommendations: boolean;
  isChatOpen: boolean;
  error: string | null;
}

interface AIActions {
  addMessage: (message: Message) => void;
  setRecommendations: (recs: Recommendation[]) => void;
  setLoadingChat: (loading: boolean) => void;
  setLoadingRecommendations: (loading: boolean) => void;
  toggleChat: () => void;
  setChatOpen: (open: boolean) => void;
  setError: (error: string | null) => void;
  clearChat: () => void;
}

export const useAIStore = create<AIState & AIActions>((set) => ({
  chatMessages: [],
  recommendations: [],
  isLoadingChat: false,
  isLoadingRecommendations: false,
  isChatOpen: false,
  error: null,

  addMessage: (message) =>
    set((state) => ({
      chatMessages: [...state.chatMessages, message],
    })),

  setRecommendations: (recs) => set({ recommendations: recs }),

  setLoadingChat: (loading) => set({ isLoadingChat: loading }),

  setLoadingRecommendations: (loading) => set({ isLoadingRecommendations: loading }),

  toggleChat: () => set((state) => ({ isChatOpen: !state.isChatOpen })),

  setChatOpen: (open) => set({ isChatOpen: open }),

  setError: (error) => set({ error }),

  clearChat: () => set({ chatMessages: [] }),
}));
