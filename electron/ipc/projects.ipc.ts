import { basename } from "node:path";
import { BrowserWindow, dialog, ipcMain } from "electron";
import {
  approveExternalFilePath,
  assertValidProjectId,
  deleteManagedDiagramFile,
  readDiagramFile,
  resolveManagedDiagramPath,
  sanitizeDiagramFilename,
  validateDiagramDocumentPayload,
  writeDiagramFileAtomic,
} from "../services/diagramFiles";
import {
  clearRecoverySnapshot,
  deleteProjectFromDb,
  getProjectById,
  listProjects,
  listRecoverySnapshots,
  renameProjectInDb,
  saveRecoverySnapshot,
  toggleProjectFavoriteInDb,
  upsertProject,
} from "../services/projectDb";
import {
  IPC_CHANNELS,
  type OpenedDiagramResult,
  type PersistedProject,
  type RecoverySnapshot,
  type SerializedDiagramDocument,
} from "./channels";

const MAX_NAME_LENGTH = 120;
const MAX_RECOVERY_BYTES = 10 * 1024 * 1024;

function validateIdInput(input: unknown): string {
  if (typeof input !== "string") {
    throw new Error("Invalid project ID: expected a string.");
  }
  assertValidProjectId(input);
  return input;
}

function validateNameInput(input: unknown): string {
  if (typeof input !== "string") {
    throw new Error("Invalid diagram name: expected a string.");
  }
  const trimmed = input.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_NAME_LENGTH) {
    throw new Error(
      `Invalid diagram name: must be 1 to ${MAX_NAME_LENGTH} characters.`,
    );
  }
  return trimmed;
}

