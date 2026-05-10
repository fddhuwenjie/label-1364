import MarkdownIt from 'markdown-it'
import Token from 'markdown-it/lib/token.mjs'
import type { RenderRule } from 'markdown-it/lib/renderer.mjs'
import hljs from 'highlight.js'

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

const BLOCK_RULES = [
  'paragraph_open',
  'heading_open',
  'blockquote_open',
  'list_open',
  'table_open',
  'html_block',
] as const

function addSourceLineAttr(tokens: Token[], idx: number): void {
  const token = tokens[idx]
  if (token.map && token.map.length > 0) {
    const line = token.map[0] + 1
    token.attrSet('data-source-line', String(line))
  }
}

const originalRenderers: Record<string, RenderRule | undefined> = {}
for (const rule of BLOCK_RULES) {
  originalRenderers[rule] = md.renderer.rules[rule]
}

for (const rule of BLOCK_RULES) {
  const original = originalRenderers[rule]
  md.renderer.rules[rule] = (tokens, idx, options, env, self) => {
    addSourceLineAttr(tokens, idx)
    if (original) {
      return original(tokens, idx, options, env, self)
    }
    return self.renderToken(tokens, idx, options)
  }
}

const defaultFenceRenderer = md.renderer.rules.fence

md.renderer.rules.fence = (tokens, idx, options, env, self) => {
  const token = tokens[idx]
  if (token.info.trim() === 'mermaid') {
    const content = token.content.trim()
    const line = token.map ? token.map[0] + 1 : 0
    return `<div class="mermaid" data-mermaid="${encodeURIComponent(content)}" data-source-line="${line}">${md.utils.escapeHtml(content)}</div>`
  }
  addSourceLineAttr(tokens, idx)
  if (defaultFenceRenderer) {
    return defaultFenceRenderer(tokens, idx, options, env, self)
  }
  return self.renderToken(tokens, idx, options)
}

const defaultHrRenderer = md.renderer.rules.hr
md.renderer.rules.hr = (tokens, idx, options, env, self) => {
  addSourceLineAttr(tokens, idx)
  if (defaultHrRenderer) {
    return defaultHrRenderer(tokens, idx, options, env, self)
  }
  return self.renderToken(tokens, idx, options)
}

function processKatex(html: string): string {
  html = html.replace(/\$\$([^$]+)\$\$/g, (_match, content) => {
    return `<div class="katex-display" data-katex="${encodeURIComponent(content.trim())}">$$${content}$$</div>`
  })
  
  html = html.replace(/(?<!\$)\$(?!\$)([^$\n]+)\$(?!\$)/g, (_match, content) => {
    return `<span class="katex-inline" data-katex="${encodeURIComponent(content.trim())}">$${content}$</span>`
  })
  
  return html
}

function processTaskLists(html: string): string {
  html = html.replace(/<li>\s*\[ \]/g, '<li class="task-list-item"><input type="checkbox" disabled> ')
  html = html.replace(/<li>\s*\[x\]/gi, '<li class="task-list-item"><input type="checkbox" checked disabled> ')
  return html
}

export function renderMarkdown(content: string): string {
  let html = md.render(content)
  html = processKatex(html)
  html = processTaskLists(html)
  return html
}

export function getTextStats(content: string) {
  const chars = content.length
  const words = content.trim() ? content.trim().split(/\s+/).length : 0
  const lines = content.split('\n').length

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
