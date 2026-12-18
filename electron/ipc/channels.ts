export const IPC_CHANNELS = {
  SYSTEM_GET_APP_INFO: "system:get-app-info",
  SYSTEM_PING: "system:ping",

  PROJECTS_LIST: "projects:list",
  PROJECTS_CREATE: "projects:create",
  PROJECTS_OPEN: "projects:open",
  PROJECTS_OPEN_DIALOG: "projects:open-dialog",
  PROJECTS_SAVE: "projects:save",
  PROJECTS_SAVE_AS: "projects:save-as",
  PROJECTS_RENAME: "projects:rename",
  PROJECTS_TOGGLE_FAVORITE: "projects:toggle-favorite",
  PROJECTS_DELETE: "projects:delete",
  PROJECTS_SAVE_RECOVERY: "projects:save-recovery",
  PROJECTS_LIST_RECOVERY: "projects:list-recovery",
  PROJECTS_CLEAR_RECOVERY: "projects:clear-recovery",
  EXPORT_SAVE_FILE: "export:save-file",
} as const;

export interface AppInfo {
  name: string;
  version: string;
  platform: string;
  arch: string;
  electronVersion: string;
  chromeVersion: string;
  nodeVersion: string;
}

export interface PingResult {
  ok: true;
  timestamp: string;
  echo: string;
}

export interface PersistedProject {
  id: string;
  name: string;
  category: string;
  filePath: string;
  nodeCount: number;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RecoverySnapshot {
  documentId: string;
  name: string;
  documentJson: string;
  updatedAt: string;
}

export interface SerializedDiagramDocument {
  id: string;
  name: string;
  version: number;
  nodes: Record<string, unknown>[];
  edges: Record<string, unknown>[];
  viewport: {
    x: number;
    y: number;
    zoom: number;
  };
  metadata: {
    category: string;
    createdAt: string;
    updatedAt: string;
  };
}

export interface OpenedDiagramResult {
  project: PersistedProject;
  document: SerializedDiagramDocument;
}
export interface ExportSaveRequest {
  suggestedName: string;
  content: string;
}

export interface ExportSaveResult {
  canceled: boolean;
  filePath?: string;
}

export interface DiagramStudioApi {
  system: {
    getAppInfo: () => Promise<AppInfo>;
    ping: (message?: string) => Promise<PingResult>;
  };
  projects: {
    list: () => Promise<PersistedProject[]>;
    create: (document: SerializedDiagramDocument) => Promise<PersistedProject>;
    open: (projectId: string) => Promise<OpenedDiagramResult>;
    openFromDialog: () => Promise<OpenedDiagramResult | null>;
    save: (document: SerializedDiagramDocument) => Promise<PersistedProject>;
    saveAs: (
      document: SerializedDiagramDocument,
    ) => Promise<PersistedProject | null>;
    rename: (
      projectId: string,
      name: string,
    ) => Promise<PersistedProject | null>;
    toggleFavorite: (projectId: string) => Promise<PersistedProject | null>;
    delete: (projectId: string) => Promise<void>;
    saveRecovery: (
      documentId: string,
      name: string,
      documentJson: string,
    ) => Promise<void>;
    listRecovery: () => Promise<RecoverySnapshot[]>;
    clearRecovery: (documentId: string) => Promise<void>;
  };
  export: {
    saveFile: (request: ExportSaveRequest) => Promise<ExportSaveResult>;
  };
}
