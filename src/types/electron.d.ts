interface ElectronAPI {
  saveFile(options?: Electron.SaveDialogOptions): Promise<Electron.SaveDialogReturnValue>;
  openFile(options?: Electron.OpenDialogOptions): Promise<Electron.OpenDialogReturnValue>;
  getVersion(): Promise<string>;
  storeGet(key: string): Promise<string>;
  storeSet(key: string, value: string): Promise<void>;
  storeGetAll(): Promise<Record<string, string>>;
  storeSetAll(data: Record<string, string>): Promise<void>;

  onUpdaterEvent(callback: (event: { type: string; data: any }) => void): () => void;
  triggerUpdate(): Promise<void>;
  installUpdate(): Promise<void>;
}

interface Window {
  electronAPI: ElectronAPI;
}
