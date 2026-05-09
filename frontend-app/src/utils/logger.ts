/**
 * 统一日志管理工具
 * 支持 debug、info、warn、error 四个级别
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error'

interface LogEntry {
  level: LogLevel
  message: string
  timestamp: string
  data?: unknown
}

class Logger {
  private isDev = import.meta.env.DEV
  private logs: LogEntry[] = []
  private maxLogs = 100

  private formatTime(): string {
    return new Date().toISOString()
  }

  private addLog(level: LogLevel, message: string, data?: unknown) {
    const entry: LogEntry = {
      level,
      message,
      timestamp: this.formatTime(),
      data,
    }
    
    this.logs.push(entry)
    if (this.logs.length > this.maxLogs) {
      this.logs.shift()
    }
  }

  debug(message: string, data?: unknown) {
    if (this.isDev) {
      console.log(`[DEBUG] ${message}`, data ?? '')
    }
    this.addLog('debug', message, data)
  }

  info(message: string, data?: unknown) {
    console.info(`[INFO] ${message}`, data ?? '')
    this.addLog('info', message, data)
  }

  warn(message: string, data?: unknown) {
    console.warn(`[WARN] ${message}`, data ?? '')
    this.addLog('warn', message, data)
  }

  error(message: string, error?: unknown) {
    console.error(`[ERROR] ${message}`, error ?? '')
    this.addLog('error', message, error)
  }

  getLogs(): LogEntry[] {
    return [...this.logs]
  }

  clearLogs() {
    this.logs = []
  }
}

export const logger = new Logger()
export default logger
