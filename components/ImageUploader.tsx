
import React, { useEffect } from 'react';
import type { SampleImage } from '../types';
import { UploadIcon } from './icons/UploadIcon';
import { TrashIcon } from './icons/TrashIcon';

interface ImageUploaderProps {
  images: SampleImage[];
  setImages: React.Dispatch<React.SetStateAction<SampleImage[]>>;
  selectedIndex: number | null;
  setSelectedIndex: React.Dispatch<React.SetStateAction<number | null>>;
  onDelete: (index: number) => void;
}

const fileToBase64 = (file: File): Promise<{ base64: string; mimeType: string }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        return reject('FileReader result is not a string');
      }
      const base64 = reader.result.split(',')[1];
      resolve({ base64, mimeType: file.type });
    };
    reader.onerror = (error) => reject(error);
  });
};

const ImageUploader: React.FC<ImageUploaderProps> = ({ images, setImages, selectedIndex, setSelectedIndex, onDelete }) => {

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const files = Array.from(event.target.files);
      const newImages: SampleImage[] = [];

      for (const file of files) {
        try {
          const { base64, mimeType } = await fileToBase64(file);
          newImages.push({
            file,
            base64,
            mimeType,
            previewUrl: URL.createObjectURL(file),
          });
        } catch (error) {
          console.error("Error converting file to base64:", error);
        }
      }
      setImages(prev => [...prev, ...newImages]);
      if (selectedIndex === null && newImages.length > 0) {
        setSelectedIndex(images.length); // Select the first of the newly added images
      }
    }
  };
  
  // Cleanup object URLs on component unmount
  useEffect(() => {
    return () => {
      images.forEach(image => URL.revokeObjectURL(image.previewUrl));
    };
  }, [images]);

  return (
    <div>
      <div className="flex items-center justify-center w-full">
        <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-48 border-2 border-gray-600 border-dashed rounded-lg cursor-pointer bg-gray-700 hover:bg-gray-600 transition-colors">
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            <UploadIcon />
            <p className="mb-2 text-sm text-gray-400"><span className="font-semibold">Click to upload</span> or drag and drop</p>
            <p className="text-xs text-gray-500">PNG, JPG, WEBP (MAX. 800x400px)</p>
          </div>
          <input id="dropzone-file" type="file" multiple accept="image/*" className="hidden" onChange={handleFileChange} />
        </label>
      </div>

      {images.length > 0 && (
        <div className="mt-4">
          <p className="text-sm text-gray-400 mb-2">Click an image to select it as the base model.</p>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
            {images.map((image, index) => (
              <div
                key={index}
                className={`group relative rounded-lg overflow-hidden cursor-pointer transition-all duration-200 ${
                  selectedIndex === index ? 'ring-4 ring-indigo-500 ring-offset-2 ring-offset-gray-800' : ''
                }`}
                onClick={() => setSelectedIndex(index)}
                aria-label={`Select sample image ${index + 1}`}
              >
                <img
                  src={image.previewUrl}
                  alt={`sample ${index + 1}`}
                  className="w-full h-24 object-cover"
                />
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all"></div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(index);
                  }}
                  className="absolute top-1 right-1 bg-black/50 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 hover:bg-red-500 transition-all duration-200"
                  aria-label={`Delete image ${index + 1}`}
                >
                  <TrashIcon />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageUploader;
