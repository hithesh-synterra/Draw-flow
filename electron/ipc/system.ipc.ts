import { app, ipcMain } from 'electron';
import { IPC_CHANNELS, type AppInfo, type PingResult } from './channels';

const MAX_PING_LENGTH = 128;

function validatePingMessage(input: unknown): string {
  if (input === undefined) {
    return 'pong';
  }

  if (typeof input !== 'string') {
    throw new Error('Invalid ping payload: expected a string.');
  }

  const trimmed = input.trim();
  if (trimmed.length === 0) {
    throw new Error('Invalid ping payload: message cannot be empty.');
  }

  if (trimmed.length > MAX_PING_LENGTH) {
    throw new Error(`Invalid ping payload: max length is ${MAX_PING_LENGTH} characters.`);
  }

  return trimmed;
}

export function registerSystemIpcHandlers(): void {
  ipcMain.handle(IPC_CHANNELS.SYSTEM_GET_APP_INFO, (): AppInfo => {
    return {
      name: app.getName(),
      version: app.getVersion(),
      platform: process.platform,
      arch: process.arch,
      electronVersion: process.versions.electron ?? 'unknown',
      chromeVersion: process.versions.chrome ?? 'unknown',
      nodeVersion: process.versions.node ?? 'unknown'
    };
  });

  ipcMain.handle(IPC_CHANNELS.SYSTEM_PING, (_event, message?: unknown): PingResult => {
    const validated = validatePingMessage(message);
    return {
      ok: true,
      timestamp: new Date().toISOString(),
      echo: validated
    };
  });
}