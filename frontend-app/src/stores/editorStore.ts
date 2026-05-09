import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface FileInfo {
  name: string
  path: string | null
  content: string
  lastModified: number
}

interface EditorState {
  // 当前文件
  currentFile: FileInfo
  // 是否已修改
  isModified: boolean
  // 主题模式
  isDarkMode: boolean
  // 字体大小
  fontSize: number
  // 显示行号
  showLineNumbers: boolean
  // 同步滚动
  syncScroll: boolean
  // 预览模式: 'split' | 'preview' | 'editor'
  viewMode: 'split' | 'preview' | 'editor'

  // Actions
  setContent: (content: string) => void
  setCurrentFile: (file: FileInfo) => void
  setIsModified: (modified: boolean) => void
  toggleDarkMode: () => void
  setFontSize: (size: number) => void
  setShowLineNumbers: (show: boolean) => void
  setSyncScroll: (sync: boolean) => void
  setViewMode: (mode: 'split' | 'preview' | 'editor') => void
  resetFile: () => void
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

const DEFAULT_FILE: FileInfo = {
  name: 'untitled.md',
  path: null,
  content: DEFAULT_CONTENT,
  lastModified: Date.now(),
}

export const useEditorStore = create<EditorState>()(
  persist(
    (set) => ({
      currentFile: DEFAULT_FILE,
      isModified: false,
      isDarkMode: false,
      fontSize: 15,
      showLineNumbers: true,
      syncScroll: true,
      viewMode: 'split',

      setContent: (content: string) => {
        set((state) => ({
          currentFile: { ...state.currentFile, content },
          isModified: true,
        }))
      },

      setCurrentFile: (file: FileInfo) => {
        set({ currentFile: file, isModified: false })
      },

      setIsModified: (modified: boolean) => {
        set({ isModified: modified })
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

      setViewMode: (mode: 'split' | 'preview' | 'editor') => {
        set({ viewMode: mode })
      },

      resetFile: () => {
        set({ currentFile: DEFAULT_FILE, isModified: false })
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
