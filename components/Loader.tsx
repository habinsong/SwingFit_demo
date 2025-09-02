import React, { useState, useEffect } from 'react';
import { GolfIcon } from './icons/GolfIcon';

const loadingMessages = [
  "백스윙을 분석 중입니다...",
  "클럽 헤드 스피드를 계산 중입니다...",
  "공의 궤적을 추적 중입니다...",
  "임팩트 순간을 측정 중입니다...",
  "분석 결과를 종합 중입니다...",
];

const Loader: React.FC = () => {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prevIndex) => (prevIndex + 1) % loadingMessages.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center p-12 text-center">
      <GolfIcon className="w-16 h-16 text-emerald-400 animate-bounce" />
      <h2 className="text-2xl font-semibold mt-6 text-slate-300">스윙을 분석 중입니다...</h2>
      <p className="text-slate-400 mt-2 min-h-[2rem]">
        {loadingMessages[messageIndex]}
      </p>
    </div>
  );
};

export default Loader;