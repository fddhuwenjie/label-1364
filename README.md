# MarkFlow - 本地离线 Markdown 编辑器

一款精美的 Markdown 编辑应用，支持 Web 和桌面端，完全离线可用。

---

## 项目介绍

MarkFlow 是一个本地离线 Markdown 编辑器，具备以下特性：

- 实时预览，分屏/编辑/预览三种视图模式
- 亮色/暗色主题切换
- 支持 GFM 语法、代码高亮、数学公式（KaTeX）、流程图（Mermaid）
- 文件新建、打开、保存、导出 HTML
- 桌面端支持原生菜单和快捷键

---

## 如何运行

### Web 端 - Docker 部署（推荐）

```bash
# 构建并启动
docker compose up --build -d

# 访问
open http://localhost:8081

# 停止
docker compose down
```

### Web 端 - 本地开发

```bash
cd frontend-app
npm install
npm run dev
# 访问 http://localhost:5173
```

### 桌面端 - 直接启动（推荐）

```bash
# 一键启动桌面应用（无需浏览器）
./start.sh
```

脚本会自动：安装依赖 → 构建前端 → 构建 Electron → 启动桌面窗口

### 桌面端 - 手动启动

```bash
cd frontend-app
npm install

# 直接启动桌面应用（生产模式）
npm start

# 开发模式（热重载）
npm run electron:dev

# 打包发布（生成安装包到 release 目录）
npm run electron:build
```

---

## 服务说明

| 服务 | 端口 | 说明 |
|------|------|------|
| frontend-app | 8081 | Web 应用（Docker） |
| frontend-app | 5173 | Web 应用（本地开发） |
| Electron | - | 桌面应用（独立运行） |

---

## 测试账号

本应用为**本地离线应用**，无需登录，打开即用。

---

## 题目内容
我希望实现一个本地个人离线使用的Markdown桌面应用，然后我希望使用ant design6.1.0版，其他的技术请做好匹配 Eslint NPM Typescript官网 Ant design官网 React官网 Vite官网 Electron官网

### 项目要求
实现一个本地个人离线使用的 Markdown 桌面应用

### 技术栈
- Ant Design 6.1.0
- React 18
- Vite 5
- TypeScript 5
- ESLint 9
- Electron

### Docker 规范
- 子项目目录：`frontend-app`
- 前端端口映射：8081
- 启动命令：`docker compose up --build -d`

---

## 技术架构

| 技术 | 版本 |
|------|------|
| React | 18.x |
| Ant Design | 6.1.0 |
| Vite | 5.x |
| TypeScript | 5.x |
| CodeMirror | 6.x |
| Electron | 33.x |
| Docker + Nginx | Alpine |

---

## 项目结构

```
frontend-app/src/
├── components/     # UI 组件（Header、Editor、Preview、StatusBar）
├── hooks/          # 自定义 Hooks（useElectron）
├── stores/         # 状态管理（Zustand）
├── styles/         # 全局样式
├── types/          # TypeScript 类型定义
└── utils/
    ├── fileHandler.ts  # 文件操作（打开、保存、导出）
    ├── markdown.ts     # Markdown 渲染
    ├── logger.ts       # 日志管理（debug/info/warn/error）
    └── validator.ts    # 输入校验（文件名、大小、类型）
```

---

## License

MIT
