import React, { useState, useRef, useEffect, useCallback } from 'react';
import VideoUploader from './VideoUploader';
import RoboflowConfig from './RoboflowConfig';
import { processVideoForYolo } from '../services/roboflowService';
import type { YoloAnalysisResults, FrameData, RoboflowConfig as RoboflowConfigType } from '../types';
import { GolfIcon } from './icons/GolfIcon';
import { WindIcon, RocketIcon, TargetIcon, ClockIcon } from './icons/YoloIcons';


interface YoloWorkflowProps {
  onReset: () => void;
}

const YoloWorkflow: React.FC<YoloWorkflowProps> = ({ onReset }) => {
  const [config, setConfig] = useState<RoboflowConfigType | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<YoloAnalysisResults | null>(null);
  const [frameData, setFrameData] = useState<FrameData[]>([]);
  const [error, setError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleConfigSubmit = (newConfig: RoboflowConfigType) => {
    setConfig(newConfig);
  };

  const handleUpload = (file: File) => {
    if (!config) return;

    setVideoFile(file);
    const url = URL.createObjectURL(file);
    setVideoUrl(url);
    setIsProcessing(true);
    setError(null);
    setResults(null);
    setFrameData([]);
    setProgress(0);

    processVideoForYolo(
      file,
      config,
      (p) => setProgress(p),
      (allFrameData) => setFrameData(allFrameData),
      (finalResults) => {
        setResults(finalResults);
        setIsProcessing(false);
      }
    ).catch(err => {
        console.error(err);
        const errorMessage = (err as Error).message.toLowerCase().includes('load')
          ? "모델을 불러오지 못했습니다. 모델 URL이 정확한지, 파일이 올바르게 호스팅되었는지 확인하세요."
          : "죄송합니다. 객체 탐지 분석 중 오류가 발생했습니다. 다른 동영상으로 다시 시도해 주세요.";
        setError(errorMessage);
        setIsProcessing(false);
    });
  };
  
  const drawDetections = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || frameData.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const rect = video.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;

    const currentTime = video.currentTime;
    const closestFrame = frameData.reduce((prev, curr) => 
        Math.abs(curr.timestamp - currentTime) < Math.abs(prev.timestamp - currentTime) ? curr : prev
    );

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (closestFrame && Math.abs(closestFrame.timestamp - currentTime) < 0.2) {
        closestFrame.predictions.forEach(p => {
            const displayX = (p.x / video.videoWidth) * canvas.width;
            const displayY = (p.y / video.videoHeight) * canvas.height;
            const displayWidth = (p.width / video.videoWidth) * canvas.width;
            const displayHeight = (p.height / video.videoHeight) * canvas.height;

            const boxX = displayX - displayWidth / 2;
            const boxY = displayY - displayHeight / 2;
            
            ctx.strokeStyle = 'rgba(22, 163, 74, 0.8)';
            ctx.lineWidth = 2;
            ctx.strokeRect(boxX, boxY, displayWidth, displayHeight);

            const label = `${p.class} (${(p.confidence * 100).toFixed(0)}%)`;
            ctx.fillStyle = 'rgba(22, 163, 74, 0.9)';
            const textMetrics = ctx.measureText(label);
            ctx.fillRect(boxX, boxY > 20 ? boxY - 20 : boxY, textMetrics.width + 8, 20);
            ctx.fillStyle = '#fff';
            ctx.font = '14px sans-serif';
            ctx.fillText(label, boxX + 4, boxY > 20 ? boxY - 5 : boxY + 15);
        });
    }

  }, [frameData]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => requestAnimationFrame(drawDetections);
    
    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('play', handleTimeUpdate);
    video.addEventListener('seeked', handleTimeUpdate);
    
    const resizeObserver = new ResizeObserver(() => {
        requestAnimationFrame(drawDetections);
    });
    resizeObserver.observe(video);

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('play', handleTimeUpdate);
      video.removeEventListener('seeked', handleTimeUpdate);
      resizeObserver.disconnect();
    };
  }, [drawDetections]);

  const handleLocalReset = () => {
    if (videoUrl) {
      URL.revokeObjectURL(videoUrl);
    }
    setVideoFile(null);
    setVideoUrl(null);
    setIsProcessing(false);
    setProgress(0);
    setResults(null);
    setFrameData([]);
    setError(null);
    setConfig(null);
    onReset();
  };

  const handleConfigReset = () => {
    setConfig(null);
    setError(null);
  };

  if (!config) {
    return <RoboflowConfig onConfigSubmit={handleConfigSubmit} onReset={onReset} />;
  }

  if (!videoFile) {
    return (
        <div className="w-full max-w-2xl mx-auto">
            {error && (
                <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg mb-6 text-center" role="alert">
                    <p>{error}</p>
                </div>
            )}
            <VideoUploader onUpload={handleUpload} />
            <div className="flex justify-center items-center gap-4 mt-4">
              <button onClick={onReset} className="text-slate-400 hover:text-emerald-400 transition-colors text-center">
                  &larr; 분석 모드 선택으로
              </button>
              <button onClick={handleConfigReset} className="text-slate-400 hover:text-emerald-400 transition-colors text-center">
                  &larr; 모델 설정 변경
              </button>
            </div>
        </div>
    );
  }

  if (isProcessing) {
    return (
        <div className="flex flex-col items-center justify-center p-12 text-center w-full max-w-2xl">
            <GolfIcon className="w-16 h-16 text-emerald-400 animate-bounce" />
            <h2 className="text-2xl font-semibold mt-6 text-slate-300">프레임을 분석 중입니다...</h2>
            <div className="w-full bg-slate-700 rounded-full h-2.5 mt-4">
                <div className="bg-emerald-500 h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
            </div>
            <p className="text-slate-400 mt-2">{progress}% 완료</p>
        </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row gap-8 animate-fade-in w-full max-w-7xl mx-auto">
        <div className="lg:w-3/5 relative">
            <h2 className="text-2xl font-bold mb-4 text-emerald-400">객체 탐지 영상</h2>
            <div className="w-full aspect-video rounded-lg bg-black overflow-hidden shadow-lg relative">
                <video ref={videoRef} src={videoUrl} controls autoPlay loop className="w-full h-full" onLoadedData={drawDetections} />
                <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full pointer-events-none" />
            </div>
        </div>
        <div className="lg:w-2/5 flex flex-col">
            <h2 className="text-2xl font-bold mb-4 text-emerald-400">YOLO 분석 결과</h2>
             {error && (
                <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg mb-6 text-center" role="alert">
                    <p>{error}</p>
                </div>
            )}
            <div className="bg-slate-800/70 p-4 rounded-lg mb-6 ring-1 ring-white/10 flex-grow">
              <h3 className="font-semibold text-lg mb-2 text-slate-300">분석 요약</h3>
              <p className="text-slate-300">
                  컴퓨터 비전 모델이 동영상에서 객체를 성공적으로 탐지했습니다. 아래 값들은 탐지된 객체의 픽셀 단위 움직임을 기반으로 한 추정치입니다.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4 mb-6">
                <MetricCard label="클럽 스피드 (추정)" value={results?.estimatedClubSpeed.toFixed(0)} unit="pixels/sec" icon={<WindIcon />} />
                <MetricCard label="볼 스피드 (추정)" value={results?.estimatedBallSpeed.toFixed(0)} unit="pixels/sec" icon={<RocketIcon />} />
                <MetricCard label="스매시 팩터 (추정)" value={results?.estimatedSmashFactor.toFixed(2)} unit="" icon={<TargetIcon />} />
                <MetricCard label="처리 시간" value={results?.processingTime.toFixed(1)} unit="sec" icon={<ClockIcon />} />
            </div>
            <button
              onClick={handleLocalReset}
              className="w-full bg-emerald-500 text-white font-semibold py-3 px-6 rounded-lg hover:bg-emerald-600 transition-colors duration-300 mt-auto"
            >
              다른 스윙 분석하기
            </button>
        </div>
    </div>
  );
};

const MetricCard: React.FC<{ label: string; value: string | number | undefined; unit: string; icon: React.ReactNode; }> = ({ label, value, unit, icon }) => (
    <div className="bg-slate-800/70 p-4 rounded-lg flex items-center gap-4 ring-1 ring-white/10">
        <div className="bg-slate-700 p-3 rounded-full text-emerald-400">
            {icon}
        </div>
        <div>
            <p className="text-sm text-slate-400">{label}</p>
            <p className="text-2xl font-bold text-white">
                {value ?? '...'} <span className="text-lg font-normal text-slate-400">{unit}</span>
            </p>
        </div>
    </div>
);

export default YoloWorkflow;