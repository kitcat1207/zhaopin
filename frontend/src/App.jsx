import { useState, useEffect } from 'react';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import UploadZone from './components/UploadZone';
import ResumeTable from './components/ResumeTable';
import { api } from './api';

function App() {
  const [resumes, setResumes] = useState([]);
  const [stats, setStats] = useState({
    total_count: 0,
    excellent_count: 0,
    good_count: 0,
    average_count: 0,
    not_recommended_count: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [resumesData, statsData] = await Promise.all([
        api.getResumes(),
        api.getStats(),
      ]);
      setResumes(resumesData);
      setStats(statsData);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleUploadComplete = () => {
    fetchData();
  };

  const handleDelete = async (filename) => {
    if (!confirm('确定要删除这份简历吗？')) {
      return;
    }

    try {
      await api.deleteResume(filename);
      alert('删除成功');
      fetchData();
    } catch (error) {
      console.error('Failed to delete resume:', error);
      alert('删除失败');
    }
  };

  return (
    <div className="min-h-screen">
      <Header />

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* 页面标题 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#1A3A2B] tracking-tight mb-1">
            数豆科技AI简历筛选助手
          </h1>
          <p className="text-sm text-[#7A858C]">快速识别最适合的候选人</p>
        </div>

        {/* 统计卡片 */}
        <Dashboard stats={stats} loading={loading} />

        {/* 上传区域 */}
        <UploadZone onUploadComplete={handleUploadComplete} />

        {/* 简历列表 */}
        <ResumeTable
          resumes={resumes}
          loading={loading}
          onDelete={handleDelete}
        />
      </main>
    </div>
  );
}

export default App;
