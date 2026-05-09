import { saveAs } from 'file-saver'
import logger from './logger'
import { validateFile, validateFileName, validateFileContent } from './validator'

/**
 * 打开文件选择器并读取文件内容
 */
export async function openFile(): Promise<{ name: string; content: string } | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.md,.markdown,.txt'
    
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (!file) {
        logger.debug('用户取消文件选择')
        resolve(null)
        return
      }
      
      // 校验文件
      const validation = validateFile(file)
      if (!validation.valid) {
        logger.warn('文件校验失败', { error: validation.error, fileName: file.name })
        alert(validation.error)
        resolve(null)
        return
      }
      
      try {
        const content = await file.text()
        
        // 校验内容
        const contentValidation = validateFileContent(content)
        if (!contentValidation.valid) {
          logger.warn('文件内容校验失败', { error: contentValidation.error })
          alert(contentValidation.error)
          resolve(null)
          return
        }
        
        logger.info('文件读取成功', { name: file.name, size: file.size })
        resolve({
          name: file.name,
          content,
        })
      } catch (error) {
        logger.error('读取文件失败', error)
        alert('读取文件失败，请重试')
        resolve(null)
      }
    }
    
    input.onerror = () => {
      logger.error('文件选择器错误')
      resolve(null)
    }
    
    input.click()
  })
}

/**
 * 保存文件
 */
export function saveFile(content: string, filename: string = 'untitled.md'): boolean {
  try {
    // 校验文件名
    const nameValidation = validateFileName(filename)
    if (!nameValidation.valid) {
      logger.warn('文件名校验失败', { error: nameValidation.error })
      alert(nameValidation.error)
      return false
    }
    
    // 校验内容
    const contentValidation = validateFileContent(content)
    if (!contentValidation.valid) {
      logger.warn('内容校验失败', { error: contentValidation.error })
      return false
    }
    
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' })
    saveAs(blob, filename)
    logger.info('文件保存成功', { filename, size: blob.size })
    return true
  } catch (error) {
    logger.error('保存文件失败', error)
    alert('保存文件失败，请重试')
    return false
  }
}

/**
 * 导出为 HTML
 */
export function exportAsHTML(html: string, title: string = 'Document'): boolean {
  try {
    const safeTitle = title.replace(/[<>:"/\\|?*]/g, '_').replace(/\.md$/i, '')
    
    const fullHTML = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(safeTitle)}</title>
  <style>
    body {
      max-width: 800px;
      margin: 0 auto;
      padding: 40px 20px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      line-height: 1.6;
      color: #333;
    }
    h1, h2, h3, h4, h5, h6 { margin-top: 1.5em; margin-bottom: 0.5em; }
    h1 { font-size: 2em; border-bottom: 2px solid #eee; padding-bottom: 0.3em; }
    h2 { font-size: 1.5em; border-bottom: 1px solid #eee; padding-bottom: 0.3em; }
    pre { background: #f6f8fa; padding: 16px; border-radius: 6px; overflow-x: auto; }
    code { background: #f6f8fa; padding: 0.2em 0.4em; border-radius: 3px; font-size: 0.9em; }
    pre code { background: transparent; padding: 0; }
    blockquote { margin: 1em 0; padding: 0 1em; border-left: 4px solid #6366f1; color: #666; }
    table { border-collapse: collapse; width: 100%; margin: 1em 0; }
    th, td { border: 1px solid #ddd; padding: 10px; }
    th { background: #f6f8fa; }
    img { max-width: 100%; }
  </style>
</head>
<body>
  ${html}
</body>
</html>`
    
    const blob = new Blob([fullHTML], { type: 'text/html;charset=utf-8' })
    saveAs(blob, `${safeTitle}.html`)
    logger.info('HTML 导出成功', { title: safeTitle })
    return true
  } catch (error) {
    logger.error('导出 HTML 失败', error)
    alert('导出失败，请重试')
    return false
  }
}

/**
 * 复制到剪贴板
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    logger.info('复制到剪贴板成功')
    return true
  } catch (error) {
    logger.error('复制失败', error)
    return false
  }
}

/**
 * HTML 转义
 */
function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  }
  return text.replace(/[&<>"']/g, (m) => map[m])
}
