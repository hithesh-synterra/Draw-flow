import type { DiagramStudioApi } from '../../electron/ipc/channels';

declare global {
  interface Window {
    diagramStudio?: DiagramStudioApi;
  }
}

export {};