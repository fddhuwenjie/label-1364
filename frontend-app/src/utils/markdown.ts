import MarkdownIt from 'markdown-it'
import hljs from 'highlight.js'

// 创建 markdown-it 实例
const md = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: true,
  breaks: true,
  highlight: (str: string, lang: string): string => {
    if (lang && hljs.getLanguage(lang)) {
      try {
        return `<pre class="hljs"><code class="language-${lang}">${
          hljs.highlight(str, { language: lang, ignoreIllegals: true }).value
        }</code></pre>`
      } catch {
        // ignore
      }
    }
    return `<pre class="hljs"><code>${md.utils.escapeHtml(str)}</code></pre>`
  },
})

// 为块级元素添加 data-source-line 属性
function addSourceLineAttr(renderer: typeof md.renderer, ruleName: string) {
  const defaultRule = renderer.rules[ruleName]
  renderer.rules[ruleName] = (tokens, idx, options, env, self) => {
    const token = tokens[idx]
    if (token.map && token.map.length > 0) {
      token.attrSet('data-source-line', String(token.map[0] + 1))
    }
    if (defaultRule) {
      return defaultRule(tokens, idx, options, env, self)
    }
    return self.renderToken(tokens, idx, options)
  }
}

// 为各种块级元素添加行号属性
addSourceLineAttr(md.renderer, 'heading_open')
addSourceLineAttr(md.renderer, 'paragraph_open')
addSourceLineAttr(md.renderer, 'blockquote_open')
addSourceLineAttr(md.renderer, 'bullet_list_open')
addSourceLineAttr(md.renderer, 'ordered_list_open')
addSourceLineAttr(md.renderer, 'list_item_open')
addSourceLineAttr(md.renderer, 'table_open')
addSourceLineAttr(md.renderer, 'hr')
addSourceLineAttr(md.renderer, 'html_block')

// Mermaid 支持 - 检测 mermaid 代码块，并为代码块添加 data-source-line 属性
const defaultFenceRenderer = md.renderer.rules.fence

md.renderer.rules.fence = (tokens, idx, options, env, self) => {
  const token = tokens[idx]
  const sourceLineAttr = token.map && token.map.length > 0 
    ? `data-source-line="${token.map[0] + 1}"` 
    : ''
  
  if (token.info.trim() === 'mermaid') {
    const content = token.content.trim()
    return `<div class="mermaid" ${sourceLineAttr} data-mermaid="${encodeURIComponent(content)}">${md.utils.escapeHtml(content)}</div>`
  }
  
  if (defaultFenceRenderer) {
    const result = defaultFenceRenderer(tokens, idx, options, env, self)
    return result.replace(/^<pre/, `<pre ${sourceLineAttr}`)
  }
  
  return self.renderToken(tokens, idx, options)
}

// 简单的 KaTeX 支持 - 使用正则替换
function processKatex(html: string): string {
  // 块级公式 $$...$$
  html = html.replace(/\$\$([^$]+)\$\$/g, (_match, content) => {
    return `<div class="katex-display" data-katex="${encodeURIComponent(content.trim())}">$$${content}$$</div>`
  })
  
  // 行内公式 $...$（避免匹配 $$）
  html = html.replace(/(?<!\$)\$(?!\$)([^$\n]+)\$(?!\$)/g, (_match, content) => {
    return `<span class="katex-inline" data-katex="${encodeURIComponent(content.trim())}">$${content}$</span>`
  })
  
  return html
}

// 任务列表支持
function processTaskLists(html: string): string {
  // 将 [ ] 转换为未选中复选框
  html = html.replace(/<li>\s*\[ \]/g, '<li class="task-list-item"><input type="checkbox" disabled> ')
  // 将 [x] 或 [X] 转换为选中复选框
  html = html.replace(/<li>\s*\[x\]/gi, '<li class="task-list-item"><input type="checkbox" checked disabled> ')
  return html
}

/**
 * 渲染 Markdown 为 HTML
 */
export function renderMarkdown(content: string): string {
  let html = md.render(content)
  html = processKatex(html)
  html = processTaskLists(html)
  return html
}

/**
 * 统计文本信息
 */
export function getTextStats(content: string) {
  const chars = content.length
  const words = content.trim() ? content.trim().split(/\s+/).length : 0
  const lines = content.split('\n').length

  // 估算阅读时间 (假设每分钟 200 个中文字符或 200 个英文单词)
  const chineseChars = (content.match(/[\u4e00-\u9fa5]/g) || []).length
  const englishWords = words - Math.floor(chineseChars / 2)
  const readingTime = Math.ceil((chineseChars + englishWords) / 200)

  return {
    chars,
    words,
    lines,
    readingTime,
  }
}
