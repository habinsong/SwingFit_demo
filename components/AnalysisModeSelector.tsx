import React from 'react';

interface AnalysisModeSelectorProps {
  selectedClub: string;
  setSelectedClub: (club: string) => void;
  disabled: boolean;
}

const clubTypes = [
  "드라이버",
  "3번 우드",
  "5번 우드",
  "3번 아이언",
  "4번 아이언",
  "5번 아이언",
  "6번 아이언",
  "7번 아이언",
  "8번 아이언",
  "9번 아이언",
  "피칭 웨지",
  "갭 웨지",
  "샌드 웨지",
  "로브 웨지",
];


const AnalysisModeSelector: React.FC<AnalysisModeSelectorProps> = ({ selectedClub, setSelectedClub, disabled }) => {

  const handleClubChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    if (!disabled) {
        setSelectedClub(event.target.value);
    }
  };
  
  return (
    <div className="w-full max-w-md mx-auto mb-6 p-4 bg-slate-800 rounded-lg ring-1 ring-white/10">
      <div>
        <label htmlFor="club-select" className="block text-lg font-semibold text-slate-200 mb-3 text-center">
          사용할 클럽을 선택하세요
        </label>
        <select
          id="club-select"
          value={selectedClub}
          onChange={handleClubChange}
          disabled={disabled}
          className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-3 text-base focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {clubTypes.map((club) => (
            <option key={club} value={club}>
              {club}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default AnalysisModeSelector;