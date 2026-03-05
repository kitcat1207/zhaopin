# 部署指南

## 🚀 生产环境部署

### 系统要求

- **操作系统**：Ubuntu 20.04+ / CentOS 7+
- **Python**：3.9+
- **Node.js**：18+
- **内存**：至少 2GB
- **磁盘**：至少 10GB

### 1. 服务器准备

```bash
# 更新系统
sudo apt update && sudo apt upgrade -y

# 安装 Python 和 pip
sudo apt install python3 python3-pip python3-venv -y

# 安装 Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# 安装 serve（用于前端静态文件服务）
sudo npm install -g serve
```

### 2. 克隆项目

```bash
cd /root
git clone https://github.com/kitcat1207/zhaopin.git
cd zhaopin
```

### 3. 后端部署

```bash
cd backend

# 创建虚拟环境
python3 -m venv venv
source venv/bin/activate

# 安装依赖
pip install -r requirements.txt

# 配置关键字（可选）
nano config/keywords.json

# 测试运行
python main.py
```

### 4. 前端部署

```bash
cd ../frontend

# 安装依赖
npm install

# 构建生产版本
npm run build

# 测试静态文件服务
serve -l 5008 -s dist
```

### 5. 配置防火墙

```bash
# 开放端口
sudo ufw allow 5008/tcp  # 前端
sudo ufw allow 5009/tcp  # 后端

# 检查状态
sudo ufw status
```

### 6. 使用启动脚本

```bash
cd /root/zhaopin

# 赋予执行权限
chmod +x start.sh

# 启动服务
./start.sh
```

### 7. 配置 systemd 服务（推荐）

#### 后端服务

创建 `/etc/systemd/system/zhaopin-backend.service`：

```ini
[Unit]
Description=Zhaopin Backend API
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=/root/zhaopin/backend
Environment="PATH=/root/zhaopin/backend/venv/bin"
ExecStart=/root/zhaopin/backend/venv/bin/python main.py
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

#### 前端服务

创建 `/etc/systemd/system/zhaopin-frontend.service`：

```ini
[Unit]
Description=Zhaopin Frontend
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=/root/zhaopin/frontend/dist
ExecStart=/usr/bin/serve -l 5008 -s .
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

#### 启用服务

```bash
# 重新加载 systemd
sudo systemctl daemon-reload

# 启动服务
sudo systemctl start zhaopin-backend
sudo systemctl start zhaopin-frontend

# 设置开机自启
sudo systemctl enable zhaopin-backend
sudo systemctl enable zhaopin-frontend

# 查看状态
sudo systemctl status zhaopin-backend
sudo systemctl status zhaopin-frontend
```

### 8. 配置 Nginx 反向代理（可选）

创建 `/etc/nginx/sites-available/zhaopin`：

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # 前端
    location / {
        proxy_pass http://localhost:5008;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # 后端 API
    location /api {
        proxy_pass http://localhost:5009;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # CORS
        add_header Access-Control-Allow-Origin *;
        add_header Access-Control-Allow-Methods 'GET, POST, DELETE, OPTIONS';
        add_header Access-Control-Allow-Headers 'Content-Type';
    }

    # 简历文件
    location /resumes {
        proxy_pass http://localhost:5009;
    }
}
```

启用配置：

```bash
sudo ln -s /etc/nginx/sites-available/zhaopin /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 9. SSL 证书（推荐）

```bash
# 安装 Certbot
sudo apt install certbot python3-certbot-nginx -y

# 获取证书
sudo certbot --nginx -d your-domain.com

# 自动续期
sudo certbot renew --dry-run
```

## 🔧 维护命令

### 查看日志

```bash
# 后端日志
tail -f /tmp/zhaopin_backend.log

# 前端日志
tail -f /tmp/zhaopin_frontend.log

# systemd 日志
sudo journalctl -u zhaopin-backend -f
sudo journalctl -u zhaopin-frontend -f
```

### 重启服务

```bash
# 使用 systemd
sudo systemctl restart zhaopin-backend
sudo systemctl restart zhaopin-frontend

# 或手动重启
pkill -f "python.*main.py"
pkill -f "serve -l 5008"
./start.sh
```

### 更新代码

```bash
cd /root/zhaopin
git pull origin main

# 重新构建前端
cd frontend
npm install
npm run build

# 重启服务
sudo systemctl restart zhaopin-backend
sudo systemctl restart zhaopin-frontend
```

### 备份数据

```bash
# 备份简历文件
tar -czf zhaopin_backup_$(date +%Y%m%d).tar.gz backend/resumes/

# 备份配置
cp backend/config/keywords.json keywords_backup_$(date +%Y%m%d).json
```

## 📊 监控

### 检查服务状态

```bash
# 检查端口
netstat -tlnp | grep -E "5008|5009"

# 检查进程
ps aux | grep -E "python.*main.py|serve -l 5008"

# 检查磁盘空间
df -h

# 检查内存
free -h
```

### 性能监控

```bash
# 安装 htop
sudo apt install htop -y

# 实时监控
htop
```

## 🐛 故障排查

### 问题 1：端口被占用

```bash
# 查找占用端口的进程
sudo lsof -i :5008
sudo lsof -i :5009

# 杀掉进程
sudo kill -9 <PID>
```

### 问题 2：权限错误

```bash
# 修改文件权限
sudo chown -R $USER:$USER /root/zhaopin
chmod -R 755 /root/zhaopin
```

### 问题 3：依赖安装失败

```bash
# 清理缓存
pip cache purge
npm cache clean --force

# 重新安装
pip install -r requirements.txt --no-cache-dir
npm install --force
```

## 🔐 安全建议

1. **修改默认端口**：避免使用常见端口
2. **配置防火墙**：只开放必要的端口
3. **使用 HTTPS**：配置 SSL 证书
4. **限制文件大小**：防止恶意上传
5. **定期备份**：保护重要数据
6. **更新依赖**：及时修复安全漏洞

## 📞 技术支持

如有问题，请：
1. 查看日志文件
2. 检查 GitHub Issues
3. 联系开发者

---

**部署完成后，访问 http://your-server-ip:5008 即可使用！**
