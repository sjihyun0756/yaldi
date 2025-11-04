import { create } from 'zustand';

interface User {
  id: string;
  name: string;
  avatarColor?: string;
}

interface AuthStore {
  isLoggedIn: boolean;
  currentUser: User | null;
  projectName: string;
  currentMode: 'ver' | 'erd' | 'datamodel';
  // 임시: 협업자 목록 (나중에 API로 교체)
  collaborators: User[];
  // Actions
  setProjectName: (name: string) => void;
  setCurrentMode: (mode: 'ver' | 'erd' | 'datamodel') => void;
  login: (user: User) => void;
  logout: () => void;
  // 나중에 API 연동 시 이 부분만 수정하면 됨
}

export const useAuthStore = create<AuthStore>((set) => ({
  // 임시 데이터
  isLoggedIn: true,
  currentUser: {
    id: 'user1',
    name: '김은비',
    avatarColor: 'user2',
  },
  projectName: 'Yaldi 프로젝트',
  currentMode: 'erd',
  collaborators: [
    { id: 'user1', name: '김은비', avatarColor: 'user2' },
    { id: 'user2', name: '연지윤', avatarColor: 'user3' },
    { id: 'user3', name: '김서원원', avatarColor: 'user4' },
  ],
  // Actions
  setProjectName: (name) => set({ projectName: name }),
  setCurrentMode: (mode) => set({ currentMode: mode }),
  login: (user) => set({ isLoggedIn: true, currentUser: user }),
  logout: () => set({ isLoggedIn: false, currentUser: null }),
}));
