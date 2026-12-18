import { join } from "node:path";
import { app, BrowserWindow, session } from "electron";
import { registerSystemIpcHandlers } from "./ipc/system.ipc";
import { registerProjectIpcHandlers } from "./ipc/projects.ipc";
import { closeProjectDb } from "./services/projectDb";
import { registerExportIpcHandlers } from './ipc/export.ipc';

const DEV_SERVER_URL = process.env["ELECTRON_RENDERER_URL"];

function buildCspHeader(): string {
  if (DEV_SERVER_URL) {
    const devOrigin = new URL(DEV_SERVER_URL).origin;
    const wsOrigin = devOrigin.replace(/^http/, "ws");
    return [
      "default-src 'self'",
      `script-src 'self' 'unsafe-inline' ${devOrigin}`,
      "style-src 'self' 'unsafe-inline'",
      `connect-src 'self' ${devOrigin} ${wsOrigin}`,
      "img-src 'self' data: blob:",
      "font-src 'self' data:",
      "object-src 'none'",
      "base-uri 'self'",
      "frame-ancestors 'none'",
    ].join("; ");
  }

  return [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "connect-src 'self'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}

function configureSecurityHeaders(): void {
  const csp = buildCspHeader();

  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    const responseHeaders = details.responseHeaders ?? {};
    callback({
      responseHeaders: {
        ...responseHeaders,
        "Content-Security-Policy": [csp],
      },
    });
  });
}

function createMainWindow(): BrowserWindow {
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 640,
    show: false,
    title: "Diagram Studio",
    backgroundColor: "#ffffff",
    webPreferences: {
      preload: join(__dirname, "../preload/index.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
    },
  });

  mainWindow.once("ready-to-show", () => {
    mainWindow.show();
  });

  mainWindow.webContents.setWindowOpenHandler(() => {
    return { action: "deny" };
  });

  mainWindow.webContents.on("will-navigate", (event, targetUrl) => {
    if (DEV_SERVER_URL) {
      const allowedOrigin = new URL(DEV_SERVER_URL).origin;
      if (new URL(targetUrl).origin === allowedOrigin) {
        return;
      }
    }
    event.preventDefault();
  });

  if (DEV_SERVER_URL) {
    void mainWindow.loadURL(DEV_SERVER_URL);
  } else {
    void mainWindow.loadFile(join(__dirname, "../renderer/index.html"));
  }

  return mainWindow;
}
app.whenReady().then(() => {
  app.setName('Diagram Studio');
  configureSecurityHeaders();
  registerSystemIpcHandlers();
  registerProjectIpcHandlers();
  registerExportIpcHandlers();
  createMainWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on("will-quit", () => {
  closeProjectDb();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});