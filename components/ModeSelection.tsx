import React from 'react';

interface ModeSelectionProps {
  onSelect: (mode: 'gemini' | 'yolo') => void;
}

const ModeCard: React.FC<{
  title: string;
  description: string;
  onClick: () => void;
  icon: React.ReactNode;
}> = ({ title, description, onClick, icon }) => (
  <button
    onClick={onClick}
    className="bg-slate-800 p-8 rounded-lg ring-1 ring-white/10 hover:ring-emerald-400 transition-all duration-300 text-left w-full flex flex-col h-full"
  >
    <div className="flex items-center gap-4 mb-4">
      <div className="bg-slate-700 p-3 rounded-full text-emerald-400">{icon}</div>
      <h3 className="text-2xl font-bold text-slate-100">{title}</h3>
    </div>
    <p className="text-slate-400 flex-grow">{description}</p>
    <span className="text-emerald-400 font-semibold mt-6 self-start">
      이 모드 선택 &rarr;
    </span>
  </button>
);

const GeminiIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
        <path d="M14.5 3l-2.5 7.5l-7.5 2.5l7.5 2.5l2.5 7.5l2.5 -7.5l7.5 -2.5l-7.5 -2.5l-2.5 -7.5z" />
    </svg>
);

const YoloIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
        <path d="M4 8v-2a2 2 0 0 1 2 -2h2" />
        <path d="M4 16v2a2 2 0 0 0 2 2h2" />
        <path d="M16 4h2a2 2 0 0 1 2 2v2" />
        <path d="M16 20h2a2 2 0 0 0 2 -2v-2" />
        <path d="M12 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0" />
    </svg>
);


const ModeSelection: React.FC<ModeSelectionProps> = ({ onSelect }) => {
  return (
    <div className="w-full max-w-4xl mx-auto animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <ModeCard
          title="AI 스윙 분석 (Gemini)"
          description="동영상을 종합적으로 이해하여 비거리, 속도, 스윙 궤도 등 상세한 성능 지표와 개인화된 피드백을 제공합니다. 전체적인 스윙 품질을 평가하는 데 적합합니다."
          onClick={() => onSelect('gemini')}
          icon={<GeminiIcon />}
        />
        <ModeCard
          title="객체 탐지 분석 (로컬 YOLO)"
          description="브라우저에서 직접 YOLO 모델을 실행하여 골퍼, 클럽, 공의 움직임을 정밀하게 추적합니다. 이 모드를 사용하려면 호스팅된 모델 URL이 필요합니다."
          onClick={() => onSelect('yolo')}
          icon={<YoloIcon />}
        />
      </div>
    </div>
  );
};

export default ModeSelection;