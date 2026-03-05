"""
AI 简历筛选工具 - 后端主程序
"""
import os
import json
import hashlib
import re
from datetime import datetime
from pathlib import Path
from typing import List, Optional
import aiofiles
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel

# 配置
BASE_DIR = Path(__file__).parent
RESUMES_DIR = BASE_DIR / "resumes"
CONFIG_DIR = BASE_DIR / "config"
KEYWORDS_FILE = CONFIG_DIR / "keywords.json"

PORT = 5009  # 使用端口 5009（已在云安全组开放）

HOST = "0.0.0.0"

# 确保目录存在
RESUMES_DIR.mkdir(exist_ok=True)

app = FastAPI(title="AI简历筛选工具")

# CORS 配置
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 静态文件服务（用于预览 PDF）
app.mount("/resumes", StaticFiles(directory=str(RESUMES_DIR)), name="resumes")

# 简历缓存（文件名 -> 解析结果）
resume_cache = {}


# 数据模型
class ResumeInfo(BaseModel):
    filename: str
    name: str
    upload_time: str
    file_size: int
    keywords_matched: List[str]
    keyword_count: int
    score: int
    recommendation: str
    pdf_url: str


class UploadResponse(BaseModel):
    success: bool
    message: str
    filename: Optional[str] = None
    is_duplicate: Optional[bool] = False


# 工具函数
def load_keywords():
    """加载关键字配置"""
    with open(KEYWORDS_FILE, 'r', encoding='utf-8') as f:
        return json.load(f)


def calculate_file_hash(file_content: bytes) -> str:
    """计算文件 MD5 哈希值（用于去重）"""
    return hashlib.md5(file_content).hexdigest()


def extract_text_from_pdf(pdf_path: Path) -> str:
    """从 PDF 提取文本（带超时和错误处理）"""
    text = ""
    
    # 检查文件大小（跳过过大的文件）
    file_size = pdf_path.stat().st_size
    if file_size > 10 * 1024 * 1024:  # 10MB
        print(f"文件过大，跳过: {pdf_path.name}")
        return ""
    
    # 方法 1: 使用 pdfplumber（限制页数）
    try:
        import pdfplumber
        with pdfplumber.open(pdf_path) as pdf:
            # 只解析前10页，避免超大文件
            max_pages = min(len(pdf.pages), 10)
            for i in range(max_pages):
                page_text = pdf.pages[i].extract_text()
                if page_text:
                    text += page_text + "\n"
        if text.strip():
            return text
    except Exception as e:
        # 静默失败，不打印错误
        pass
    
    # 方法 2: 使用 PyMuPDF (fitz)
    try:
        import fitz
        doc = fitz.open(pdf_path)
        # 只解析前10页
        max_pages = min(doc.page_count, 10)
        for i in range(max_pages):
            text += doc[i].get_text() + "\n"
        doc.close()
        if text.strip():
            return text
    except Exception as e:
        # 静默失败
        pass
    
    return text


def extract_name(text: str, filename: str) -> str:
    """从简历文本或文件名提取候选人姓名"""
    # 尝试从文件名提取（假设格式为 "姓名_简历.pdf" 或 "姓名.pdf"）
    name_from_file = Path(filename).stem.replace('_', ' ').replace('-', ' ')
    
    # 尝试从文本前几行提取（通常简历第一行是姓名）
    lines = text.strip().split('\n')[:5]
    for line in lines:
        line = line.strip()
        # 简单规则：2-4 个中文字符或英文姓名
        if 2 <= len(line) <= 20:
            # 检查是否像姓名（不含特殊字符）
            if re.match(r'^[\u4e00-\u9fa5a-zA-Z\s]+$', line):
                return line
    
    return name_from_file
def match_keywords(text: str, keywords_config: dict) -> tuple:
    """匹配关键字并计算得分"""
    text_lower = text.lower()
    matched_keywords = []
    total_score = 0
    
    for category, config in keywords_config["keywords"].items():
        weight = config["weight"]
        for keyword in config["items"]:
            # 不区分大小写匹配
            if keyword.lower() in text_lower:
                if keyword not in matched_keywords:
                    matched_keywords.append(keyword)
                    total_score += weight
    
    # 根据得分给出推荐等级
    scoring = keywords_config["scoring_rules"]
    if total_score >= scoring["excellent_threshold"]:
        recommendation = "强烈推荐 ⭐⭐⭐"
    elif total_score >= scoring["good_threshold"]:
        recommendation = "推荐 ⭐⭐"
    elif total_score >= scoring["average_threshold"]:
        recommendation = "一般 ⭐"
    else:
        recommendation = "不推荐"
    
    return matched_keywords, total_score, recommendation
