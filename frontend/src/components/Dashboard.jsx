import { useState } from 'react';
import { FileText, Star, Check, Minus, X } from 'lucide-react';

function Dashboard({ stats, loading }) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="card p-5 animate-pulse">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gray-200 rounded-xl"></div>
              <div className="flex-1">
                <div className="h-7 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-16"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  const cards = [
    {
      icon: FileText,
      label: '总简历数',
      value: stats.total_count,
      gradient: 'from-[#16A085] to-[#1ABC9C]',
    },
    {
      icon: Star,
      label: '强烈推荐',
      value: stats.excellent_count,
      gradient: 'from-[#E67E22] to-[#F39C12]',
    },
    {
      icon: Check,
      label: '推荐',
      value: stats.good_count,
      gradient: 'from-[#3498DB] to-[#5DADE2]',
    },
    {
      icon: Minus,
      label: '一般',
      value: stats.average_count,
      gradient: 'from-[#9B59B6] to-[#AF7AC5]',
    },
    {
      icon: X,
      label: '不推荐',
      value: stats.not_recommended_count,
      gradient: 'from-[#E74C3C] to-[#EC7063]',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <div key={index} className="card p-5 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.gradient} flex items-center justify-center shadow-md flex-shrink-0`}>
              <Icon className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold text-[#1A3A2B]">{card.value}</p>
              <p className="text-sm text-[#85929E]">{card.label}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default Dashboard;
