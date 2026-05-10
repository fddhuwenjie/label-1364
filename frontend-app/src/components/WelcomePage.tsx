import React from 'react'
import { Button } from 'antd'
import { FileAddOutlined, FolderOpenOutlined } from '@ant-design/icons'
import { useEditorStore, createDefaultTab } from '../stores/editorStore'
import { isElectron } from '../hooks/useElectron'
import { getFileName } from '../utils/path'
import { message } from 'antd'

const WelcomePage: React.FC = () => {
  const { addTab } = useEditorStore()

  const handleNew = () => {
    const tab = createDefaultTab()
    addTab(tab)
  }

  const handleOpen = async () => {
    if (isElectron && window.electronAPI) {
      try {
        const result = await window.electronAPI.openFile()
        if (result.success && result.path && result.content !== undefined) {
          const tab = createDefaultTab({
            name: result.name || getFileName(result.path),
            path: result.path,
            content: result.content,
          })
          addTab(tab)
        } else if (result.error) {
          message.error(`打开文件失败: ${result.error}`)
        }
      } catch {
        message.error('打开文件失败，请重试')
      }
    } else {
      message.warning('请使用桌面应用打开本地文件')
    }
  }

  return (
    <div className="welcome-page">
      <div className="welcome-content">
        <div className="welcome-logo">M</div>
        <h1 className="welcome-title">MarkFlow</h1>
        <p className="welcome-subtitle">一款精美、高效、完全离线可用的 Markdown 编辑器</p>
        <div className="welcome-actions">
          <Button
            type="primary"
            size="large"
            icon={<FileAddOutlined />}
            onClick={handleNew}
          >
            新建文件
          </Button>
          <Button
            size="large"
            icon={<FolderOpenOutlined />}
            onClick={handleOpen}
          >
            打开文件
          </Button>
        </div>
        <div className="welcome-shortcuts">
          <div className="shortcut-item">
            <kbd>⌘N</kbd>
            <span>新建文件</span>
          </div>
          <div className="shortcut-item">
            <kbd>⌘O</kbd>
            <span>打开文件</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default WelcomePage
