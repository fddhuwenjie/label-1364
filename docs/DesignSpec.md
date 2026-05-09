# 设计规范 - MarkFlow

## 1. 设计理念

### 1.1 核心原则
- **简约专注** - 去除干扰，专注写作
- **优雅精致** - 每个像素都经过精心设计
- **流畅自然** - 动画过渡如行云流水

### 1.2 设计灵感
参考 Notion、Bear、Typora 等顶级编辑器的设计语言

---

## 2. 色彩系统

### 2.1 品牌色
| 名称 | 色值 | 用途 |
|------|------|------|
| Primary | `#6366f1` | 主色调、按钮、链接 |
| Primary Light | `#818cf8` | 悬停状态 |
| Primary Dark | `#4f46e5` | 点击状态 |

### 2.2 亮色主题
| 名称 | 色值 | 用途 |
|------|------|------|
| Background Primary | `#f8fafc` | 主背景 |
| Background Secondary | `#ffffff` | 卡片/面板背景 |
| Background Tertiary | `#f1f5f9` | 次级背景/Hover |
| Text Primary | `#1e293b` | 主要文字 |
| Text Secondary | `#64748b` | 次要文字 |
| Border | `#e2e8f0` | 边框/分割线 |

### 2.3 暗色主题
| 名称 | 色值 | 用途 |
|------|------|------|
| Background Primary | `#1a1a2e` | 主背景 |
| Background Secondary | `#16213e` | 卡片/面板背景 |
| Background Tertiary | `#0f3460` | 次级背景/Hover |
| Text Primary | `#e8e8e8` | 主要文字 |
| Text Secondary | `#a0a0a0` | 次要文字 |
| Border | `#2d2d44` | 边框/分割线 |

---

## 3. 字体系统

### 3.1 字体族
```css
/* 界面字体 */
font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;

/* 代码字体 */
font-family: 'JetBrains Mono', 'Fira Code', 'SF Mono', Monaco, 'Andale Mono', monospace;
```

### 3.2 字体大小
| 级别 | 大小 | 行高 | 用途 |
|------|------|------|------|
| Display | 32px | 1.2 | 大标题 |
| H1 | 24px | 1.3 | 一级标题 |
| H2 | 20px | 1.3 | 二级标题 |
| H3 | 18px | 1.4 | 三级标题 |
| Body | 16px | 1.6 | 正文 |
| Small | 14px | 1.5 | 辅助文字 |
| Caption | 12px | 1.4 | 标签/提示 |

---

## 4. 间距系统

基于 4px 网格系统：

| 名称 | 值 | 用途 |
|------|------|------|
| xs | 4px | 图标间距 |
| sm | 8px | 紧凑间距 |
| md | 16px | 标准间距 |
| lg | 24px | 宽松间距 |
| xl | 32px | 分区间距 |
| 2xl | 48px | 大分区间距 |

---

## 5. 圆角规范

| 级别 | 值 | 用途 |
|------|------|------|
| None | 0 | 无圆角 |
| Small | 4px | 小按钮/标签 |
| Medium | 8px | 按钮/卡片 |
| Large | 12px | 大卡片/模态框 |
| Full | 50% | 圆形元素 |

---

## 6. 阴影规范

### 6.1 亮色主题阴影
```css
/* 小阴影 - 按钮/输入框 */
box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);

/* 中阴影 - 卡片/下拉菜单 */
box-shadow: 0 4px 6px rgba(0, 0, 0, 0.07), 0 2px 4px rgba(0, 0, 0, 0.05);

/* 大阴影 - 模态框/弹窗 */
box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1), 0 6px 10px rgba(0, 0, 0, 0.08);
```

### 6.2 暗色主题阴影
```css
/* 使用更强的阴影或发光效果 */
box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
```

---

## 7. 动画规范

### 7.1 过渡时间
| 类型 | 时间 | 曲线 | 用途 |
|------|------|------|------|
| Fast | 150ms | ease-out | 按钮/图标状态 |
| Normal | 250ms | ease-in-out | 颜色/背景变化 |
| Slow | 350ms | ease | 展开/收起 |
| Smooth | 500ms | cubic-bezier | 页面切换 |

### 7.2 常用动画
```css
/* 淡入 */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* 滑入 */
@keyframes slideIn {
  from { transform: translateY(-10px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

/* 缩放 */
@keyframes scaleIn {
  from { transform: scale(0.95); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}
```

---

## 8. 组件规范

### 8.1 按钮
- 主按钮: 品牌色背景 + 白色文字
- 次按钮: 透明背景 + 边框
- 文字按钮: 仅文字 + Hover 背景
- 图标按钮: 36x36px + 8px 圆角

### 8.2 输入框
- 高度: 40px
- 圆角: 8px
- 边框: 1px solid border-color
- Focus: 品牌色边框 + 发光

### 8.3 卡片
- 背景: background-secondary
- 圆角: 12px
- 阴影: 中阴影
- 内边距: 16px - 24px

---

## 9. 布局规范

### 9.1 整体布局
```
┌─────────────────────────────────────────────────────┐
│                    Header (56px)                     │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌──────────────────┐ ┌──────────────────┐        │
│  │                  │ │                  │        │
│  │     Editor       │ │     Preview      │        │
│  │     (50%)        │ │     (50%)        │        │
│  │                  │ │                  │        │
│  └──────────────────┘ └──────────────────┘        │
│                                                     │
├─────────────────────────────────────────────────────┤
│                   StatusBar (28px)                   │
└─────────────────────────────────────────────────────┘
```

### 9.2 面板头部
- 高度: 40px
- 字体: 12px + 大写 + 字间距 0.5px
- 背景: background-tertiary

---

## 10. 响应式断点

| 名称 | 宽度 | 行为 |
|------|------|------|
| Mobile | < 768px | 单栏布局，切换编辑/预览 |
| Tablet | 768px - 1024px | 分屏布局，比例可调 |
| Desktop | > 1024px | 完整分屏布局 |

---

**文档版本**: v1.0  
**创建日期**: 2026-02-04
