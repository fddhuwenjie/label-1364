import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { TabInfo } from '../types/tab'

type ViewMode = 'split' | 'preview' | 'editor'

interface EditorState {
  tabs: TabInfo[]
  activeTabId: string | null
  isDarkMode: boolean
  fontSize: number
  showLineNumbers: boolean
  syncScroll: boolean
  viewMode: ViewMode

  getActiveTab: () => TabInfo | undefined

  addTab: (tab: TabInfo) => void
  closeTab: (tabId: string) => TabInfo | undefined
  setActiveTab: (tabId: string) => void
  updateTabContent: (tabId: string, content: string) => void
  updateTabScroll: (tabId: string, scrollTop: number, scrollHeight: number) => void
  updateTabFile: (tabId: string, data: { name?: string; path?: string | null; content?: string; lastModified?: number }) => void
  markTabSaved: (tabId: string) => void
  reorderTabs: (oldIndex: number, newIndex: number) => void

  toggleDarkMode: () => void
  setFontSize: (size: number) => void
  setShowLineNumbers: (show: boolean) => void
  setSyncScroll: (sync: boolean) => void
  setViewMode: (mode: ViewMode) => void
}

const DEFAULT_CONTENT = `# 欢迎使用 MarkFlow

> 一款精美、高效、完全离线可用的 Markdown 编辑器

## 功能特性

- ✏️ **实时预览** - 边写边看，所见即所得
- 🎨 **主题切换** - 支持亮色/暗色主题
- 📝 **完整语法** - 支持 CommonMark + GFM 扩展
- 🧮 **数学公式** - KaTeX 渲染支持
- 📊 **流程图** - Mermaid 图表支持

## Markdown 示例

### 代码块

\`\`\`javascript
function greet(name) {
  console.log(\`Hello, \${name}!\`);
}

greet('MarkFlow');
\`\`\`

### 表格

| 功能 | 状态 | 说明 |
|------|------|------|
| 实时预览 | ✅ | 同步滚动 |
| 主题切换 | ✅ | 亮色/暗色 |
| 文件管理 | ✅ | 新建/打开/保存 |

### 任务列表

- [x] 完成编辑器集成
- [x] 实现实时预览
- [ ] 添加更多主题

### 引用

> 好的工具能让写作变成一种享受。
> 
> — MarkFlow Team

### 数学公式

行内公式：$E = mc^2$

块级公式：

$
\\sum_{i=1}^{n} i = \\frac{n(n+1)}{2}
$

---

开始编写你的 Markdown 文档吧！ 🚀
`

export function createDefaultTab(overrides?: Partial<Omit<TabInfo, 'id'>>): TabInfo {
  return {
    id: crypto.randomUUID(),
    name: 'untitled.md',
    path: null,
    content: DEFAULT_CONTENT,
    lastModified: Date.now(),
    isModified: false,
    scrollTop: 0,
    scrollHeight: 0,
    ...overrides,
  }
}

export const useEditorStore = create<EditorState>()(
  persist(
    (set, get) => ({
      tabs: [],
      activeTabId: null,
      isDarkMode: false,
      fontSize: 15,
      showLineNumbers: true,
      syncScroll: true,
      viewMode: 'split',

      getActiveTab: () => {
        const { tabs, activeTabId } = get()
        return tabs.find((t) => t.id === activeTabId)
      },

      addTab: (tab: TabInfo) => {
        const { tabs } = get()
        const existing = tabs.find((t) => t.path && t.path === tab.path)
        if (existing) {
          set({ activeTabId: existing.id })
          return
        }
        set({ tabs: [...tabs, tab], activeTabId: tab.id })
      },

      closeTab: (tabId: string) => {
        const { tabs, activeTabId } = get()
        const index = tabs.findIndex((t) => t.id === tabId)
        if (index === -1) return undefined

        const closedTab = tabs[index]
        const newTabs = tabs.filter((t) => t.id !== tabId)

        let newActiveTabId = activeTabId
        if (activeTabId === tabId) {
          if (newTabs.length > 0) {
            const nextIndex = Math.min(index, newTabs.length - 1)
            newActiveTabId = newTabs[nextIndex].id
          } else {
            newActiveTabId = null
          }
        }

        set({ tabs: newTabs, activeTabId: newActiveTabId })
        return closedTab
      },

      setActiveTab: (tabId: string) => {
        set({ activeTabId: tabId })
      },

      updateTabContent: (tabId: string, content: string) => {
        set((state) => ({
          tabs: state.tabs.map((t) =>
            t.id === tabId ? { ...t, content, isModified: true } : t
          ),
        }))
      },

      updateTabScroll: (tabId: string, scrollTop: number, scrollHeight: number) => {
        set((state) => ({
          tabs: state.tabs.map((t) =>
            t.id === tabId ? { ...t, scrollTop, scrollHeight } : t
          ),
        }))
      },

      updateTabFile: (tabId: string, data: { name?: string; path?: string | null; content?: string; lastModified?: number }) => {
        set((state) => ({
          tabs: state.tabs.map((t) =>
            t.id === tabId ? { ...t, ...data } : t
          ),
        }))
      },

      markTabSaved: (tabId: string) => {
        set((state) => ({
          tabs: state.tabs.map((t) =>
            t.id === tabId ? { ...t, isModified: false } : t
          ),
        }))
      },

      reorderTabs: (oldIndex: number, newIndex: number) => {
        set((state) => {
          const newTabs = [...state.tabs]
          const [moved] = newTabs.splice(oldIndex, 1)
          newTabs.splice(newIndex, 0, moved)
          return { tabs: newTabs }
        })
      },

      toggleDarkMode: () => {
        set((state) => ({ isDarkMode: !state.isDarkMode }))
      },

      setFontSize: (size: number) => {
        set({ fontSize: Math.max(12, Math.min(24, size)) })
      },

      setShowLineNumbers: (show: boolean) => {
        set({ showLineNumbers: show })
      },

      setSyncScroll: (sync: boolean) => {
        set({ syncScroll: sync })
      },

      setViewMode: (mode: ViewMode) => {
        set({ viewMode: mode })
      },
    }),
    {
      name: 'markflow-storage',
      partialize: (state) => ({
        isDarkMode: state.isDarkMode,
        fontSize: state.fontSize,
        showLineNumbers: state.showLineNumbers,
        syncScroll: state.syncScroll,
        viewMode: state.viewMode,
      }),
    }
  )
)
