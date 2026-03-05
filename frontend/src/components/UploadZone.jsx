import { useState, useRef } from 'react';
import { Upload, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { api } from '../api';

function UploadZone({ onUploadComplete }) {
  const [dragover, setDragover] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentFile, setCurrentFile] = useState('');
  const [uploadSpeed, setUploadSpeed] = useState(0);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [totalFiles, setTotalFiles] = useState(0);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragover(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragover(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragover(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleFileSelect = (e) => {
    handleFiles(e.target.files);
  };

  const handleFiles = async (files) => {
    const pdfFiles = Array.from(files).filter(file => file.type === 'application/pdf');

    if (pdfFiles.length === 0) {
      alert('请选择 PDF 文件');
      return;
    }

    setUploading(true);
    setProgress(0);
    setCurrentFile('');
    setUploadSpeed(0);
    setUploadedFiles([]);
    setTotalFiles(pdfFiles.length);

    let successCount = 0;
    let duplicateCount = 0;
    let failCount = 0;

    for (let i = 0; i < pdfFiles.length; i++) {
      const file = pdfFiles[i];
      const startTime = Date.now();
      const fileSize = file.size;
      setCurrentFile(file.name);
      const percent = ((i + 1) / pdfFiles.length) * 100;
      setProgress(percent);

      try {
        const result = await api.uploadResume(file);
        const endTime = Date.now();
        const duration = (endTime - startTime) / 1000;
        
        // 计算速度（KB/s）
        let speed = 0;
        if (duration > 0) {
          speed = (fileSize / 1024 / duration).toFixed(2);
        } else {
          speed = (fileSize / 1024).toFixed(2); // 如果时间太短，直接显示文件大小
        }
        setUploadSpeed(speed);

        if (result.success) {
          if (result.is_duplicate) {
            duplicateCount++;
            setUploadedFiles(prev => [...prev, { 
              name: file.name, 
              status: 'duplicate', 
              speed,
              size: formatFileSize(fileSize)
            }]);
          } else {
            successCount++;
            setUploadedFiles(prev => [...prev, { 
              name: file.name, 
              status: 'success', 
              speed,
              size: formatFileSize(fileSize)
            }]);
          }
        } else {
          failCount++;
          setUploadedFiles(prev => [...prev, { 
            name: file.name, 
            status: 'failed', 
            speed: 0,
            size: formatFileSize(fileSize)
          }]);
        }
      } catch (error) {
        console.error('上传失败:', error);
        failCount++;
        setUploadedFiles(prev => [...prev, { 
          name: file.name, 
          status: 'failed', 
          speed: 0,
          size: formatFileSize(fileSize)
        }]);
      }
    }

    setUploading(false);
    setProgress(0);
    setCurrentFile('');
    setUploadSpeed(0);

    let message = '';
    if (successCount > 0) message += `成功上传 ${successCount} 个文件 `;
    if (duplicateCount > 0) message += `跳过 ${duplicateCount} 个重复文件 `;
    if (failCount > 0) message += `${failCount} 个文件上传失败`;

    alert(message || '上传完成');

    if (successCount > 0) {
      onUploadComplete();
      setTimeout(() => setUploadedFiles([]), 3000);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const formatSpeed = (kbPerSec) => {
    if (kbPerSec < 1024) return `${kbPerSec} KB/s`;
    return `${(kbPerSec / 1024).toFixed(2)} MB/s`;
  };

  return (
    <div className="card p-10 mb-8">
      <div
        className={`border-2 border-dashed rounded-2xl p-16 text-center cursor-pointer transition-all ${
          dragover
            ? 'border-[#16A085] bg-[#F5F7F6] scale-[1.01]'
            : 'border-[#CBD5D9] bg-[#FAFBFA] hover:border-[#16A085] hover:bg-[#F5F7F6]'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <Upload className="w-14 h-14 text-[#85929E] mx-auto mb-4" />
        <div className="text-lg font-semibold text-[#1A3A2B] mb-2">
          拖拽 PDF 文件到此处
        </div>
        <div className="text-sm text-[#85929E]">
          或点击选择文件（支持多文件上传）
        </div>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      {uploading && (
        <div className="mt-5 space-y-3">
          {/* 进度条 */}
          <div className="w-full h-2 bg-[#F5F7F6] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#16A085] to-[#1ABC9C] transition-all duration-300 rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* 当前文件和速度 */}
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <div className="animate-spin w-4 h-4 border-2 border-[#16A085] border-t-transparent rounded-full"></div>
              <span className="text-[#1A3A2B] font-medium">{currentFile}</span>
            </div>
            <span className="text-[#16A085] font-medium">{uploadSpeed} KB/s</span>
          </div>
        </div>
      )}

      {/* 已上传文件列表 */}
      {uploadedFiles.length > 0 && (
        <div className="mt-5 space-y-2">
          <div className="text-sm font-semibold text-[#1A3A2B] mb-3">
            上传结果 ({uploadedFiles.length}/{totalFiles})：
          </div>
          {uploadedFiles.map((file, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-[#F5F7F6] rounded-lg">
              <div className="flex items-center gap-3 flex-1">
                {file.status === 'success' && (
                  <CheckCircle className="w-5 h-5 text-[#4CAF50] flex-shrink-0" />
                )}
                {file.status === 'duplicate' && (
                  <AlertCircle className="w-5 h-5 text-[#FF9800] flex-shrink-0" />
                )}
                {file.status === 'failed' && (
                  <XCircle className="w-5 h-5 text-[#EF5350] flex-shrink-0" />
                )}
                <div className="flex-1">
                  <div className="text-sm font-medium text-[#1A3A2B]">{file.name}</div>
                  <div className="text-xs text-[#85929E] mt-1">{file.size}</div>
                </div>
              </div>
              <div className="text-xs text-[#16A085] font-medium ml-3">
                {formatSpeed(file.speed)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default UploadZone;