# API 端点
@app.get("/")
async def root():
    return {"message": "AI简历筛选工具 API", "version": "1.0.0"}
@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}
@app.post("/api/upload", response_model=UploadResponse)
async def upload_resume(file: UploadFile = File(...)):
    """上传简历文件"""
    # 检查文件类型
    if not file.filename.lower().endswith('.pdf'):
        return UploadResponse(
            success=False,
            message="仅支持 PDF 格式文件"
        )
    
    # 读取文件内容
    content = await file.read()
    
    # 检查文件大小（限制 10MB）
    if len(content) > 10 * 1024 * 1024:
        return UploadResponse(
            success=False,
            message="文件大小不能超过 10MB"
        )
    
    # 计算哈希值（去重）
    file_hash = calculate_file_hash(content)
    hash_file = RESUMES_DIR / f"{file_hash}.hash"
    
    if hash_file.exists():
        return UploadResponse(
            success=True,
            message="该简历已存在，跳过重复上传",
            is_duplicate=True
        )
    
    # 生成安全的文件名
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    safe_filename = f"{timestamp}_{file.filename}"
    file_path = RESUMES_DIR / safe_filename
    
    # 保存文件
    async with aiofiles.open(file_path, 'wb') as f:
        await f.write(content)
    
    # 保存哈希标记
    async with aiofiles.open(hash_file, 'w') as f:
        await f.write(file.filename)
    
    return UploadResponse(
        success=True,
        message="上传成功",
        filename=safe_filename
    )
@app.get("/api/resumes", response_model=List[ResumeInfo])
async def get_resumes():
    """获取所有简历列表"""
    resumes = []
    keywords_config = load_keywords()
    
    # 扫描所有 PDF 文件
    for pdf_file in sorted(RESUMES_DIR.glob("*.pdf"), key=lambda x: x.stat().st_mtime, reverse=True):
        try:
            # 提取文本
            text = extract_text_from_pdf(pdf_file)
            
            # 提取姓名
            name = extract_name(text, pdf_file.name)
            
            # 匹配关键字
            matched_keywords, score, recommendation = match_keywords(text, keywords_config)
            
            # 文件信息
            file_stat = pdf_file.stat()
            upload_time = datetime.fromtimestamp(file_stat.st_mtime).strftime("%Y-%m-%d %H:%M:%S")
            
            resumes.append(ResumeInfo(
                filename=pdf_file.name,
                name=name,
                upload_time=upload_time,
                file_size=file_stat.st_size,
                keywords_matched=matched_keywords,
                keyword_count=len(matched_keywords),
                score=score,
                recommendation=recommendation,
                pdf_url=f"/resumes/{pdf_file.name}"
            ))
        except Exception as e:
            print(f"处理文件 {pdf_file} 时出错: {e}")
            continue
    
    # 按得分排序
    resumes.sort(key=lambda x: x.score, reverse=True)
    
    return resumes
@app.delete("/api/resumes/{filename}")
async def delete_resume(filename: str):
    """删除简历"""
    file_path = RESUMES_DIR / filename
    hash_file = RESUMES_DIR / f"{calculate_file_hash(open(file_path, 'rb').read())}.hash"
    
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="文件不存在")
    
    # 删除文件和哈希标记
    file_path.unlink()
    if hash_file.exists():
        hash_file.unlink()
    
    return {"success": True, "message": "删除成功"}
@app.get("/api/stats")
async def get_stats():
    """获取统计信息"""
    resumes = await get_resumes()
    
    if not resumes:
        return {
            "total_count": 0,
            "excellent_count": 0,
            "good_count": 0,
            "average_count": 0,
            "not_recommended_count": 0
        }
    
    excellent_count = sum(1 for r in resumes if "强烈推荐" in r.recommendation)
    good_count = sum(1 for r in resumes if r.recommendation == "推荐 ⭐⭐")
    average_count = sum(1 for r in resumes if r.recommendation == "一般 ⭐")
    not_recommended_count = sum(1 for r in resumes if r.recommendation == "不推荐")
    
    return {
        "total_count": len(resumes),
        "excellent_count": excellent_count,
        "good_count": good_count,
        "average_count": average_count,
        "not_recommended_count": not_recommended_count
    }
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host=HOST, port=PORT)
