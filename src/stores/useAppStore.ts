import { create } from 'zustand';
import {
  INITIAL_USER_PROFILE,
  MOCK_PROJECTS,
  MOCK_TEMPLATES
} from '@/features/dashboard/data/mockDashboardData';
import type {
  AppView,
  DashboardNavItem,
  DiagramCategory,
  DiagramProject,
  ThemeMode,
  UserProfile
} from '@/types/project';

interface AppState {
  activeView: AppView;
  activeNav: DashboardNavItem;
  searchQuery: string;
  theme: ThemeMode;
  projects: DiagramProject[];
  activeProjectId: string | null;
  userProfile: UserProfile;

  setActiveNav: (nav: DashboardNavItem) => void;
  setSearchQuery: (query: string) => void;
  setTheme: (theme: ThemeMode) => void;
  updateUserProfile: (patch: Partial<UserProfile>) => void;
  createDiagram: (name?: string, category?: DiagramCategory) => void;
  createFromTemplate: (templateId: string) => void;
  openDiagram: (projectId: string) => void;
  importDiagram: (name: string, category?: DiagramCategory, nodeCount?: number) => void;
  toggleFavorite: (projectId: string) => void;
  deleteDiagram: (projectId: string) => void;
  returnToDashboard: () => void;
}

function createId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export const useAppStore = create<AppState>((set) => ({
  activeView: 'dashboard',
  activeNav: 'home',
  searchQuery: '',
  theme: 'light',
  projects: MOCK_PROJECTS,
  activeProjectId: null,
  userProfile: INITIAL_USER_PROFILE,

  setActiveNav: (nav) => set({ activeNav: nav }),

  setSearchQuery: (query) => set({ searchQuery: query }),

  setTheme: (theme) => set({ theme }),

  updateUserProfile: (patch) =>
    set((state) => ({
      userProfile: {
        ...state.userProfile,
        ...patch
      }
    })),

  createDiagram: (name = 'Untitled Diagram', category = 'freeform') =>
    set((state) => {
      const now = new Date().toISOString();
      const newProject: DiagramProject = {
        id: createId('diag'),
        name: name.trim() || 'Untitled Diagram',
        category,
        createdAt: now,
        updatedAt: now,
        nodeCount: 0,
        isFavorite: false,
        isShared: false
      };

      return {
        projects: [newProject, ...state.projects],
        activeProjectId: newProject.id,
        activeView: 'editor'
      };
    }),

  createFromTemplate: (templateId) =>
    set((state) => {
      const template = MOCK_TEMPLATES.find((item) => item.id === templateId);
      if (!template) {
        return state;
      }

      const now = new Date().toISOString();
      const newProject: DiagramProject = {
        id: createId('diag'),
        name: template.id === 'tpl_blank' ? 'Untitled Diagram' : template.name,
        category: template.category,
        createdAt: now,
        updatedAt: now,
        nodeCount: template.nodeCount,
        isFavorite: false,
        isShared: false
      };

      return {
        projects: [newProject, ...state.projects],
        activeProjectId: newProject.id,
        activeView: 'editor'
      };
    }),

  openDiagram: (projectId) =>
    set((state) => {
      const exists = state.projects.some((item) => item.id === projectId);
      if (!exists) {
        return state;
      }

      const now = new Date().toISOString();
      return {
        projects: state.projects.map((item) =>
          item.id === projectId ? { ...item, updatedAt: now } : item
        ),
        activeProjectId: projectId,
        activeView: 'editor'
      };
    }),

  importDiagram: (name, category = 'freeform', nodeCount = 0) =>
    set((state) => {
      const now = new Date().toISOString();
      const imported: DiagramProject = {
        id: createId('diag'),
        name: name.trim() || 'Imported Diagram',
        category,
        createdAt: now,
        updatedAt: now,
        nodeCount,
        isFavorite: false,
        isShared: false
      };

      return {
        projects: [imported, ...state.projects],
        activeProjectId: imported.id,
        activeView: 'editor'
      };
    }),

  toggleFavorite: (projectId) =>
    set((state) => ({
      projects: state.projects.map((item) =>
        item.id === projectId ? { ...item, isFavorite: !item.isFavorite } : item
      )
    })),

  deleteDiagram: (projectId) =>
    set((state) => ({
      projects: state.projects.filter((item) => item.id !== projectId),
      activeProjectId: state.activeProjectId === projectId ? null : state.activeProjectId
    })),

  returnToDashboard: () => set({ activeView: 'dashboard' })
}));