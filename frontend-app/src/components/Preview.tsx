import React, { useEffect, useRef, useMemo, useCallback } from 'react'
import { useEditorStore } from '../stores/editorStore'
import { renderMarkdown } from '../utils/markdown'
import logger from '../utils/logger'

interface PreviewProps {
  firstVisibleLine?: number
}

const Preview: React.FC<PreviewProps> = React.memo(({ firstVisibleLine }) => {
  const { currentFile, syncScroll } = useEditorStore()
  const containerRef = useRef<HTMLDivElement>(null)
  const lastScrollLineRef = useRef<number>(1)

  // 渲染 Markdown - 使用 useMemo 优化性能
  const html = useMemo(() => {
    try {
      return renderMarkdown(currentFile.content)
    } catch (error) {
      logger.error('Markdown 渲染失败', error)
      return '<p style="color: red;">渲染失败，请检查 Markdown 语法</p>'
    }
  }, [currentFile.content])

  // 找到最接近目标行号的元素
  const findClosestElement = useCallback((targetLine: number): Element | null => {
    if (!containerRef.current) return null
    
    const elements = containerRef.current.querySelectorAll('[data-source-line]')
    if (elements.length === 0) return null
    
    let closestElement: Element | null = null
    let closestDiff = Infinity
    
    elements.forEach((el) => {
      const line = parseInt(el.getAttribute('data-source-line') || '0', 10)
      if (line > 0 && line <= targetLine) {
        const diff = targetLine - line
        if (diff < closestDiff) {
          closestDiff = diff
          closestElement = el
        }
      }
    })
    
    return closestElement || elements[0]
  }, [])

  // 同步滚动 - 基于行号映射
  useEffect(() => {
    if (!syncScroll || firstVisibleLine === undefined || !containerRef.current) return
    
    if (firstVisibleLine === lastScrollLineRef.current) return
    lastScrollLineRef.current = firstVisibleLine
    
    const targetElement = findClosestElement(firstVisibleLine)
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [firstVisibleLine, syncScroll, findClosestElement])

  // KaTeX 渲染
  const renderKatex = useCallback(async () => {
    if (!containerRef.current) return
    
    try {
      const katex = await import('katex')
      await import('katex/dist/katex.min.css')
      
      const renderElement = (el: Element, displayMode: boolean) => {
        const content = decodeURIComponent(el.getAttribute('data-katex') || '')
        if (!content) return
        
        try {
          el.innerHTML = katex.default.renderToString(content, { 
            throwOnError: false,
            displayMode 
          })
        } catch (e) {
          logger.warn('KaTeX 公式渲染失败', { content, error: e })
          el.innerHTML = `<span style="color: #ef4444;">公式错误</span>`
        }
      }
      
      // 渲染行内公式
      containerRef.current.querySelectorAll('.katex-inline').forEach(el => renderElement(el, false))
      // 渲染块级公式
      containerRef.current.querySelectorAll('.katex-display').forEach(el => renderElement(el, true))
      
      logger.debug('KaTeX 渲染完成')
    } catch (e) {
      logger.error('KaTeX 加载失败', e)
    }
  }, [])

  // Mermaid 渲染
  const renderMermaid = useCallback(async () => {
    if (!containerRef.current) return
    
    const elements = containerRef.current.querySelectorAll('.mermaid')
    if (elements.length === 0) return
    
    try {
      const mermaid = await import('mermaid')
      mermaid.default.initialize({
        startOnLoad: false,
        theme: 'default',
        securityLevel: 'loose',
      })
      
      for (let i = 0; i < elements.length; i++) {
        const el = elements[i] as HTMLElement
        const content = decodeURIComponent(el.getAttribute('data-mermaid') || '')
        if (!content) continue
        
        try {
          const id = `mermaid-${Date.now()}-${i}`
          const { svg } = await mermaid.default.render(id, content)
          el.innerHTML = svg
        } catch (e) {
          logger.warn('Mermaid 图表渲染失败', { error: e })
          el.innerHTML = `<div style="color: #ef4444; padding: 12px; background: #fef2f2; border-radius: 6px;">图表语法错误</div>`
        }
      }
      
      logger.debug('Mermaid 渲染完成', { count: elements.length })
    } catch (e) {
      logger.error('Mermaid 加载失败', e)
    }
  }, [])

  useEffect(() => {
    renderKatex()
  }, [html, renderKatex])

  useEffect(() => {
    renderMermaid()
  }, [html, renderMermaid])

  return (
    <div className="preview-pane">
      <div className="pane-header">预览</div>
      <div className="pane-content" ref={containerRef}>
        <div
          className="markdown-preview"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
    </div>
  )
})

Preview.displayName = 'Preview'

export default Preview
