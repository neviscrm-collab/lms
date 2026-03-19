import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, OrgSettings } from '../types';

interface AppState {
  currentUser: User | null;
  orgSettings: OrgSettings;
  sidebarOpen: boolean;
  activeModule: string;
  setCurrentUser: (user: User | null) => void;
  setOrgSettings: (settings: Partial<OrgSettings>) => void;
  setSidebarOpen: (open: boolean) => void;
  setActiveModule: (module: string) => void;
}

const defaultOrg: OrgSettings = {
  name: 'Greenwood International School',
  branches: [
    { id: 'branch-1', name: 'Main Campus', location: 'Mumbai', isParent: true },
    { id: 'branch-2', name: 'Andheri Branch', location: 'Andheri', isParent: false },
    { id: 'branch-3', name: 'Borivali Branch', location: 'Borivali', isParent: false },
  ],
  aiProvider: 'openai',
  aiApiKey: '',
  currentBranch: 'branch-1',
  theme: 'light',
  timezone: 'Asia/Kolkata',
  academicYear: '2024-25',
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      currentUser: {
        id: 'user-admin-1',
        name: 'Dr. Priya Sharma',
        email: 'admin@school.edu',
        role: 'admin',
        branch: 'Main Campus',
        createdAt: new Date().toISOString(),
      },
      orgSettings: defaultOrg,
      sidebarOpen: true,
      activeModule: 'home',
      setCurrentUser: (user) => set({ currentUser: user }),
      setOrgSettings: (settings) => set((s) => ({ orgSettings: { ...s.orgSettings, ...settings } })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      setActiveModule: (module) => set({ activeModule: module }),
    }),
    { name: 'zoho-lms-app' }
  )
);
