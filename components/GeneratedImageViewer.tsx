import React from 'react';
import { DownloadIcon } from './icons/DownloadIcon';
import { RestartIcon } from './icons/RestartIcon';

interface GeneratedImageViewerProps {
  images: string[];
  isLoading: boolean;
  onReset: () => void;
}

const SkeletonLoader: React.FC = () => (
  <div className="animate-pulse bg-gray-700 rounded-lg aspect-square"></div>
);

const GeneratedImageViewer: React.FC<GeneratedImageViewerProps> = ({ images, isLoading, onReset }) => {
  const totalSlots = 6;
  
  const handleDownloadAll = () => {
    images.forEach((base64Image, index) => {
      const imageUrl = `data:image/jpeg;base64,${base64Image}`;
      const link = document.createElement('a');
      link.href = imageUrl;
      link.download = `generated-image-${index + 1}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    });
  };

  // Initial state before any generation has started
  if (!isLoading && images.length === 0) {
    return (
      <>
        <h2 className="text-2xl font-bold text-white mb-4">Generated Images</h2>
        <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center bg-gray-900/50 rounded-lg">
          <svg className="w-16 h-16 text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
          <h3 className="text-xl font-semibold text-gray-300">Your generated images will appear here</h3>
          <p className="text-gray-500 mt-1">Configure your settings and click "Generate".</p>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-white">Generated Images</h2>
        {!isLoading && images.length > 0 && (
          <div className="flex items-center gap-2">
            <button
              onClick={onReset}
              className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white font-semibold rounded-lg hover:bg-gray-700 transition-colors"
              aria-label="Start a new generation"
            >
              <RestartIcon />
              <span>Start New</span>
            </button>
            <button
              onClick={handleDownloadAll}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors"
              aria-label="Download all generated images"
            >
              <DownloadIcon />
              <span>Download All</span>
            </button>
          </div>
        )}
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {images.map((base64Image, index) => {
          const imageUrl = `data:image/jpeg;base64,${base64Image}`;
          return (
            <div key={index} className="group relative rounded-lg overflow-hidden shadow-lg">
              <img
                src={imageUrl}
                alt={`Generated image ${index + 1}`}
                className="w-full h-full object-cover aspect-square"
              />
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-300 flex items-center justify-center">
                <a
                  href={imageUrl}
                  download={`generated-image-${index + 1}.jpg`}
                  className="opacity-0 group-hover:opacity-100 transform group-hover:scale-100 scale-90 transition-all duration-300 bg-indigo-600 text-white p-3 rounded-full hover:bg-indigo-700 shadow-xl"
                  aria-label={`Download image ${index + 1}`}
                >
                  <DownloadIcon />
                </a>
              </div>
            </div>
          );
        })}
        {isLoading && Array.from({ length: Math.max(0, totalSlots - images.length) }).map((_, index) => (
          <SkeletonLoader key={`skeleton-${images.length + index}`} />
        ))}
      </div>
    </>
  );
};

export default GeneratedImageViewer;