# 数豆科技AI简历筛选助手

一个基于 AI 的智能简历筛选系统，帮助 HR 快速筛选和评估候选人简历。

## 🎯 功能特点

- 📄 **PDF 简历解析**：自动提取简历文本内容
- 🔍 **关键字匹配**：基于可配置的关键字库智能评分
- 📊 **智能评级**：自动分类为优秀/良好/一般/不推荐
- 🎨 **现代化界面**：React 19 + Tailwind CSS 4 设计
- ⚡ **高性能**：Node.js serve 提供静态文件服务
- 🔄 **实时上传**：支持批量上传，实时显示进度

## 🛠️ 技术栈

### 后端
- **框架**：FastAPI
- **PDF 解析**：pdfplumber + PyMuPDF
- **数据存储**：文件系统 + MD5 去重
- **Python 版本**：3.9+

### 前端
- **框架**：React 19
- **构建工具**：Vite 7
- **样式**：Tailwind CSS 4
- **图标**：Lucide React
- **HTTP 客户端**：Axios

## 📦 安装部署

### 1. 克隆项目

```bash
git clone https://github.com/kitcat1207/zhaopin.git
cd zhaopin
```

### 2. 后端设置

```bash
cd backend

# 创建虚拟环境
python3 -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 安装依赖
pip install -r requirements.txt

# 启动后端（默认端口 5009）
python main.py
```

### 3. 前端设置

```bash
cd frontend

# 安装依赖
npm install

# 开发模式
npm run dev

# 生产构建
npm run build

# 使用 serve 启动（推荐）
npm install -g serve
serve -l 5008 -s dist
```

### 4. 一键启动（推荐）

```bash
# 使用启动脚本
./start.sh
```

## 🚀 快速开始

### 配置关键字

编辑 `backend/config/keywords.json` 配置筛选关键字：

```json
{
  "keywords": {
    "核心技术": {
      "weight": 3,
      "items": ["Python", "FastAPI", "React", "Vue"]
    },
    "编程语言": {
      "weight": 2,
      "items": ["JavaScript", "TypeScript", "Java"]
    }
  },
  "thresholds": {
    "excellent": 15,
    "good": 10,
    "average": 5
  }
}
```

### 上传简历

1. 访问 http://localhost:5008
2. 拖拽或点击上传 PDF 简历
3. 系统自动解析并评分
4. 查看筛选结果

## 📊 评分规则

- **优秀**：得分 ≥ 15 分
- **良好**：得分 ≥ 10 分
- **一般**：得分 ≥ 5 分
- **不推荐**：得分 < 5 分

## 🔧 配置说明

### 端口配置

- **前端**：5008（可在 `start.sh` 中修改）
- **后端**：5009（可在 `backend/main.py` 中修改 `PORT` 变量）

### 文件大小限制

默认限制 10MB，可在 `backend/main.py` 中修改：

```python
if len(content) > 10 * 1024 * 1024:  # 10MB
    return UploadResponse(...)
```

### PDF 解析优化

为提高性能，默认只解析前 10 页：

```python
max_pages = min(len(pdf.pages), 10)
```

## 📁 项目结构

```
zhaopin/
├── backend/                 # 后端代码
│   ├── main.py             # FastAPI 主程序
│   ├── requirements.txt    # Python 依赖
│   ├── config/             # 配置文件
│   │   └── keywords.json   # 关键字配置
│   └── resumes/            # 简历存储目录
├── frontend/               # 前端代码
│   ├── src/
│   │   ├── components/     # React 组件
│   │   ├── api.js          # API 调用
│   │   ├── App.jsx         # 主组件
│   │   └── main.jsx        # 入口文件
│   ├── dist/               # 构建输出
│   └── package.json        # 依赖配置
├── start.sh                # 启动脚本
└── README.md               # 项目文档
```

## 🎨 界面预览

- **主题色**：深青绿 (#16A085)
- **设计风格**：现代简约，卡片式布局
- **响应式**：支持桌面和移动端

## ⚡ 性能优化

### 已实现
- ✅ 使用 Node.js serve 替代 Python http.server（性能提升 10-100 倍）
- ✅ 限制 PDF 解析页数（前 10 页）
- ✅ 静默失败处理（避免错误日志堆积）
- ✅ 文件去重（MD5 哈希）

### 待优化
- 🔄 添加 Redis 缓存
- 🔄 后台任务队列（异步解析）
- 🔄 数据库存储（替代文件系统）

## 🐛 常见问题

### 1. 页面加载慢

**原因**：PDF 解析需要时间（每个文件 7-8 秒）

**解决方案**：
- 短期：添加加载提示
- 长期：实现缓存机制

### 2. 上传失败

**检查项**：
- 后端服务是否运行（端口 5009）
- 防火墙是否开放端口
- 文件大小是否超过 10MB
- 文件格式是否为 PDF

### 3. CORS 错误

**解决方案**：
- 确认前端 API 地址正确（`frontend/src/api.js`）
- 确认后端 CORS 配置正确（`backend/main.py`）

## 📝 开发日志

### 2026-03-05
- ✅ 完成基础功能开发
- ✅ 优化 PDF 解析性能
- ✅ 修复 CORS 和端口问题
- ✅ 添加实时上传进度显示
- ✅ 部署到生产环境

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

## 👨‍💻 作者

**数豆科技**

- GitHub: [@kitcat1207](https://github.com/kitcat1207)
- Email: kdoxomarthawalters@gmail.com

## 🙏 致谢

感谢所有贡献者和使用者的支持！

---

**⭐ 如果这个项目对你有帮助，请给个 Star！**
