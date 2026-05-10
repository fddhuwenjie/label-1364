import React, { useMemo } from 'react'
import { useEditorStore } from '../stores/editorStore'
import { getTextStats } from '../utils/markdown'

const StatusBar: React.FC = () => {
  const activeTab = useEditorStore((s) =>
    s.tabs.find((t) => t.id === s.activeTabId)
  )
  const { viewMode, syncScroll } = useEditorStore()

  const stats = useMemo(() => {
    if (!activeTab) return { chars: 0, lines: 0, readingTime: 0 }
    return getTextStats(activeTab.content)
  }, [activeTab?.content])

  const isModified = activeTab?.isModified ?? false

  return (
    <footer className="status-bar">
      <div className="status-item">
        <span>
          <span className={`status-dot ${isModified ? 'modified' : ''}`} />
          {isModified ? '未保存' : '已保存'}
        </span>
        <span style={{ opacity: 0.3 }}>·</span>
        <span>{viewMode === 'split' ? '分屏' : viewMode === 'editor' ? '编辑' : '预览'}</span>
        {viewMode === 'split' && (
          <>
            <span style={{ opacity: 0.3 }}>·</span>
            <span>同步 {syncScroll ? '开' : '关'}</span>
          </>
        )}
      </div>
      <div className="status-item">
        <span>{stats.chars} 字符</span>
        <span style={{ opacity: 0.3 }}>·</span>
        <span>{stats.lines} 行</span>
        <span style={{ opacity: 0.3 }}>·</span>
        <span>阅读 {stats.readingTime} 分钟</span>
      </div>
    </footer>
  )
}

export default StatusBar
