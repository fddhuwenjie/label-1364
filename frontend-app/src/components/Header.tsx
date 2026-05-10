import React from 'react'
import { Button, Tooltip, Dropdown, Badge, message } from 'antd'
import type { MenuProps } from 'antd'
import {
  FileAddOutlined,
  FolderOpenOutlined,
  SaveOutlined,
  ExportOutlined,
  SunOutlined,
  MoonOutlined,
  EyeOutlined,
  EditOutlined,
  ColumnWidthOutlined,
  DownOutlined,
} from '@ant-design/icons'
import { useEditorStore, createDefaultTab } from '../stores/editorStore'
import { renderMarkdown } from '../utils/markdown'
import { getFileName } from '../utils/path'
import logger from '../utils/logger'

const isElectron = !!window.electronAPI

const Header: React.FC = () => {
  const {
    activeTabId,
    isDarkMode,
    viewMode,
    toggleDarkMode,
    addTab,
    updateTabFile,
    markTabSaved,
    setViewMode,
  } = useEditorStore()

  const activeTab = useEditorStore((s) =>
    s.tabs.find((t) => t.id === s.activeTabId)
  )

  const handleNew = () => {
    try {
      const tab = createDefaultTab()
      addTab(tab)
      logger.info('新建文件')
    } catch (error) {
      logger.error('新建文件失败', error)
    }
  }

  const handleOpen = async () => {
    try {
      if (isElectron && window.electronAPI) {
        const result = await window.electronAPI.openFile()
        if (result.success && result.path && result.content !== undefined) {
          const tab = createDefaultTab({
            name: result.name || getFileName(result.path),
            path: result.path,
            content: result.content,
          })
          addTab(tab)
          logger.info('打开文件成功', { path: result.path })
          message.success('文件打开成功')
        } else if (result.error) {
          logger.error('打开文件失败', result.error)
          message.error(`打开文件失败: ${result.error}`)
        }
      } else {
        message.warning('请使用桌面应用打开本地文件')
      }
    } catch (error) {
      logger.error('打开文件失败', error)
      message.error('打开文件失败，请重试')
    }
  }

  const handleSave = async () => {
    if (!activeTab || !activeTabId) return
    try {
      if (isElectron && window.electronAPI) {
        if (activeTab.path && activeTab.path !== activeTab.name) {
          const result = await window.electronAPI.saveFileDirect(activeTab.path, activeTab.content)
          if (result.success) {
            markTabSaved(activeTabId)
            logger.info('文件保存成功', { path: activeTab.path })
            message.success('文件已保存')
          } else {
            logger.error('保存文件失败', result.error)
            message.error(`保存失败: ${result.error}`)
          }
        } else {
          const result = await window.electronAPI.saveFile(activeTab.content, activeTab.name)
          if (result.success && result.path) {
            updateTabFile(activeTabId, {
              path: result.path,
              name: getFileName(result.path),
            })
            markTabSaved(activeTabId)
            logger.info('文件另存为成功', { path: result.path })
            message.success('文件已保存')
          } else if (result.error) {
            logger.error('保存文件失败', result.error)
            message.error(`保存失败: ${result.error}`)
          }
        }
      } else {
        message.warning('请使用桌面应用保存文件')
      }
    } catch (error) {
      logger.error('保存文件失败', error)
      message.error('保存失败，请重试')
    }
  }

  const handleSaveAs = async () => {
    if (!activeTab || !activeTabId) return
    try {
      if (isElectron && window.electronAPI) {
        const result = await window.electronAPI.saveFile(activeTab.content, activeTab.name)
        if (result.success && result.path) {
          updateTabFile(activeTabId, {
            path: result.path,
            name: getFileName(result.path),
          })
          markTabSaved(activeTabId)
          logger.info('文件另存为成功', { path: result.path })
          message.success('文件已保存')
        } else if (result.error) {
          logger.error('另存为失败', result.error)
          message.error(`保存失败: ${result.error}`)
        }
      } else {
        message.warning('请使用桌面应用保存文件')
      }
    } catch (error) {
      logger.error('另存为失败', error)
      message.error('保存失败，请重试')
    }
  }

  const handleExportHTML = async () => {
    if (!activeTab) return
    try {
      const html = renderMarkdown(activeTab.content)
      
      if (isElectron && window.electronAPI) {
        const result = await window.electronAPI.exportHTML(html, activeTab.name)
        if (result.success) {
          logger.info('HTML导出成功', { path: result.path })
          message.success('HTML导出成功')
        } else if (result.error) {
          logger.error('导出HTML失败', result.error)
          message.error(`导出失败: ${result.error}`)
        }
      } else {
        message.warning('请使用桌面应用导出文件')
      }
    } catch (error) {
      logger.error('导出 HTML 失败', error)
      message.error('导出失败，请重试')
    }
  }

  const fileMenuItems: MenuProps['items'] = [
    {
      key: 'new',
      icon: <FileAddOutlined />,
      label: '新建文件',
      onClick: handleNew,
    },
    {
      key: 'open',
      icon: <FolderOpenOutlined />,
      label: '打开文件',
      onClick: handleOpen,
    },
    {
      key: 'save',
      icon: <SaveOutlined />,
      label: '保存文件',
      onClick: handleSave,
    },
    {
      key: 'saveAs',
      icon: <SaveOutlined />,
      label: '另存为...',
      onClick: handleSaveAs,
    },
    { type: 'divider' },
    {
      key: 'export',
      icon: <ExportOutlined />,
      label: '导出为 HTML',
      onClick: handleExportHTML,
    },
  ]

  const viewMenuItems: MenuProps['items'] = [
    {
      key: 'split',
      icon: <ColumnWidthOutlined />,
      label: '分屏视图',
      onClick: () => setViewMode('split'),
    },
    {
      key: 'editor',
      icon: <EditOutlined />,
      label: '仅编辑器',
      onClick: () => setViewMode('editor'),
    },
    {
      key: 'preview',
      icon: <EyeOutlined />,
      label: '仅预览',
      onClick: () => setViewMode('preview'),
    },
  ]

  const viewModeLabel = viewMode === 'split' ? '分屏' : viewMode === 'editor' ? '编辑' : '预览'
  const ViewModeIcon = viewMode === 'split' ? ColumnWidthOutlined : viewMode === 'editor' ? EditOutlined : EyeOutlined

  return (
    <header className="app-header">
      <div className="header-left">
        <div className="logo">
          <div className="logo-icon">M</div>
          <span>MarkFlow</span>
        </div>
        
        <div className="header-nav">
          <Dropdown menu={{ items: fileMenuItems }} trigger={['click']}>
            <Button type="text" size="small">
              文件 <DownOutlined style={{ fontSize: 10, marginLeft: 2 }} />
            </Button>
          </Dropdown>
          
          <Dropdown menu={{ items: viewMenuItems }} trigger={['click']}>
            <Button type="text" size="small">
              视图 <DownOutlined style={{ fontSize: 10, marginLeft: 2 }} />
            </Button>
          </Dropdown>
        </div>
      </div>

      <div className="header-center">
        {activeTab && (
          <Badge dot={activeTab.isModified} offset={[-4, 4]}>
            <span className="file-name">
              {activeTab.path ? activeTab.name : `${activeTab.name} (未保存)`}
            </span>
          </Badge>
        )}
      </div>

      <div className="header-right">
        <Tooltip title="保存" placement="bottom">
          <Button
            type="text"
            size="small"
            icon={<SaveOutlined />}
            onClick={handleSave}
            disabled={!activeTab}
            style={{ color: activeTab?.isModified ? '#ff4d4f' : undefined }}
          />
        </Tooltip>
        
        <Tooltip title={viewModeLabel} placement="bottom">
          <Button
            type="text"
            size="small"
            icon={<ViewModeIcon />}
            onClick={() => {
              const modes: ('split' | 'editor' | 'preview')[] = ['split', 'editor', 'preview']
              const currentIndex = modes.indexOf(viewMode)
              setViewMode(modes[(currentIndex + 1) % modes.length])
            }}
          />
        </Tooltip>
        
        <Tooltip title={isDarkMode ? '亮色模式' : '暗色模式'} placement="bottom">
          <Button
            type="text"
            size="small"
            icon={isDarkMode ? <SunOutlined /> : <MoonOutlined />}
            onClick={toggleDarkMode}
          />
        </Tooltip>
      </div>
    </header>
  )
}

export default Header
