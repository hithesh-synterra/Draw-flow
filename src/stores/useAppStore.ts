import { create } from "zustand";
import {
  INITIAL_USER_PROFILE,
  MOCK_TEMPLATES,
} from "@/features/dashboard/data/mockDashboardData";
import { parseAndMigrateDiagramDocument } from "@/features/projects/diagramSchema";
import {
  clearCrashRecovery,
  createPersistedDiagram,
  createStarterDocument,
  deletePersistedDiagram,
  listCrashRecovery,
  listPersistedProjects,
  openDiagramFromDiskDialog,
  openPersistedDiagram,
  renamePersistedDiagram,
  togglePersistedFavorite,
} from "@/features/projects/projectService";
import type { DiagramDocument } from "@/types/diagram";
import type {
  AppView,
  DashboardNavItem,
  DiagramCategory,
  DiagramProject,
  ThemeMode,
  UserProfile,
} from "@/types/project";
import type { RecoverySnapshot } from "../../electron/ipc/channels";

interface AppState {
  activeView: AppView;
  activeNav: DashboardNavItem;
  searchQuery: string;
  theme: ThemeMode;
  projects: DiagramProject[];
  activeProjectId: string | null;
  activeDocument: DiagramDocument | null;
  isLoadingProjects: boolean;
  persistenceError: string | null;
  recoverySnapshots: RecoverySnapshot[];
  userProfile: UserProfile;

  setActiveNav: (nav: DashboardNavItem) => void;
  setSearchQuery: (query: string) => void;
  setTheme: (theme: ThemeMode) => void;
  updateUserProfile: (patch: Partial<UserProfile>) => void;
  clearPersistenceError: () => void;

  initializePersistence: () => Promise<void>;
  createDiagram: (name?: string, category?: DiagramCategory) => Promise<void>;
  createFromTemplate: (templateId: string) => Promise<void>;
  openDiagram: (projectId: string) => Promise<void>;
  openFromDisk: () => Promise<void>;
  importDiagram: (
    name: string,
    category?: DiagramCategory,
    nodeCount?: number,
    rawDocument?: unknown,
  ) => Promise<void>;
  renameDiagram: (projectId: string, name: string) => Promise<void>;
  toggleFavorite: (projectId: string) => Promise<void>;
  deleteDiagram: (projectId: string) => Promise<void>;
  syncProjectMetadata: (updated: DiagramProject) => void;
  restoreRecoverySnapshot: (documentId: string) => Promise<void>;
  discardRecoverySnapshot: (documentId: string) => Promise<void>;
  returnToDashboard: () => Promise<void>;
}

function createId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function upsertProjectInList(
  list: DiagramProject[],
  item: DiagramProject,
): DiagramProject[] {
  const without = list.filter((existing) => existing.id !== item.id);
  return [item, ...without];
}

