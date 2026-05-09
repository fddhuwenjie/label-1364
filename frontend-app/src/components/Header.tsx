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
import { useEditorStore } from '../stores/editorStore'
import { renderMarkdown } from '../utils/markdown'
import { getFileName } from '../utils/path'
import logger from '../utils/logger'

// 检测是否在Electron环境中
const isElectron = !!window.electronAPI

const Header: React.FC = () => {
  const {
    currentFile,
    isModified,
    isDarkMode,
    viewMode,
    toggleDarkMode,
    setCurrentFile,
    setIsModified,
    setViewMode,
    resetFile,
  } = useEditorStore()

  // 新建文件
  const handleNew = () => {
    try {
      if (isModified) {
        if (!confirm('当前文件未保存，确定要新建吗？')) {
          return
        }
      }
      resetFile()
      logger.info('新建文件')
    } catch (error) {
      logger.error('新建文件失败', error)
    }
  }

  // 打开文件 - 使用Electron原生对话框
  const handleOpen = async () => {
    try {
      if (isModified) {
        if (!confirm('当前文件未保存，确定要打开其他文件吗？')) {
          return
        }
      }
      
      if (isElectron && window.electronAPI) {
        // Electron环境：使用原生文件对话框
        const result = await window.electronAPI.openFile()
        if (result.success && result.path && result.content !== undefined) {
          setCurrentFile({
            name: result.name || getFileName(result.path),
            path: result.path,
            content: result.content,
            lastModified: Date.now(),
          })
          setIsModified(false)
          logger.info('打开文件成功', { path: result.path })
          message.success('文件打开成功')
        } else if (result.error) {
          logger.error('打开文件失败', result.error)
          message.error(`打开文件失败: ${result.error}`)
        }
      } else {
        // Web环境：提示不支持
        message.warning('请使用桌面应用打开本地文件')
      }
    } catch (error) {
      logger.error('打开文件失败', error)
      message.error('打开文件失败，请重试')
    }
  }

  // 保存文件 - 使用Electron原生保存
  const handleSave = async () => {
    try {
      if (isElectron && window.electronAPI) {
        if (currentFile.path && currentFile.path !== currentFile.name) {
          // 已有路径，直接覆盖保存
          const result = await window.electronAPI.saveFileDirect(currentFile.path, currentFile.content)
          if (result.success) {
            setIsModified(false)
            logger.info('文件保存成功', { path: currentFile.path })
            message.success('文件已保存')
          } else {
            logger.error('保存文件失败', result.error)
            message.error(`保存失败: ${result.error}`)
          }
        } else {
          // 没有路径，另存为
          const result = await window.electronAPI.saveFile(currentFile.content, currentFile.name)
          if (result.success && result.path) {
            setCurrentFile({
              ...currentFile,
              path: result.path,
              name: getFileName(result.path),
            })
            setIsModified(false)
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

  // 另存为
  const handleSaveAs = async () => {
    try {
      if (isElectron && window.electronAPI) {
        const result = await window.electronAPI.saveFile(currentFile.content, currentFile.name)
        if (result.success && result.path) {
          setCurrentFile({
            ...currentFile,
            path: result.path,
            name: getFileName(result.path),
          })
          setIsModified(false)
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

  // 导出 HTML - 使用Electron原生保存
  const handleExportHTML = async () => {
    try {
      const html = renderMarkdown(currentFile.content)
      
      if (isElectron && window.electronAPI) {
        const result = await window.electronAPI.exportHTML(html, currentFile.name)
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

  // 文件菜单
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

  // 视图菜单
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
        <Badge dot={isModified} offset={[-4, 4]}>
          <span className="file-name">
            {currentFile.path ? currentFile.name : `${currentFile.name} (未保存)`}
          </span>
        </Badge>
      </div>

      <div className="header-right">
        <Tooltip title="保存" placement="bottom">
          <Button
            type="text"
            size="small"
            icon={<SaveOutlined />}
            onClick={handleSave}
            style={{ color: isModified ? '#ff4d4f' : undefined }}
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
