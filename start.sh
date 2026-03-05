#!/bin/bash
# AI 简历筛选工具 - 启动脚本

echo "🚀 启动 AI 简历筛选工具..."

# 停止旧进程
echo "🧹 清理旧进程..."
pkill -f 'python.*main.py' 2>/dev/null || true
pkill -f 'http.server 5008' 2>/dev/null || true
sleep 1

# 启动后端
echo "🔧 启动后端服务 (端口 5009)..."
cd /root/Project_temp/zhaopin/backend
source venv/bin/activate
nohup python main.py > /tmp/zhaopin_backend.log 2>&1 &
BACKEND_PID=$!

# 启动前端（使用 serve，性能比 Python http.server 快 10-100 倍）
echo "🎨 启动前端服务 (端口 5008)..."
cd /root/Project_temp/zhaopin/frontend/dist
nohup serve -l 5008 -s . > /tmp/zhaopin_frontend.log 2>&1 &
FRONTEND_PID=$!

sleep 3

# 检查服务
if pgrep -f "python main.py" > /dev/null && pgrep -f "serve -l 5008" > /dev/null; then
    echo ""
    echo "✅ 服务启动成功！"
    echo ""
    echo "📍 后端 API: http://43.128.79.170:5009"
    echo "📍 前端页面: http://43.128.79.170:5008"
    echo ""
    echo "📝 日志位置:"
    echo "   后端: /tmp/zhaopin_backend.log"
    echo "   前端: /tmp/zhaopin_frontend.log"
    echo ""
    echo "🛑 停止服务: pkill -f 'python.*main.py'; pkill -f 'serve -l 5008'"
else
    echo "❌ 服务启动失败，请检查日志"
    tail -20 /tmp/zhaopin_backend.log
fi
