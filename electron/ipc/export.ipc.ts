import { renameSync, writeFileSync } from "node:fs";
import { BrowserWindow, dialog, ipcMain } from "electron";
import { z } from "zod";
import { IPC_CHANNELS, type ExportSaveResult } from "./channels";

const ExportRequestSchema = z.object({
  suggestedName: z.string().min(1).max(120),
  content: z
    .string()
    .min(1)
    .max(25 * 1024 * 1024),
});

function sanitizeBaseName(name: string): string {
  const cleaned = name
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, "-")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);

  return cleaned || "diagram-export";
}

function writeTextAtomic(targetPath: string, content: string): void {
  const tempPath = `${targetPath}.tmp`;
  writeFileSync(tempPath, content, "utf8");
  renameSync(tempPath, targetPath);
}

export function registerExportIpcHandlers(): void {
  ipcMain.handle(
    IPC_CHANNELS.EXPORT_SAVE_FILE,
    async (event, rawRequest: unknown): Promise<ExportSaveResult> => {
      const parsed = ExportRequestSchema.safeParse(rawRequest);
      if (!parsed.success) {
        throw new Error("Invalid JSON export request payload.");
      }

      const { suggestedName, content } = parsed.data;
      const safeName = sanitizeBaseName(suggestedName);

      const owner = BrowserWindow.fromWebContents(event.sender);
      const saveOptions: Electron.SaveDialogOptions = {
        title: "Export Diagram as JSON",
        defaultPath: `${safeName}.json`,
        filters: [{ name: "JSON Diagram", extensions: ["json"] }],
      };

      const dialogResult = owner
        ? await dialog.showSaveDialog(owner, saveOptions)
        : await dialog.showSaveDialog(saveOptions);

      if (dialogResult.canceled || !dialogResult.filePath) {
        return { canceled: true };
      }

      const targetPath = dialogResult.filePath.toLowerCase().endsWith(".json")
        ? dialogResult.filePath
        : `${dialogResult.filePath}.json`;

      writeTextAtomic(targetPath, content);

      return { canceled: false, filePath: targetPath };
    },
  );
}
