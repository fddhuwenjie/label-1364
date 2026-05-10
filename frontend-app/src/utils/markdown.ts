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

// 为块级元素添加 data-source-line 属性的工具函数
function addSourceLineAttr(renderer: typeof md.renderer, ruleName: string) {
  const defaultRenderer = renderer.rules[ruleName]
  renderer.rules[ruleName] = (tokens, idx, options, env, self) => {
    const token = tokens[idx]
    if (token.map) {
      const lineNumber = token.map[0] + 1
      const existingAttrIndex = token.attrIndex('data-source-line')
      if (existingAttrIndex < 0) {
        token.attrPush(['data-source-line', String(lineNumber)])
      }
    }
    if (defaultRenderer) {
      return defaultRenderer(tokens, idx, options, env, self)
    }
    return self.renderToken(tokens, idx, options)
  }
}

// 为所有块级元素添加 data-source-line 属性
const blockLevelRules = [
  'paragraph_open',
  'heading_open',
  'blockquote_open',
  'list_item_open',
  'bullet_list_open',
  'ordered_list_open',
  'fence',
  'code_block',
  'table_open',
  'hr',
  'html_block',
]

blockLevelRules.forEach(rule => addSourceLineAttr(md.renderer, rule))

// 特殊处理 fence 规则，确保 mermaid 代码块也有行号
const defaultFenceRenderer = md.renderer.rules.fence

md.renderer.rules.fence = (tokens, idx, options, env, self) => {
  const token = tokens[idx]
  const lineNumber = token.map ? token.map[0] + 1 : null

  if (token.info.trim() === 'mermaid') {
    const content = token.content.trim()
    const lineAttr = lineNumber ? ` data-source-line="${lineNumber}"` : ''
    return `<div class="mermaid"${lineAttr} data-mermaid="${encodeURIComponent(content)}">${md.utils.escapeHtml(content)}</div>`
  }

  // 为普通代码块的 pre 标签添加行号
  if (defaultFenceRenderer) {
    const result = defaultFenceRenderer(tokens, idx, options, env, self)
    if (lineNumber) {
      return result.replace(/^<pre/, `<pre data-source-line="${lineNumber}"`)
    }
    return result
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