export const useAppStore = create<AppState>((set, get) => ({
  activeView: "dashboard",
  activeNav: "home",
  searchQuery: "",
  theme: "light",
  projects: [],
  activeProjectId: null,
  activeDocument: null,
  isLoadingProjects: false,
  persistenceError: null,
  recoverySnapshots: [],
  userProfile: INITIAL_USER_PROFILE,

  setActiveNav: (nav) => set({ activeNav: nav }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setTheme: (theme) => set({ theme }),
  clearPersistenceError: () => set({ persistenceError: null }),

  updateUserProfile: (patch) =>
    set((state) => ({
      userProfile: {
        ...state.userProfile,
        ...patch,
      },
    })),

  initializePersistence: async () => {
    set({ isLoadingProjects: true, persistenceError: null });
    try {
      const [projects, recoverySnapshots] = await Promise.all([
        listPersistedProjects(),
        listCrashRecovery(),
      ]);
      set({ projects, recoverySnapshots, isLoadingProjects: false });
    } catch (err) {
      set({
        isLoadingProjects: false,
        persistenceError:
          err instanceof Error ? err.message : "Failed to load local diagrams.",
      });
    }
  },

  createDiagram: async (name = "Untitled Diagram", category = "freeform") => {
    set({ persistenceError: null });
    try {
      const id = createId("diag");
      const doc = createStarterDocument(
        id,
        name.trim() || "Untitled Diagram",
        category,
        false,
      );
      const savedProject = await createPersistedDiagram(doc);

      set((state) => ({
        projects: upsertProjectInList(state.projects, savedProject),
        activeProjectId: savedProject.id,
        activeDocument: doc,
        activeView: "editor",
      }));
    } catch (err) {
      set({
        persistenceError:
          err instanceof Error ? err.message : "Failed to create diagram.",
      });
    }
  },

  createFromTemplate: async (templateId) => {
    const template = MOCK_TEMPLATES.find((item) => item.id === templateId);
    if (!template) {
      return;
    }

    set({ persistenceError: null });
    try {
      const id = createId("diag");
      const name =
        template.id === "tpl_blank" ? "Untitled Diagram" : template.name;
      const doc = createStarterDocument(
        id,
        name,
        template.category,
        template.nodeCount > 0,
      );
      const savedProject = await createPersistedDiagram(doc);

      set((state) => ({
        projects: upsertProjectInList(state.projects, savedProject),
        activeProjectId: savedProject.id,
        activeDocument: doc,
        activeView: "editor",
      }));
    } catch (err) {
      set({
        persistenceError:
          err instanceof Error ? err.message : "Failed to create from template.",
      });
    }
  },

  openDiagram: async (projectId) => {
    set({ persistenceError: null });
    try {
      const { project, document } = await openPersistedDiagram(projectId);
      set((state) => ({
        projects: upsertProjectInList(state.projects, project),
        activeProjectId: project.id,
        activeDocument: document,
        activeView: "editor",
      }));
    } catch (err) {
      set({
        persistenceError:
          err instanceof Error ? err.message : "Failed to open diagram file.",
      });
    }
  },

  openFromDisk: async () => {
    set({ persistenceError: null });
    try {
      const opened = await openDiagramFromDiskDialog();
      if (!opened) {
        return;
      }
      set((state) => ({
        projects: upsertProjectInList(state.projects, opened.project),
        activeProjectId: opened.project.id,
        activeDocument: opened.document,
        activeView: "editor",
      }));
    } catch (err) {
      set({
        persistenceError:
          err instanceof Error ? err.message : "Failed to open .dgm file.",
      });
    }
  },

  importDiagram: async (
    name,
    category = "freeform",
    _nodeCount = 0,
    rawDocument,
  ) => {
    set({ persistenceError: null });
    try {
      const doc = rawDocument
        ? {
            ...parseAndMigrateDiagramDocument(rawDocument),
            id: createId("diag"),
            name: name.trim() || "Imported Diagram",
          }
        : createStarterDocument(
            createId("diag"),
            name.trim() || "Imported Diagram",
            category,
            false,
          );

      const savedProject = await createPersistedDiagram(doc);
      set((state) => ({
        projects: upsertProjectInList(state.projects, savedProject),
        activeProjectId: savedProject.id,
        activeDocument: doc,
        activeView: "editor",
      }));
    } catch (err) {
      set({
        persistenceError:
          err instanceof Error ? err.message : "Failed to import diagram.",
      });
    }
  },

  renameDiagram: async (projectId, name) => {
    const trimmed = name.trim();
    if (!trimmed) {
      return;
    }

    set({ persistenceError: null });
    try {
      const updated = await renamePersistedDiagram(projectId, trimmed);
      if (!updated) {
        return;
      }

      set((state) => ({
        projects: state.projects.map((item) =>
          item.id === projectId ? updated : item,
        ),
        activeDocument:
          state.activeDocument?.id === projectId
            ? { ...state.activeDocument, name: trimmed }
            : state.activeDocument,
      }));
    } catch (err) {
      set({
        persistenceError:
          err instanceof Error ? err.message : "Failed to rename diagram.",
      });
    }
  },

  toggleFavorite: async (projectId) => {
    try {
      const updated = await togglePersistedFavorite(projectId);
      if (!updated) {
        return;
      }
      set((state) => ({
        projects: state.projects.map((item) =>
          item.id === projectId ? updated : item,
        ),
      }));
    } catch (err) {
      set({
        persistenceError:
          err instanceof Error ? err.message : "Failed to update favorite.",
      });
    }
  },

  deleteDiagram: async (projectId) => {
    try {
      await deletePersistedDiagram(projectId);
      set((state) => ({
        projects: state.projects.filter((item) => item.id !== projectId),
        recoverySnapshots: state.recoverySnapshots.filter(
          (item) => item.documentId !== projectId,
        ),
        activeProjectId:
          state.activeProjectId === projectId ? null : state.activeProjectId,
        activeDocument:
          state.activeDocument?.id === projectId ? null : state.activeDocument,
      }));
    } catch (err) {
      set({
        persistenceError:
          err instanceof Error ? err.message : "Failed to delete diagram.",
      });
    }
  },

  syncProjectMetadata: (updated) =>
    set((state) => ({
      projects: upsertProjectInList(state.projects, updated),
    })),

  restoreRecoverySnapshot: async (documentId) => {
    const snapshot = get().recoverySnapshots.find(
      (item) => item.documentId === documentId,
    );
    if (!snapshot) {
      return;
    }

    try {
      const parsed: unknown = JSON.parse(snapshot.documentJson);
      const doc = parseAndMigrateDiagramDocument(parsed);
      set({
        activeProjectId: doc.id,
        activeDocument: doc,
        activeView: "editor",
        persistenceError: null,
      });
    } catch (err) {
      set({
        persistenceError:
          err instanceof Error
            ? err.message
            : "Failed to restore recovery snapshot.",
      });
    }
  },

  discardRecoverySnapshot: async (documentId) => {
    try {
      await clearCrashRecovery(documentId);
      set((state) => ({
        recoverySnapshots: state.recoverySnapshots.filter(
          (item) => item.documentId !== documentId,
        ),
      }));
    } catch (err) {
      set({
        persistenceError:
          err instanceof Error ? err.message : "Failed to discard recovery.",
      });
    }
  },

  returnToDashboard: async () => {
    try {
      const [projects, recoverySnapshots] = await Promise.all([
        listPersistedProjects(),
        listCrashRecovery(),
      ]);
      set({
        activeView: "dashboard",
        projects,
        recoverySnapshots,
      });
    } catch {
      set({ activeView: "dashboard" });
    }
  },
}));