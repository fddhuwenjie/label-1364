import { useEffect } from 'react'
import { useEditorStore } from '../stores/editorStore'
import { renderMarkdown } from '../utils/markdown'
import { getFileName } from '../utils/path'

export const isElectron = !!window.electronAPI

export function useElectronMenu() {
  const {
    setCurrentFile,
    setIsModified,
    setViewMode,
    toggleDarkMode,
    resetFile,
  } = useEditorStore()

  useEffect(() => {
    if (!isElectron || !window.electronAPI) return

    const api = window.electronAPI

    // 新建文件
    api.onMenuNew(() => {
      resetFile()
    })

    // 保存文件（Cmd/Ctrl+S）
    api.onMenuSave(async () => {
      const { currentFile } = useEditorStore.getState()
      if (currentFile.path && currentFile.path !== currentFile.name) {
        // 已有路径，直接覆盖保存到当前文件
        const result = await api.saveFileDirect(currentFile.path, currentFile.content)
        if (result.success) {
          setIsModified(false)
        }
      } else {
        // 没有路径，弹出另存为对话框
        const result = await api.saveFile(currentFile.content, currentFile.name)
        if (result.success && result.path) {
          setCurrentFile({
            ...currentFile,
            path: result.path,
            name: getFileName(result.path),
          })
          setIsModified(false)
        }
      }
    })

    // 另存为（Cmd/Ctrl+Shift+S）
    api.onMenuSaveAs(async () => {
      const { currentFile } = useEditorStore.getState()
      const result = await api.saveFile(currentFile.content, currentFile.name)
      if (result.success && result.path) {
        setCurrentFile({
          ...currentFile,
          path: result.path,
          name: getFileName(result.path),
        })
        setIsModified(false)
      }
    })

    // 导出 HTML
    api.onMenuExportHTML(async () => {
      const { currentFile } = useEditorStore.getState()
      const html = renderMarkdown(currentFile.content)
      await api.exportHTML(html, currentFile.name)
    })

    // 切换视图
    api.onMenuView((mode) => {
      setViewMode(mode)
    })

    // 切换主题
    api.onMenuToggleTheme(() => {
      toggleDarkMode()
    })

    // 文件打开（从菜单栏打开）
    api.onFileOpened((data) => {
      setCurrentFile({
        name: getFileName(data.path),
        path: data.path,
        content: data.content,
        lastModified: Date.now(),
      })
      setIsModified(false)
    })

    return () => {
      api.removeAllListeners('menu-new')
      api.removeAllListeners('menu-save')
      api.removeAllListeners('menu-save-as')
      api.removeAllListeners('menu-export-html')
      api.removeAllListeners('menu-view')
      api.removeAllListeners('menu-toggle-theme')
      api.removeAllListeners('file-opened')
    }
  }, [setCurrentFile, setIsModified, setViewMode, toggleDarkMode, resetFile])
}
