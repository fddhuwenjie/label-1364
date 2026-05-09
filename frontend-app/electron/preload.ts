import { contextBridge, ipcRenderer, IpcRendererEvent } from 'electron'

export interface OpenFileResult {
  success: boolean
  path?: string
  content?: string
  name?: string
  error?: string
  canceled?: boolean
}

export interface SaveFileResult {
  success: boolean
  path?: string
  error?: string
  canceled?: boolean
}

export interface FileOpenedData {
  path: string
  content: string
}

export type ViewMode = 'split' | 'editor' | 'preview'

export interface ElectronAPI {
  // 文件操作
  openFile: () => Promise<OpenFileResult>
  saveFile: (content: string, defaultName: string) => Promise<SaveFileResult>
  saveFileDirect: (path: string, content: string) => Promise<{ success: boolean; error?: string }>
  exportHTML: (html: string, defaultName: string) => Promise<SaveFileResult>

  // 菜单事件监听
  onMenuNew: (callback: () => void) => void
  onMenuSave: (callback: () => void) => void
  onMenuSaveAs: (callback: () => void) => void
  onMenuExportHTML: (callback: () => void) => void
  onMenuView: (callback: (mode: ViewMode) => void) => void
  onMenuToggleTheme: (callback: () => void) => void
  onFileOpened: (callback: (data: FileOpenedData) => void) => void

  // 移除监听
  removeAllListeners: (channel: string) => void

  // 平台信息
  platform: NodeJS.Platform
}

contextBridge.exposeInMainWorld('electronAPI', {
  // 文件操作
  openFile: (): Promise<OpenFileResult> => ipcRenderer.invoke('open-file'),
  saveFile: (content: string, defaultName: string): Promise<SaveFileResult> => 
    ipcRenderer.invoke('save-file', { content, defaultName }),
  saveFileDirect: (path: string, content: string): Promise<{ success: boolean; error?: string }> => 
    ipcRenderer.invoke('save-file-direct', { path, content }),
  exportHTML: (html: string, defaultName: string): Promise<SaveFileResult> => 
    ipcRenderer.invoke('export-html', { html, defaultName }),

  // 菜单事件监听
  onMenuNew: (callback: () => void): void => {
    ipcRenderer.on('menu-new', callback)
  },
  onMenuSave: (callback: () => void): void => {
    ipcRenderer.on('menu-save', callback)
  },
  onMenuSaveAs: (callback: () => void): void => {
    ipcRenderer.on('menu-save-as', callback)
  },
  onMenuExportHTML: (callback: () => void): void => {
    ipcRenderer.on('menu-export-html', callback)
  },
  onMenuView: (callback: (mode: ViewMode) => void): void => {
    ipcRenderer.on('menu-view', (_event: IpcRendererEvent, mode: ViewMode) => callback(mode))
  },
  onMenuToggleTheme: (callback: () => void): void => {
    ipcRenderer.on('menu-toggle-theme', callback)
  },
  onFileOpened: (callback: (data: FileOpenedData) => void): void => {
    ipcRenderer.on('file-opened', (_event: IpcRendererEvent, data: FileOpenedData) => callback(data))
  },

  // 移除监听
  removeAllListeners: (channel: string): void => {
    ipcRenderer.removeAllListeners(channel)
  },

  // 平台信息
  platform: process.platform
} as ElectronAPI)
