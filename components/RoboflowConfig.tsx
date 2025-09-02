import React, { useState } from 'react';
import type { RoboflowConfig as RoboflowConfigType } from '../types';

interface RoboflowConfigProps {
  onConfigSubmit: (config: RoboflowConfigType) => void;
  onReset: () => void;
}

const RoboflowConfig: React.FC<RoboflowConfigProps> = ({ onConfigSubmit, onReset }) => {
  const [modelUrl, setModelUrl] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      new URL(modelUrl); // Basic URL validation
      if (!modelUrl.endsWith('model.json')) {
        throw new Error("URL must end with 'model.json'");
      }
    } catch (err) {
      setError('유효한 model.json URL을 입력해야 합니다.');
      return;
    }
    setError('');
    onConfigSubmit({ modelUrl });
  };

  return (
    <div className="w-full max-w-md mx-auto bg-slate-800 p-8 rounded-lg ring-1 ring-white/10 animate-fade-in">
      <h2 className="text-2xl font-bold text-center text-slate-100 mb-2">YOLO 모델 설정</h2>
      <p className="text-center text-slate-400 mb-6">
        브라우저에서 직접 실행할 YOLO 모델의 URL을 입력하세요.
      </p>
      
       <div className="text-sm bg-slate-900/50 p-3 rounded-md mb-6 text-slate-300 ring-1 ring-white/10 space-y-2">
        <p className="font-semibold">설정 방법:</p>
        <ol className="list-decimal list-inside text-xs space-y-1">
            <li>Roboflow에서 모델을 <strong className="text-emerald-400">TensorFlow.js</strong> 형식으로 내보내기합니다.</li>
            <li>다운로드된 모든 파일(`model.json`, `*.bin`)을 웹에 호스팅합니다.</li>
            <li>호스팅된 `model.json` 파일의 전체 URL을 아래에 붙여넣습니다.</li>
        </ol>
      </div>


      {error && (
        <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg mb-4 text-center" role="alert">
          <p>{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="modelUrl" className="block text-sm font-medium text-slate-300 mb-1">
            모델 URL (model.json)
          </label>
          <input
            type="text"
            id="modelUrl"
            value={modelUrl}
            onChange={(e) => setModelUrl(e.target.value)}
            placeholder="https://.../model.json"
            className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-2 text-base focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
          />
        </div>
        <button
          type="submit"
          className="w-full bg-emerald-500 text-white font-semibold py-3 rounded-lg hover:bg-emerald-600 transition-colors duration-300"
        >
          모델 불러오기 및 계속하기
        </button>
      </form>
      <button onClick={onReset} className="mt-4 text-slate-400 hover:text-emerald-400 transition-colors w-full text-center">
        &larr; 분석 모드 선택으로 돌아가기
      </button>
    </div>
  );
};

export default RoboflowConfig;