export function registerProjectIpcHandlers(): void {
  ipcMain.handle(IPC_CHANNELS.PROJECTS_LIST, (): PersistedProject[] => {
    return listProjects();
  });

  ipcMain.handle(
    IPC_CHANNELS.PROJECTS_CREATE,
    (_event, rawDocument: unknown): PersistedProject => {
      const doc = validateDiagramDocumentPayload(rawDocument);
      assertValidProjectId(doc.id);

      const filePath = resolveManagedDiagramPath(doc.id);
      writeDiagramFileAtomic(filePath, doc);

      return upsertProject({
        id: doc.id,
        name: doc.name,
        category: doc.metadata.category,
        filePath,
        nodeCount: doc.nodes.length,
        isFavorite: false,
        createdAt: doc.metadata.createdAt,
        updatedAt: doc.metadata.updatedAt,
      });
    },
  );

  ipcMain.handle(
    IPC_CHANNELS.PROJECTS_OPEN,
    (_event, rawId: unknown): OpenedDiagramResult => {
      const id = validateIdInput(rawId);
      const project = getProjectById(id);
      if (!project) {
        throw new Error("Diagram project not found in local database.");
      }

      // Approve the trusted path already stored in SQLite for this session
      approveExternalFilePath(project.filePath);
      const document = readDiagramFile(
        project.filePath,
      ) as SerializedDiagramDocument;

      return { project, document };
    },
  );

  ipcMain.handle(
    IPC_CHANNELS.PROJECTS_OPEN_DIALOG,
    async (event): Promise<OpenedDiagramResult | null> => {
      const owner = BrowserWindow.fromWebContents(event.sender);
      const dialogOptions: Electron.OpenDialogOptions = {
        title: "Open Diagram",
        properties: ["openFile"],
        filters: [
          { name: "Diagram Studio (*.dgm)", extensions: ["dgm", "json"] },
        ],
      };

      const result = owner
        ? await dialog.showOpenDialog(owner, dialogOptions)
        : await dialog.showOpenDialog(dialogOptions);

      const chosenPath = result.filePaths[0];
      if (result.canceled || !chosenPath) {
        return null;
      }

      const approvedPath = approveExternalFilePath(chosenPath);
      const document = readDiagramFile(
        approvedPath,
      ) as SerializedDiagramDocument;
      const now = new Date().toISOString();

      const existing = getProjectById(document.id);
      const project = upsertProject({
        id: document.id,
        name: document.name,
        category: document.metadata.category,
        filePath: approvedPath,
        nodeCount: document.nodes.length,
        isFavorite: existing?.isFavorite ?? false,
        createdAt: existing?.createdAt ?? document.metadata.createdAt,
        updatedAt: now,
      });

      return { project, document };
    },
  );

  ipcMain.handle(
    IPC_CHANNELS.PROJECTS_SAVE,
    (_event, rawDocument: unknown): PersistedProject => {
      const doc = validateDiagramDocumentPayload(rawDocument);
      assertValidProjectId(doc.id);

      const existing = getProjectById(doc.id);
      const targetPath = existing
        ? approveExternalFilePath(existing.filePath)
        : resolveManagedDiagramPath(doc.id);

      const now = new Date().toISOString();
      const updatedDoc = {
        ...doc,
        metadata: {
          ...doc.metadata,
          createdAt: existing?.createdAt ?? doc.metadata.createdAt,
          updatedAt: now,
        },
      };

      writeDiagramFileAtomic(targetPath, updatedDoc);
      clearRecoverySnapshot(doc.id);

      return upsertProject({
        id: doc.id,
        name: updatedDoc.name,
        category: updatedDoc.metadata.category,
        filePath: targetPath,
        nodeCount: updatedDoc.nodes.length,
        isFavorite: existing?.isFavorite ?? false,
        createdAt: updatedDoc.metadata.createdAt,
        updatedAt: now,
      });
    },
  );

  ipcMain.handle(
    IPC_CHANNELS.PROJECTS_SAVE_AS,
    async (event, rawDocument: unknown): Promise<PersistedProject | null> => {
      const doc = validateDiagramDocumentPayload(rawDocument);
      assertValidProjectId(doc.id);

      const owner = BrowserWindow.fromWebContents(event.sender);
      const dialogOptions: Electron.SaveDialogOptions = {
        title: "Save Diagram As",
        defaultPath: sanitizeDiagramFilename(doc.name),
        filters: [{ name: "Diagram Studio (*.dgm)", extensions: ["dgm"] }],
      };

      const result = owner
        ? await dialog.showSaveDialog(owner, dialogOptions)
        : await dialog.showSaveDialog(dialogOptions);

      if (result.canceled || !result.filePath) {
        return null;
      }

      const finalPath = result.filePath.toLowerCase().endsWith(".dgm")
        ? result.filePath
        : `${result.filePath}.dgm`;

      const approvedPath = approveExternalFilePath(finalPath);
      const chosenName = basename(approvedPath).replace(/\.dgm$/i, "");
      const now = new Date().toISOString();
      const existing = getProjectById(doc.id);

      const updatedDoc = {
        ...doc,
        name: chosenName || doc.name,
        metadata: {
          ...doc.metadata,
          createdAt: existing?.createdAt ?? doc.metadata.createdAt,
          updatedAt: now,
        },
      };

      writeDiagramFileAtomic(approvedPath, updatedDoc);
      clearRecoverySnapshot(doc.id);

      return upsertProject({
        id: doc.id,
        name: updatedDoc.name,
        category: updatedDoc.metadata.category,
        filePath: approvedPath,
        nodeCount: updatedDoc.nodes.length,
        isFavorite: existing?.isFavorite ?? false,
        createdAt: updatedDoc.metadata.createdAt,
        updatedAt: now,
      });
    },
  );

  ipcMain.handle(
    IPC_CHANNELS.PROJECTS_RENAME,
    (_event, rawId: unknown, rawName: unknown): PersistedProject | null => {
      const id = validateIdInput(rawId);
      const name = validateNameInput(rawName);
      const project = getProjectById(id);
      if (!project) {
        return null;
      }

      const now = new Date().toISOString();
      const approvedPath = approveExternalFilePath(project.filePath);
      const currentDoc = readDiagramFile(approvedPath);
      writeDiagramFileAtomic(approvedPath, {
        ...currentDoc,
        name,
        metadata: {
          ...currentDoc.metadata,
          updatedAt: now,
        },
      });

      return renameProjectInDb(id, name, now);
    },
  );

  ipcMain.handle(
    IPC_CHANNELS.PROJECTS_TOGGLE_FAVORITE,
    (_event, rawId: unknown): PersistedProject | null => {
      const id = validateIdInput(rawId);
      return toggleProjectFavoriteInDb(id);
    },
  );

  ipcMain.handle(
    IPC_CHANNELS.PROJECTS_DELETE,
    (_event, rawId: unknown): void => {
      const id = validateIdInput(rawId);
      const project = getProjectById(id);
      if (project) {
        deleteManagedDiagramFile(project.filePath);
      }
      deleteProjectFromDb(id);
    },
  );

  ipcMain.handle(
    IPC_CHANNELS.PROJECTS_SAVE_RECOVERY,
    (
      _event,
      rawId: unknown,
      rawName: unknown,
      rawJson: unknown,
    ): void => {
      const documentId = validateIdInput(rawId);
      const name = validateNameInput(rawName);
      if (
        typeof rawJson !== "string" ||
        rawJson.length === 0 ||
        rawJson.length > MAX_RECOVERY_BYTES
      ) {
        throw new Error("Invalid recovery snapshot payload.");
      }

      saveRecoverySnapshot({
        documentId,
        name,
        documentJson: rawJson,
        updatedAt: new Date().toISOString(),
      });
    },
  );

  ipcMain.handle(
    IPC_CHANNELS.PROJECTS_LIST_RECOVERY,
    (): RecoverySnapshot[] => {
      return listRecoverySnapshots();
    },
  );

  ipcMain.handle(
    IPC_CHANNELS.PROJECTS_CLEAR_RECOVERY,
    (_event, rawId: unknown): void => {
      const documentId = validateIdInput(rawId);
      clearRecoverySnapshot(documentId);
    },
  );
}