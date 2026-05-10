import { useEffect } from 'react'
import { useEditorStore, createDefaultTab } from '../stores/editorStore'
import { renderMarkdown } from '../utils/markdown'
import { getFileName } from '../utils/path'

export const isElectron = !!window.electronAPI

export function useElectronMenu() {
  const {
    addTab,
    setViewMode,
    toggleDarkMode,
  } = useEditorStore()

  useEffect(() => {
    if (!isElectron || !window.electronAPI) return

    const api = window.electronAPI

    api.onMenuNew(() => {
      const tab = createDefaultTab()
      addTab(tab)
    })

    api.onMenuSave(async () => {
      const state = useEditorStore.getState()
      const currentActiveTabId = state.activeTabId
      if (!currentActiveTabId) return
      const currentTab = state.tabs.find((t) => t.id === currentActiveTabId)
      if (!currentTab) return
      if (currentTab.path && currentTab.path !== currentTab.name) {
        const result = await api.saveFileDirect(currentTab.path, currentTab.content)
        if (result.success) {
          state.markTabSaved(currentActiveTabId)
        }
      } else {
        const result = await api.saveFile(currentTab.content, currentTab.name)
        if (result.success && result.path) {
          state.updateTabFile(currentActiveTabId, {
            path: result.path,
            name: getFileName(result.path),
          })
          state.markTabSaved(currentActiveTabId)
        }
      }
    })

    api.onMenuSaveAs(async () => {
      const state = useEditorStore.getState()
      const currentActiveTabId = state.activeTabId
      if (!currentActiveTabId) return
      const currentTab = state.tabs.find((t) => t.id === currentActiveTabId)
      if (!currentTab) return
      const result = await api.saveFile(currentTab.content, currentTab.name)
      if (result.success && result.path) {
        state.updateTabFile(currentActiveTabId, {
          path: result.path,
          name: getFileName(result.path),
        })
        state.markTabSaved(currentActiveTabId)
      }
    })

    api.onMenuExportHTML(async () => {
      const state = useEditorStore.getState()
      const currentTab = state.tabs.find((t) => t.id === state.activeTabId)
      if (!currentTab) return
      const html = renderMarkdown(currentTab.content)
      await api.exportHTML(html, currentTab.name)
    })

    api.onMenuView((mode) => {
      setViewMode(mode)
    })

    api.onMenuToggleTheme(() => {
      toggleDarkMode()
    })

    api.onFileOpened((data) => {
      const tab = createDefaultTab({
        name: getFileName(data.path),
        path: data.path,
        content: data.content,
      })
      addTab(tab)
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
  }, [addTab, setViewMode, toggleDarkMode])
}
