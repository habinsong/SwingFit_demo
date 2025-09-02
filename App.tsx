import React, { useState, useCallback, useMemo } from 'react';
import { analyzeSwingFromVideoStream } from './services/geminiService';
import type { SwingAnalysis } from './types';
import VideoUploader from './components/VideoUploader';
import AnalysisDisplay from './components/AnalysisDisplay';
import { GolfIcon } from './components/icons/GolfIcon';
import AnalysisModeSelector from './components/AnalysisModeSelector';
import ModeSelection from './components/ModeSelection';
import YoloWorkflow from './components/YoloWorkflow';

const App: React.FC = () => {
  const [analysisMode, setAnalysisMode] = useState<'gemini' | 'yolo' | null>(null);
  
  // State for Gemini Workflow
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [analysis, setAnalysis] = useState<Partial<SwingAnalysis> | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedClub, setSelectedClub] = useState<string>('드라이버');


  const videoPreviewUrl = useMemo(() => {
    if (videoFile) {
      return URL.createObjectURL(videoFile);
    }
    return null;
  }, [videoFile]);

  const handleVideoUpload = useCallback(async (file: File) => {
    if (file.size > 25 * 1024 * 1024) { // 25MB limit for safety, Gemini might have its own limits
      setError("파일 크기가 너무 큽니다. 25MB 미만의 동영상을 업로드해주세요.");
      return;
    }

    setVideoFile(file);
    setIsLoading(true);
    setAnalysis({}); // Immediately switch to analysis view with placeholders
    setError(null);

    try {
      await analyzeSwingFromVideoStream(file, selectedClub, (update) => {
        setAnalysis(prev => ({ ...prev, ...update }));
      });
    } catch (err) {
      console.error(err);
      setError("스윙을 분석할 수 없습니다. 다른 동영상을 다시 시도해주세요.");
      setAnalysis(null); // Clear analysis on error
    } finally {
      setIsLoading(false);
    }
  }, [selectedClub]);

  const handleGeminiReset = useCallback(() => {
    setVideoFile(null);
    setAnalysis(null);
    setError(null);
    if (videoPreviewUrl) {
      URL.revokeObjectURL(videoPreviewUrl);
    }
    setAnalysisMode(null); // Go back to mode selection
  }, [videoPreviewUrl]);

  const renderGeminiWorkflow = () => {
    if (videoFile && videoPreviewUrl) {
      return (
        <AnalysisDisplay 
          analysis={analysis || {}} 
          videoUrl={videoPreviewUrl} 
          onReset={handleGeminiReset} 
          isLoading={isLoading}
        />
      );
    }
    
    return (
      <div className="w-full max-w-2xl mx-auto">
        {error && (
            <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg mb-6 text-center" role="alert">
                <p>{error}</p>
            </div>
        )}
        <AnalysisModeSelector
          selectedClub={selectedClub}
          setSelectedClub={setSelectedClub}
          disabled={isLoading}
        />
        <VideoUploader onUpload={handleVideoUpload} />
         <button onClick={() => setAnalysisMode(null)} className="mt-4 text-slate-400 hover:text-emerald-400 transition-colors w-full text-center">
            &larr; 분석 모드 선택으로 돌아가기
        </button>
      </div>
    );
  };

  const renderContent = () => {
    switch (analysisMode) {
      case 'gemini':
        return renderGeminiWorkflow();
      case 'yolo':
        return <YoloWorkflow onReset={() => setAnalysisMode(null)} />;
      default:
        return <ModeSelection onSelect={setAnalysisMode} />;
    }
  };

  return (
    <main className="min-h-screen text-white p-4 sm:p-8 flex flex-col items-center">
      <div className="text-center mb-10">
        <div className="flex justify-center items-center gap-4">
          <GolfIcon className="w-12 h-12 text-emerald-400" />
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-100">
            AI 골프 스윙 분석기
          </h1>
        </div>
        <p className="mt-4 text-lg text-slate-400 max-w-2xl mx-auto">
          {analysisMode === null 
            ? "사용할 분석 모드를 선택하세요." 
            : "스윙 동영상을 업로드하고 AI 기반의 즉각적인 기술 및 퍼포먼스 피드백을 받아보세요."
          }
        </p>
      </div>

      <div className="w-full flex-grow flex items-center justify-center">
        {renderContent()}
      </div>
    </main>
  );
};

export default App;
