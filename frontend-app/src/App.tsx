import React, { useState, useCallback } from 'react'
import { useEditorStore } from './stores/editorStore'
import { useElectronMenu } from './hooks/useElectron'
import Header from './components/Header'
import Editor from './components/Editor'
import Preview from './components/Preview'
import StatusBar from './components/StatusBar'

const App: React.FC = () => {
  const { isDarkMode, viewMode } = useEditorStore()
  
  // 初始化 Electron 菜单监听
  useElectronMenu()
  const [firstVisibleLine, setFirstVisibleLine] = useState(1)

  // 处理编辑器滚动
  const handleEditorScroll = useCallback((lineNumber: number) => {
    setFirstVisibleLine(lineNumber)
  }, [])

  return (
    <div className={`app-container ${isDarkMode ? 'dark-mode' : 'light-mode'}`}>
      <Header />
      
      <main className="app-main">
        {(viewMode === 'split' || viewMode === 'editor') && (
          <Editor onScroll={handleEditorScroll} />
        )}
        
        {(viewMode === 'split' || viewMode === 'preview') && (
          <Preview firstVisibleLine={firstVisibleLine} />
        )}
      </main>
      
      <StatusBar />
    </div>
  )
}

export default App
