# ===================================
# Stage 1: Build Stage
# ===================================
FROM --platform=$BUILDPLATFORM node:20-alpine AS builder

# 设置工作目录
WORKDIR /app

# 复制包管理文件
COPY package.json ./

# 安装依赖
RUN npm install --registry=https://registry.npmmirror.com --legacy-peer-deps

# 复制源代码
COPY . .

# 构建应用
RUN npm run build

# ===================================
# Stage 2: Production Stage
# ===================================
FROM nginx:alpine AS production

# 复制 nginx 配置
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 从构建阶段复制构建产物
COPY --from=builder /app/dist /usr/share/nginx/html

# 创建启动脚本
RUN echo '#!/bin/sh' > /docker-entrypoint.d/99-startup-log.sh && \
    echo 'echo "=========================================="' >> /docker-entrypoint.d/99-startup-log.sh && \
    echo 'echo "Startup Success"' >> /docker-entrypoint.d/99-startup-log.sh && \
    echo 'echo "=========================================="' >> /docker-entrypoint.d/99-startup-log.sh && \
    echo 'echo "Frontend: http://localhost:8081"' >> /docker-entrypoint.d/99-startup-log.sh && \
    echo 'echo "=========================================="' >> /docker-entrypoint.d/99-startup-log.sh && \
    chmod +x /docker-entrypoint.d/99-startup-log.sh

# 暴露端口
EXPOSE 80

# 启动 nginx
CMD ["nginx", "-g", "daemon off;"]
