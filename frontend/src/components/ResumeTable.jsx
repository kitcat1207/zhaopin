import { Eye, Trash2 } from 'lucide-react';

function ResumeTable({ resumes, loading, onDelete }) {
  if (loading) {
    return (
      <div className="card p-6">
        <div className="animate-pulse">
          <div className="h-10 bg-gray-200 rounded mb-4"></div>
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-gray-100 rounded mb-2"></div>
          ))}
        </div>
      </div>
    );
  }

  if (resumes.length === 0) {
    return (
      <div className="card p-6">
        <div className="text-center py-20 text-[#85929E]">
          <div className="text-6xl mb-4">📭</div>
          <div className="text-lg font-semibold text-[#5D6D7E] mb-2">暂无简历数据</div>
          <div className="text-sm">上传 PDF 简历开始筛选</div>
        </div>
      </div>
    );
  }

  const getBadgeClass = (recommendation) => {
    if (recommendation.includes('强烈推荐')) return 'badge-excellent';
    if (recommendation.includes('推荐')) return 'badge-good';
    if (recommendation.includes('一般')) return 'badge-average';
    return 'badge-poor';
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-[#1A3A2B]">简历列表</h2>
        <span className="text-sm text-[#85929E]">共 {resumes.length} 份简历</span>
      </div>

      <div className="overflow-x-auto rounded-2xl bg-white">
        <table className="w-full">
          <thead>
            <tr className="bg-[#F5F7F6]">
              <th className="px-5 py-3.5 text-left text-xs font-semibold text-[#5D6D7E] uppercase tracking-wider border-b border-[#E5E9E7]">
                候选人
              </th>
              <th className="px-5 py-3.5 text-left text-xs font-semibold text-[#5D6D7E] uppercase tracking-wider border-b border-[#E5E9E7]">
                推荐等级
              </th>
              <th className="px-5 py-3.5 text-left text-xs font-semibold text-[#5D6D7E] uppercase tracking-wider border-b border-[#E5E9E7]">
                得分
              </th>
              <th className="px-5 py-3.5 text-left text-xs font-semibold text-[#5D6D7E] uppercase tracking-wider border-b border-[#E5E9E7]">
                命中关键字
              </th>
              <th className="px-5 py-3.5 text-left text-xs font-semibold text-[#5D6D7E] uppercase tracking-wider border-b border-[#E5E9E7]">
                上传时间
              </th>
              <th className="px-5 py-3.5 text-left text-xs font-semibold text-[#5D6D7E] uppercase tracking-wider border-b border-[#E5E9E7]">
                文件大小
              </th>
              <th className="px-5 py-3.5 text-left text-xs font-semibold text-[#5D6D7E] uppercase tracking-wider border-b border-[#E5E9E7]">
                操作
              </th>
            </tr>
          </thead>
          <tbody>
            {resumes.map((resume, index) => (
              <tr key={index} className="hover:bg-[#FAFBFA] transition-colors">
                <td className="px-5 py-4 border-b border-[#E5E9E7]">
                  <span className="font-semibold text-[#1A3A2B]">{resume.name}</span>
                </td>
                <td className="px-5 py-4 border-b border-[#E5E9E7]">
                  <span className={`badge ${getBadgeClass(resume.recommendation)}`}>
                    {resume.recommendation}
                  </span>
                </td>
                <td className="px-5 py-4 border-b border-[#E5E9E7]">
                  <span className="font-bold text-base">{resume.score}</span>
                </td>
                <td className="px-5 py-4 border-b border-[#E5E9E7]">
                  <div className="flex flex-wrap gap-1.5">
                    {resume.keywords_matched.map((kw, i) => (
                      <span
                        key={i}
                        className="bg-[#F5F7F6] text-[#16A085] px-2.5 py-1 rounded-full text-xs font-medium border border-[#CBD5D9]"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-5 py-4 border-b border-[#E5E9E7] text-sm">
                  {resume.upload_time}
                </td>
                <td className="px-5 py-4 border-b border-[#E5E9E7] text-sm">
                  {formatFileSize(resume.file_size)}
                </td>
                <td className="px-5 py-4 border-b border-[#E5E9E7]">
                  <div className="flex gap-2">
                    <a
                      href={`http://43.128.79.170:5009${resume.pdf_url}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#16A085] hover:bg-[#F5F7F6] px-2 py-1 rounded-lg text-sm font-medium transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                      预览
                    </a>
                    <button
                      onClick={() => onDelete(resume.filename)}
                      className="inline-flex items-center gap-1 text-[#EF5350] hover:bg-red-50 px-2 py-1 rounded-lg text-sm font-medium transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                      删除
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ResumeTable;
