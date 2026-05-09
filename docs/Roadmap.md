# 项目路线图 - MarkFlow

## 阶段总览

| 阶段 | 名称 | 任务数 | 状态 |
|------|------|--------|------|
| P0 | 项目初始化 | 4 | ✅ 已完成 |
| P1 | 设计系统 | 3 | ✅ 已完成 |
| P2 | 核心功能 | 6 | ✅ 已完成 |
| P3 | 高级功能 | 4 | ✅ 已完成 |
| P4 | Docker部署 | 3 | ✅ 已完成 |

---

## P0: 项目初始化

- [x] T0.1 - 创建项目结构 (frontend-app/)
- [x] T0.2 - 初始化 Vite + React + TypeScript
- [x] T0.3 - 配置 Ant Design 6.1.0
- [x] T0.4 - 配置 ESLint + 代码规范

## P1: 设计系统

- [x] T1.1 - 创建 DesignSpec.md 设计规范
- [x] T1.2 - 实现主题系统 (亮色/暗色)
- [x] T1.3 - 实现布局组件 (Header/Sidebar/Content)

## P2: 核心功能

- [x] T2.1 - 集成 CodeMirror 编辑器
- [x] T2.2 - 集成 markdown-it 解析器
- [x] T2.3 - 实现实时预览功能
- [x] T2.4 - 实现同步滚动
- [x] T2.5 - 实现文件操作 (新建/打开/保存)
- [x] T2.6 - 实现最近文件列表

## P3: 高级功能

- [x] T3.1 - 集成 KaTeX 数学公式
- [x] T3.2 - 集成 Mermaid 流程图
- [x] T3.3 - 实现导出 HTML
- [x] T3.4 - 实现代码块语法高亮

## P4: Docker 部署

- [x] T4.1 - 编写 Dockerfile (多阶段构建)
- [x] T4.2 - 配置 docker-compose.yml
- [x] T4.3 - 完善 README.md 文档

---

## 验收检查清单

- [x] `docker compose up --build -d` 一键启动
- [x] `http://localhost:8081` 可访问
- [x] 启动日志输出 "Startup Success"
- [x] 核心编辑功能完整可用
- [x] UI 达到设计标准

---

**最后更新**: 2026-02-04
