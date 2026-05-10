import React, { useState, useCallback } from 'react'
import { useEditorStore } from './stores/editorStore'
import { useElectronMenu } from './hooks/useElectron'
import Header from './components/Header'
import Editor from './components/Editor'
import Preview from './components/Preview'
import StatusBar from './components/StatusBar'
import TabBar, { useTabClose } from './components/TabBar'
import WelcomePage from './components/WelcomePage'

const App: React.FC = () => {
  const { isDarkMode, viewMode, tabs, activeTabId } = useEditorStore()
  
  useElectronMenu()
  const [topLine, setTopLine] = useState(1)

  const handleCloseTab = useTabClose()

  const handleEditorScroll = useCallback((lineNumber: number) => {
    setTopLine(lineNumber)
  }, [])

  const hasActiveTab = tabs.length > 0 && activeTabId !== null

  return (
    <div className={`app-container ${isDarkMode ? 'dark-mode' : 'light-mode'}`}>
      <Header />
      
      {hasActiveTab && <TabBar onCloseTab={handleCloseTab} />}
      
      <main className="app-main">
        {hasActiveTab ? (
          <>
            {(viewMode === 'split' || viewMode === 'editor') && (
              <Editor onScroll={handleEditorScroll} />
            )}
            
            {(viewMode === 'split' || viewMode === 'preview') && (
              <Preview topLine={topLine} />
            )}
          </>
        ) : (
          <WelcomePage />
        )}
      </main>
      
      <StatusBar />
    </div>
  )
}

export default App
