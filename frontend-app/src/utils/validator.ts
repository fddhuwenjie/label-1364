/**
 * 输入校验工具
 */

import logger from './logger'

// 允许的文件扩展名
const ALLOWED_EXTENSIONS = ['.md', '.markdown', '.txt', '.text']
const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB
const MAX_FILENAME_LENGTH = 255

export interface ValidationResult {
  valid: boolean
  error?: string
}

/**
 * 校验文件名
 */
export function validateFileName(name: string): ValidationResult {
  if (!name || typeof name !== 'string') {
    return { valid: false, error: '文件名不能为空' }
  }

  const trimmed = name.trim()
  if (trimmed.length === 0) {
    return { valid: false, error: '文件名不能为空' }
  }

  if (trimmed.length > MAX_FILENAME_LENGTH) {
    return { valid: false, error: `文件名不能超过 ${MAX_FILENAME_LENGTH} 个字符` }
  }

  // 检查非法字符
  const invalidChars = /[<>:"/\\|?*\x00-\x1f]/
  if (invalidChars.test(trimmed)) {
    return { valid: false, error: '文件名包含非法字符' }
  }

  return { valid: true }
}

/**
 * 校验文件扩展名
 */
export function validateFileExtension(name: string): ValidationResult {
  const ext = name.toLowerCase().slice(name.lastIndexOf('.'))
  
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return { 
      valid: false, 
      error: `不支持的文件类型，仅支持: ${ALLOWED_EXTENSIONS.join(', ')}` 
    }
  }

  return { valid: true }
}

/**
 * 校验文件大小
 */
export function validateFileSize(size: number): ValidationResult {
  if (size > MAX_FILE_SIZE) {
    const maxMB = MAX_FILE_SIZE / 1024 / 1024
    return { valid: false, error: `文件大小不能超过 ${maxMB}MB` }
  }

  return { valid: true }
}

/**
 * 校验文件内容
 */
export function validateFileContent(content: unknown): ValidationResult {
  if (typeof content !== 'string') {
    return { valid: false, error: '文件内容格式无效' }
  }

  return { valid: true }
}

/**
 * 综合校验文件
 */
export function validateFile(file: File): ValidationResult {
  logger.debug('校验文件', { name: file.name, size: file.size, type: file.type })

  const nameResult = validateFileName(file.name)
  if (!nameResult.valid) return nameResult

  const extResult = validateFileExtension(file.name)
  if (!extResult.valid) return extResult

  const sizeResult = validateFileSize(file.size)
  if (!sizeResult.valid) return sizeResult

  logger.info('文件校验通过', { name: file.name })
  return { valid: true }
}

/**
 * 安全地解析 JSON
 */
export function safeParseJSON<T>(json: string, fallback: T): T {
  try {
    return JSON.parse(json) as T
  } catch (e) {
    logger.warn('JSON 解析失败', { error: e })
    return fallback
  }
}
