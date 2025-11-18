import { create } from "zustand";

export interface AiDraftRequest {
    projectName: string;
    projectDescription?: string;
    userPrompt: string;
}

interface AiDraftStore {
    aiDraftData: AiDraftRequest | null;
    setAiDraftData: (data: AiDraftRequest) => void;
    clearAiDraftData: () => void;
}

export const useAiDraftStore = create<AiDraftStore>((set) => ({
    aiDraftData: null,
    setAiDraftData: (data) => set({ aiDraftData: data }),
    clearAiDraftData: () => set({ aiDraftData: null }),
}));