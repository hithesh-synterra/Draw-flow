import { contextBridge, ipcRenderer } from "electron";
import {
  IPC_CHANNELS,
  type AppInfo,
  type DiagramStudioApi,
  type OpenedDiagramResult,
  type PersistedProject,
  type PingResult,
  type RecoverySnapshot,
  type SerializedDiagramDocument,
  type ExportSaveRequest,
  type ExportSaveResult,
} from "./ipc/channels";

const api: DiagramStudioApi = {
  system: {
    getAppInfo: (): Promise<AppInfo> =>
      ipcRenderer.invoke(IPC_CHANNELS.SYSTEM_GET_APP_INFO) as Promise<AppInfo>,
    ping: (message?: string): Promise<PingResult> =>
      ipcRenderer.invoke(
        IPC_CHANNELS.SYSTEM_PING,
        message,
      ) as Promise<PingResult>,
  },
  projects: {
    list: (): Promise<PersistedProject[]> =>
      ipcRenderer.invoke(IPC_CHANNELS.PROJECTS_LIST) as Promise<
        PersistedProject[]
      >,
    create: (document: SerializedDiagramDocument): Promise<PersistedProject> =>
      ipcRenderer.invoke(
        IPC_CHANNELS.PROJECTS_CREATE,
        document,
      ) as Promise<PersistedProject>,
    open: (projectId: string): Promise<OpenedDiagramResult> =>
      ipcRenderer.invoke(
        IPC_CHANNELS.PROJECTS_OPEN,
        projectId,
      ) as Promise<OpenedDiagramResult>,
    openFromDialog: (): Promise<OpenedDiagramResult | null> =>
      ipcRenderer.invoke(
        IPC_CHANNELS.PROJECTS_OPEN_DIALOG,
      ) as Promise<OpenedDiagramResult | null>,
    save: (document: SerializedDiagramDocument): Promise<PersistedProject> =>
      ipcRenderer.invoke(
        IPC_CHANNELS.PROJECTS_SAVE,
        document,
      ) as Promise<PersistedProject>,
    saveAs: (
      document: SerializedDiagramDocument,
    ): Promise<PersistedProject | null> =>
      ipcRenderer.invoke(
        IPC_CHANNELS.PROJECTS_SAVE_AS,
        document,
      ) as Promise<PersistedProject | null>,
    rename: (
      projectId: string,
      name: string,
    ): Promise<PersistedProject | null> =>
      ipcRenderer.invoke(
        IPC_CHANNELS.PROJECTS_RENAME,
        projectId,
        name,
      ) as Promise<PersistedProject | null>,
    toggleFavorite: (projectId: string): Promise<PersistedProject | null> =>
      ipcRenderer.invoke(
        IPC_CHANNELS.PROJECTS_TOGGLE_FAVORITE,
        projectId,
      ) as Promise<PersistedProject | null>,
    delete: (projectId: string): Promise<void> =>
      ipcRenderer.invoke(
        IPC_CHANNELS.PROJECTS_DELETE,
        projectId,
      ) as Promise<void>,
    saveRecovery: (
      documentId: string,
      name: string,
      documentJson: string,
    ): Promise<void> =>
      ipcRenderer.invoke(
        IPC_CHANNELS.PROJECTS_SAVE_RECOVERY,
        documentId,
        name,
        documentJson,
      ) as Promise<void>,
    listRecovery: (): Promise<RecoverySnapshot[]> =>
      ipcRenderer.invoke(IPC_CHANNELS.PROJECTS_LIST_RECOVERY) as Promise<
        RecoverySnapshot[]
      >,
    clearRecovery: (documentId: string): Promise<void> =>
      ipcRenderer.invoke(
        IPC_CHANNELS.PROJECTS_CLEAR_RECOVERY,
        documentId,
      ) as Promise<void>,
  },
  export: {
    saveFile: (request: ExportSaveRequest): Promise<ExportSaveResult> =>
      ipcRenderer.invoke(
        IPC_CHANNELS.EXPORT_SAVE_FILE,
        request,
      ) as Promise<ExportSaveResult>,
  },
};

contextBridge.exposeInMainWorld("diagramStudio", api);
