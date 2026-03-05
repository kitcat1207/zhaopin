import { FileText } from 'lucide-react';

function Header() {
  return (
    <header className="bg-white border-b border-[#E5E9E7] py-4 shadow-[0_2px_8px_rgba(22,160,133,0.08)]">
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-[#16A085] to-[#1ABC9C] rounded-xl flex items-center justify-center shadow-md">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#1A3A2B] tracking-tight">
              数豆科技AI简历筛选助手
            </h1>
            <p className="text-xs text-[#85929E]">Resume Screening Tool</p>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
