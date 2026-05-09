#!/bin/bash
# MarkFlow 桌面应用启动脚本
# 用法: ./start.sh        # 完整构建并启动
#       ./start.sh --no-build   # 仅启动（需已构建过）

set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT/frontend-app"

SKIP_BUILD=false
for arg in "$@"; do
  [ "$arg" = "--no-build" ] && SKIP_BUILD=true
done

echo "=========================================="
echo "  MarkFlow 桌面应用"
echo "=========================================="
echo "  目录: $ROOT/frontend-app"
echo ""

# 检查 Node.js
if ! command -v node &> /dev/null; then
  echo "错误: 未找到 Node.js，请先安装 Node.js 18+"
  exit 1
fi
echo "  Node: $(node -v)"
echo ""

# 安装依赖（若 node_modules 不存在）
if [ ! -d "node_modules" ]; then
  echo "==> 安装依赖..."
  npm install --legacy-peer-deps
  echo ""
fi

if [ "$SKIP_BUILD" = true ]; then
  echo "==> 跳过构建，直接启动..."
  if [ ! -f "dist/index.html" ] || [ ! -f "electron/main.js" ]; then
    echo "错误: 未检测到构建产物，请先执行完整启动: ./start.sh"
    exit 1
  fi
  exec npx electron .
fi

# 完整流程：构建前端 → 构建 Electron → 启动
echo "==> 构建前端..."
npm run build
echo ""
echo "==> 构建 Electron 主进程..."
npm run build:electron
echo ""
echo "==> 启动桌面窗口..."
exec npx electron .
