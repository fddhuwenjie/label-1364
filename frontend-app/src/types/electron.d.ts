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

declare global {
  interface Window {
    electronAPI?: ElectronAPI
  }
}

export {}
