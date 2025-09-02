import React, { useState, useCallback } from 'react';
import { UploadIcon } from './icons/UploadIcon';

interface VideoUploaderProps {
  onUpload: (file: File) => void;
}

const VideoUploader: React.FC<VideoUploaderProps> = ({ onUpload }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragEnter = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      if (files[0].type.startsWith('video/')) {
        onUpload(files[0]);
      }
    }
  }, [onUpload]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      if (files[0].type.startsWith('video/')) {
        onUpload(files[0]);
      }
    }
  };

  const uploaderClasses = `flex flex-col items-center justify-center p-12 border-2 border-dashed rounded-lg transition-colors duration-300 ${isDragging ? 'border-emerald-400 bg-slate-700/50' : 'border-slate-600 hover:border-emerald-500'}`;

  return (
    <div
      className={uploaderClasses}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <UploadIcon className="w-16 h-16 text-slate-500 mb-4" />
      <p className="text-lg font-semibold text-slate-300">
        이곳에 스윙 동영상을 드래그 앤 드롭하세요
      </p>
      <p className="text-slate-500 mb-4">또는</p>
      <label
        htmlFor="video-upload"
        className="cursor-pointer bg-emerald-500 text-white font-semibold py-2 px-6 rounded-lg hover:bg-emerald-600 transition-colors duration-300"
      >
        파일 찾아보기
      </label>
      <input
        id="video-upload"
        type="file"
        accept="video/*"
        className="hidden"
        onChange={handleFileChange}
      />
       <p className="text-xs text-slate-600 mt-4">최대 파일 크기: 25MB</p>
    </div>
  );
};

export default VideoUploader;