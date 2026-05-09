/**
 * 跨平台路径处理工具
 */

/**
 * 从路径中提取文件名（兼容 Windows 和 Unix）
 */
export function getFileName(filePath: string): string {
  if (!filePath) return 'untitled.md'
  // 同时处理 Windows (\) 和 Unix (/) 路径分隔符
  const parts = filePath.split(/[/\\]/)
  return parts[parts.length - 1] || 'untitled.md'
}

/**
 * 获取路径分隔符
 */
export function getPathSeparator(): string {
  // 检测是否为 Windows 环境
  if (typeof window !== 'undefined' && window.electronAPI?.platform === 'win32') {
    return '\\'
  }
  return '/'
}

/**
 * 规范化路径（统一使用当前平台的分隔符）
 */
export function normalizePath(filePath: string): string {
  if (!filePath) return ''
  const sep = getPathSeparator()
  return filePath.replace(/[/\\]/g, sep)
}
