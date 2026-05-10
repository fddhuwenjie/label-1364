import React, { useEffect, useRef, useMemo, useCallback } from 'react'
import { useEditorStore } from '../stores/editorStore'
import { renderMarkdown } from '../utils/markdown'
import logger from '../utils/logger'

interface PreviewProps {
  topLine?: number
}

const Preview: React.FC<PreviewProps> = React.memo(({ topLine }) => {
  const activeTab = useEditorStore((s) =>
    s.tabs.find((t) => t.id === s.activeTabId)
  )
  const { syncScroll } = useEditorStore()
  const containerRef = useRef<HTMLDivElement>(null)

  const html = useMemo(() => {
    if (!activeTab) return ''
    try {
      return renderMarkdown(activeTab.content)
    } catch (error) {
      logger.error('Markdown 渲染失败', error)
      return '<p style="color: red;">渲染失败，请检查 Markdown 语法</p>'
    }
  }, [activeTab?.content])

  useEffect(() => {
    if (!syncScroll || topLine === undefined || !containerRef.current) return
    const container = containerRef.current
    const allElements = container.querySelectorAll('[data-source-line]')
    if (allElements.length === 0) return

    let bestMatch: Element | null = null
    let bestLine = Infinity
    for (let i = 0; i < allElements.length; i++) {
      const el = allElements[i]
      const line = parseInt(el.getAttribute('data-source-line') || '0', 10)
      if (line <= topLine && line > 0) {
        if (bestMatch === null || line > bestLine) {
          bestMatch = el
          bestLine = line
        }
      }
    }
    if (bestLine === Infinity) {
      bestMatch = allElements[0]
    }

    if (bestMatch) {
      (bestMatch as HTMLElement).scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [topLine, syncScroll])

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
      
      containerRef.current.querySelectorAll('.katex-inline').forEach(el => renderElement(el, false))
      containerRef.current.querySelectorAll('.katex-display').forEach(el => renderElement(el, true))
      
      logger.debug('KaTeX 渲染完成')
    } catch (e) {
      logger.error('KaTeX 加载失败', e)
    }
  }, [])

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

  if (!activeTab) return null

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
