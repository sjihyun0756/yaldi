import { create } from "zustand";

export interface AiDraftRequest {
    projectName: string;
    projectDescription?: string;
    userPrompt: string;
}

interface AiDraftStore {
    isAiAssistNeed: boolean;
    aiDraftData: AiDraftRequest | null;
    setAiDraftData: (data: AiDraftRequest) => void;
    clearAiDraftData: () => void;
}

export const useAiDraftStore = create<AiDraftStore>((set) => ({
    isAiAssistNeed: false,
    aiDraftData: null,
    setAiDraftData: (data) => set({ isAiAssistNeed: true, aiDraftData: data }),
    clearAiDraftData: () => set({ isAiAssistNeed: false, aiDraftData: null }),
}));