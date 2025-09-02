import React from 'react';
import type { SwingAnalysis } from '../types';

interface AnalysisDisplayProps {
  analysis: Partial<SwingAnalysis>;
  videoUrl: string;
  onReset: () => void;
  isLoading: boolean;
}

interface MetricCardProps {
    label: string;
    value: string | number | undefined;
    unit: string;
    icon: React.ReactNode;
}

const TOTAL_METRICS = 13;

const MetricCard: React.FC<MetricCardProps> = ({ label, value, unit, icon }) => {
    const displayValue = (value === undefined || value === null || value === '') ? '...' : value;

    return (
        <div className="bg-slate-800/70 p-4 rounded-lg flex items-center gap-4 ring-1 ring-white/10">
            <div className="bg-slate-700 p-3 rounded-full text-emerald-400">
                {icon}
            </div>
            <div>
                <p className="text-sm text-slate-400">{label}</p>
                <p className="text-2xl font-bold text-white">
                    {displayValue} <span className="text-lg font-normal text-slate-400">{unit}</span>
                </p>
            </div>
        </div>
    );
}

const InfoCard: React.FC<{label: string, value: string | undefined, icon?: React.ReactNode}> = ({label, value, icon}) => (
     <div className="bg-slate-800/70 p-4 rounded-lg flex items-center gap-4 ring-1 ring-white/10">
        {icon && <div className="bg-slate-700 p-3 rounded-full text-emerald-400">{icon}</div>}
        <div>
            <p className="text-sm text-slate-400">{label}</p>
            <p className="text-xl font-semibold text-white">{value ?? '...'}</p>
        </div>
    </div>
);

const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ analysis, videoUrl, onReset, isLoading }) => {
  const metricsReceived = Object.keys(analysis).length;
  const progress = TOTAL_METRICS > 0 ? Math.round((metricsReceived / TOTAL_METRICS) * 100) : 0;

  return (
    <div className="flex flex-col lg:flex-row gap-8 animate-fade-in w-full max-w-7xl mx-auto">
      <div className="lg:w-3/5">
        <h2 className="text-2xl font-bold mb-4 text-emerald-400">업로드된 스윙 영상</h2>
        <div className="w-full aspect-video rounded-lg bg-black overflow-hidden shadow-lg">
          <video
            key={videoUrl} // Add key to force re-render on new video
            src={videoUrl}
            controls
            autoPlay
            loop
            className="w-full h-full"
          />
        </div>
      </div>
      <div className="lg:w-2/5 flex flex-col">
        <h2 className="text-2xl font-bold mb-4 text-emerald-400">AI 분석 결과</h2>
        
        {isLoading && (
          <div className="mb-4">
              <div className="w-full bg-slate-700 rounded-full h-2">
                  <div 
                    className="bg-emerald-500 h-2 rounded-full" 
                    style={{ width: `${progress}%`, transition: 'width 0.3s ease-in-out' }}
                  ></div>
              </div>
              <p className="text-right text-xs text-slate-400 mt-1">{progress}% 완료</p>
          </div>
        )}

         <div className="bg-slate-800/70 p-4 rounded-lg mb-6 ring-1 ring-white/10 flex-grow">
          <h3 className="font-semibold text-lg mb-2 text-slate-300">AI 피드백</h3>
          <p className="text-slate-300 min-h-[4em]">{analysis.feedback ?? (isLoading ? 'AI가 스윙을 분석하고 있습니다...' : '피드백을 생성하지 못했습니다.')}</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 gap-4 mb-6">
            <MetricCard label="캐리" value={analysis.carryDistance} unit="m" icon={<DistanceIcon />} />
            <MetricCard label="총 비거리" value={analysis.totalDistance} unit="m" icon={<DistanceIcon />} />
            <MetricCard label="헤드 스피드" value={analysis.clubHeadSpeed} unit="m/s" icon={<WindIcon />} />
            <MetricCard label="볼 스피드" value={analysis.ballSpeed} unit="m/s" icon={<RocketIcon />} />
            <MetricCard label="스매시 팩터" value={analysis.smashFactor?.toFixed(2)} unit="" icon={<TargetIcon />} />
            <MetricCard label="발사각" value={analysis.launchAngle?.toFixed(1)} unit="°" icon={<LaunchAngleIcon />} />
            <MetricCard label="백스핀" value={analysis.backspin ? Math.round(analysis.backspin) : undefined} unit="rpm" icon={<BackspinIcon />} />
            <MetricCard label="최고 높이" value={analysis.apexHeight} unit="m" icon={<ApexHeightIcon />} />
            <InfoCard label="스윙 궤도" value={analysis.swingPath} icon={<PathIcon/>} />
            <InfoCard label="스윙 템포" value={analysis.swingTempo} icon={<SwingTempoIcon/>} />
        </div>
       
        <button
          onClick={onReset}
          disabled={isLoading}
          className="w-full bg-emerald-500 text-white font-semibold py-3 px-6 rounded-lg hover:bg-emerald-600 transition-colors duration-300 mt-auto disabled:bg-slate-600 disabled:cursor-not-allowed"
        >
          {isLoading ? '분석 중...' : '다른 스윙 분석하기'}
        </button>
      </div>
    </div>
  );
};


// Simple SVG Icons for Metric Cards
const WindIcon: React.FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>;
const RocketIcon: React.FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" /></svg>;
const TargetIcon: React.FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 21a9 9 0 100-18 9 9 0 000 18z" /></svg>;
const LaunchAngleIcon: React.FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 19L21 5M3 19H21" /><path d="M6 19a3 3 0 01-3-3" /></svg>;
const BackspinIcon: React.FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8l-4 4 4 4" /></svg>;
const ApexHeightIcon: React.FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14m-4-4l4 4 4-4M3 5h18" /></svg>;
const SwingTempoIcon: React.FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const DistanceIcon: React.FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9.172 9.172a4 4 0 015.656 0M4 4l16 16" /></svg>;
const PathIcon: React.FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6c0 5 6 12 16 12" /></svg>;

export default AnalysisDisplay;