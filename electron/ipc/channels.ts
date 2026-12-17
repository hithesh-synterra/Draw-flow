export const IPC_CHANNELS = {
  SYSTEM_GET_APP_INFO: 'system:get-app-info',
  SYSTEM_PING: 'system:ping'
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

export interface DiagramStudioApi {
  system: {
    getAppInfo: () => Promise<AppInfo>;
    ping: (message?: string) => Promise<PingResult>;
  };
}