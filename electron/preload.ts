import { contextBridge, ipcRenderer } from 'electron';
import { IPC_CHANNELS, type AppInfo, type DiagramStudioApi, type PingResult } from './ipc/channels';

const api: DiagramStudioApi = {
  system: {
    getAppInfo: (): Promise<AppInfo> =>
      ipcRenderer.invoke(IPC_CHANNELS.SYSTEM_GET_APP_INFO) as Promise<AppInfo>,
    ping: (message?: string): Promise<PingResult> =>
      ipcRenderer.invoke(IPC_CHANNELS.SYSTEM_PING, message) as Promise<PingResult>
  }
};

contextBridge.exposeInMainWorld('diagramStudio', api);