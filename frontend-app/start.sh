#!/bin/bash
# 直接启动桌面应用（不启动web服务器）
cd "$(dirname "$0")"

echo "🚀 启动 MarkFlow 桌面应用..."

# 安装依赖（如果需要）
if [ ! -node_modules ]; then
    echo "📦 安装依赖..."
    npm install
fi

# 编译Electron TypeScript代码并启动
npm run start
