import React, { useCallback, useMemo, useRef } from 'react'
import CodeMirror from '@uiw/react-codemirror'
import { markdown, markdownLanguage } from '@codemirror/lang-markdown'
import { languages } from '@codemirror/language-data'
import { EditorView } from '@codemirror/view'
import { useEditorStore } from '../stores/editorStore'
import logger from '../utils/logger'

interface EditorProps {
  onScroll?: (firstVisibleLine: number) => void
}

const Editor: React.FC<EditorProps> = React.memo(({ onScroll }) => {
  const editorViewRef = useRef<EditorView | null>(null)
  const {
    currentFile,
    isDarkMode,
    fontSize,
    showLineNumbers,
    setContent,
  } = useEditorStore()

  // 处理内容变化
  const handleChange = useCallback(
    (value: string) => {
      try {
        setContent(value)
      } catch (error) {
        logger.error('编辑器内容更新失败', error)
      }
    },
    [setContent]
  )

  // 自定义主题 - 精致的编辑器样式
  const theme = useMemo(
    () =>
      EditorView.theme({
        '&': {
          height: '100%',
          fontSize: `${fontSize}px`,
        },
        '.cm-scroller': {
          fontFamily: '"JetBrains Mono", "Fira Code", "SF Mono", Monaco, monospace',
          lineHeight: '1.75',
        },
        '.cm-content': {
          padding: '24px 32px',
          caretColor: '#6366f1',
        },
        '.cm-gutters': {
          backgroundColor: isDarkMode ? '#18181b' : '#fafafa',
          color: isDarkMode ? '#52525b' : '#a1a1aa',
          border: 'none',
          borderRight: isDarkMode ? '1px solid #27272a' : '1px solid #f4f4f5',
          paddingRight: '8px',
        },
        '.cm-lineNumbers .cm-gutterElement': {
          padding: '0 8px 0 16px',
          minWidth: '40px',
        },
        '.cm-activeLineGutter': {
          backgroundColor: isDarkMode ? '#27272a' : '#f4f4f5',
          color: isDarkMode ? '#a1a1aa' : '#71717a',
        },
        '.cm-activeLine': {
          backgroundColor: isDarkMode ? 'rgba(39, 39, 42, 0.5)' : 'rgba(244, 244, 245, 0.5)',
        },
        '.cm-selectionBackground': {
          backgroundColor: isDarkMode ? 'rgba(99, 102, 241, 0.25)' : 'rgba(99, 102, 241, 0.15)',
        },
        '&.cm-focused .cm-selectionBackground': {
          backgroundColor: isDarkMode ? 'rgba(99, 102, 241, 0.3)' : 'rgba(99, 102, 241, 0.2)',
        },
        '.cm-cursor': {
          borderLeftColor: '#6366f1',
          borderLeftWidth: '2px',
        },
        '.cm-matchingBracket': {
          backgroundColor: isDarkMode ? 'rgba(99, 102, 241, 0.3)' : 'rgba(99, 102, 241, 0.2)',
          outline: 'none',
        },
        // Markdown 语法高亮 - 更柔和的配色
        '.cm-header': {
          color: isDarkMode ? '#818cf8' : '#6366f1',
          fontWeight: '600',
        },
        '.cm-header-1': {
          fontSize: '1.5em',
        },
        '.cm-header-2': {
          fontSize: '1.3em',
        },
        '.cm-header-3': {
          fontSize: '1.15em',
        },
        '.cm-strong': {
          color: isDarkMode ? '#fbbf24' : '#d97706',
          fontWeight: '600',
        },
        '.cm-emphasis': {
          color: isDarkMode ? '#c084fc' : '#8b5cf6',
          fontStyle: 'italic',
        },
        '.cm-strikethrough': {
          textDecoration: 'line-through',
          color: isDarkMode ? '#52525b' : '#a1a1aa',
        },
        '.cm-link': {
          color: isDarkMode ? '#38bdf8' : '#0ea5e9',
          textDecoration: 'none',
        },
        '.cm-url': {
          color: isDarkMode ? '#67e8f9' : '#06b6d4',
          opacity: 0.8,
        },
        '.cm-quote': {
          color: isDarkMode ? '#4ade80' : '#22c55e',
          fontStyle: 'italic',
        },
        '.cm-list': {
          color: isDarkMode ? '#fb923c' : '#f97316',
        },
        '.cm-meta': {
          color: isDarkMode ? '#71717a' : '#a1a1aa',
        },
      }),
    [isDarkMode, fontSize]
  )

  // 滚动处理
  const scrollHandler = useMemo(
    () =>
      EditorView.domEventHandlers({
        scroll: (_event, view) => {
          if (onScroll) {
            editorViewRef.current = view
            const viewport = view.viewport
            const firstVisibleLine = view.state.doc.lineAt(viewport.from).number
            onScroll(firstVisibleLine)
          }
        },
      }),
    [onScroll]
  )

  // 编辑器扩展
  const extensions = useMemo(
    () => [
      markdown({ base: markdownLanguage, codeLanguages: languages }),
      theme,
      scrollHandler,
      EditorView.lineWrapping,
    ],
    [theme, scrollHandler]
  )

  return (
    <div className="editor-pane">
      <div className="pane-header">编辑器</div>
      <div className="pane-content">
        <CodeMirror
          value={currentFile.content}
          onChange={handleChange}
          extensions={extensions}
          basicSetup={{
            lineNumbers: showLineNumbers,
            highlightActiveLineGutter: true,
            highlightActiveLine: true,
            foldGutter: true,
            dropCursor: true,
            allowMultipleSelections: true,
            indentOnInput: true,
            bracketMatching: true,
            closeBrackets: true,
            autocompletion: true,
            rectangularSelection: true,
            crosshairCursor: false,
            highlightSelectionMatches: true,
            closeBracketsKeymap: true,
            searchKeymap: true,
            foldKeymap: true,
            completionKeymap: true,
            lintKeymap: true,
          }}
          theme={isDarkMode ? 'dark' : 'light'}
        />
      </div>
    </div>
  )
})

Editor.displayName = 'Editor'

export default Editor
