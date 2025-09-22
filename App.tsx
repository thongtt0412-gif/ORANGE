
import React, { useState, useCallback } from 'react';
import type { SampleImage, ResolutionOption, AspectRatioOption } from './types';
import { generateImageFromImage } from './services/geminiService';
import ImageUploader from './components/ImageUploader';
import GeneratedImageViewer from './components/GeneratedImageViewer';
import { SparklesIcon } from './components/icons/SparklesIcon';

const App: React.FC = () => {
  const [sampleImages, setSampleImages] = useState<SampleImage[]>([]);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [resolution, setResolution] = useState<ResolutionOption>('HD');
  const [aspectRatio, setAspectRatio] = useState<AspectRatioOption>('1:1');
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const resolutionOptions: ResolutionOption[] = ['HD', '2K', '4K', '8K'];
  const aspectRatioOptions: AspectRatioOption[] = ['9:16', '1:1', '16:9'];

  const handleDeleteImage = (indexToDelete: number) => {
    // Revoke the object URL to prevent memory leaks
    const imageToDelete = sampleImages[indexToDelete];
    if (imageToDelete) {
      URL.revokeObjectURL(imageToDelete.previewUrl);
    }

    setSampleImages(prev => prev.filter((_, index) => index !== indexToDelete));

    if (selectedImageIndex === indexToDelete) {
      setSelectedImageIndex(null);
    } else if (selectedImageIndex !== null && selectedImageIndex > indexToDelete) {
      setSelectedImageIndex(prev => (prev !== null ? prev - 1 : null));
    }
  };

  const handleGenerate = useCallback(async () => {
    if (selectedImageIndex === null || !prompt) {
      setError('Please select a sample image and provide a prompt.');
      return;
    }
    const selectedImage = sampleImages[selectedImageIndex];
    if (!selectedImage) {
      setError('Selected image is not valid. Please re-upload.');
      return;
    }

    setIsLoading(true);
    setGeneratedImages([]);
    setError(null);
    
    const fullPrompt = `Based on the provided image, create a new image with these requirements: "${prompt}". IMPORTANT: You MUST preserve the person's exact facial features, hair, body shape, and identity from the original photo. Only change the background, clothing, or setting as described. Generate the final image in ${resolution} quality with a ${aspectRatio} aspect ratio.`;

    const newImages: string[] = [];
    let successes = 0;
    let failures = 0;

    try {
      for (let i = 0; i < 6; i++) {
        try {
          const result = await generateImageFromImage(
            selectedImage.base64,
            selectedImage.mimeType,
            `${fullPrompt} (version ${i + 1})`
          );
          if (result) {
            newImages.push(result);
            setGeneratedImages([...newImages]); // Update state to show image immediately
            successes++;
          } else {
            failures++;
          }
        } catch (err) {
          console.error(`Error generating image ${i + 1}:`, err);
          failures++;
          // If one image fails, we continue to try the others
        }
      }

      if (successes === 0 && failures > 0) {
        throw new Error("Image generation failed for all attempts. The model might be experiencing issues or the request was rejected. Please check your prompt and try again later.");
      }

      if (failures > 0) {
        setError(`Successfully generated ${successes} images, but ${failures} failed.`);
      }

    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : 'An unknown error occurred during image generation.');
    } finally {
      setIsLoading(false);
    }
  }, [selectedImageIndex, sampleImages, prompt, resolution, aspectRatio]);
  
  const handleReset = () => {
    // The ImageUploader's useEffect will handle revoking object URLs
    setSampleImages([]);
    setSelectedImageIndex(null);
    setPrompt('');
    setResolution('HD');
    setAspectRatio('1:1');
    setGeneratedImages([]);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans">
      <div className="container mx-auto p-4 md:p-8">
        <header className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight">ORANGE</h1>
          <p className="text-lg text-gray-400 mt-2 max-w-2xl mx-auto">Your AI Image Generation Studio.</p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Controls Column */}
          <div className="bg-gray-800 rounded-2xl p-6 shadow-2xl flex flex-col gap-6 h-fit">
            <div>
              <label className="text-lg font-semibold text-white mb-3 block">1. Upload Sample Images</label>
              <ImageUploader
                images={sampleImages}
                setImages={setSampleImages}
                selectedIndex={selectedImageIndex}
                setSelectedIndex={setSelectedImageIndex}
                onDelete={handleDeleteImage}
              />
            </div>
            
            <div>
              <label htmlFor="prompt-input" className="text-lg font-semibold text-white mb-3 block">2. Describe Your Vision</label>
              <textarea
                id="prompt-input"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g., 'wearing a futuristic space suit on Mars', 'as a fantasy elf queen in an enchanted forest'..."
                className="w-full h-32 p-3 bg-gray-700 border-2 border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors placeholder-gray-500"
                aria-label="Vision description prompt"
              />
            </div>

            <div>
              <label className="text-lg font-semibold text-white mb-3 block">3. Select Output Quality</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3" role="group" aria-label="Output quality options">
                {resolutionOptions.map(option => (
                  <button
                    key={option}
                    onClick={() => setResolution(option)}
                    aria-pressed={resolution === option}
                    className={`p-3 rounded-lg text-center font-medium transition-all duration-200 ${
                      resolution === option 
                        ? 'bg-indigo-600 text-white shadow-lg scale-105' 
                        : 'bg-gray-700 hover:bg-gray-600'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-lg font-semibold text-white mb-3 block">4. Select Aspect Ratio</label>
              <div className="grid grid-cols-3 gap-3" role="group" aria-label="Aspect ratio options">
                {aspectRatioOptions.map(option => (
                  <button
                    key={option}
                    onClick={() => setAspectRatio(option)}
                    aria-pressed={aspectRatio === option}
                    className={`p-3 rounded-lg text-center font-medium transition-all duration-200 ${
                      aspectRatio === option 
                        ? 'bg-indigo-600 text-white shadow-lg scale-105' 
                        : 'bg-gray-700 hover:bg-gray-600'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={isLoading || selectedImageIndex === null || !prompt}
              className="w-full mt-4 p-4 bg-indigo-600 text-white font-bold text-lg rounded-lg hover:bg-indigo-700 disabled:bg-gray-500 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-3"
              aria-live="polite"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Generating...
                </>
              ) : (
                <>
                  <SparklesIcon />
                  Generate Images
                </>
              )}
            </button>
            {error && <p className="text-red-400 mt-4 text-center" role="alert">{error}</p>}
          </div>

          {/* Results Column */}
          <div className="bg-gray-800 rounded-2xl p-6 shadow-2xl">
            <GeneratedImageViewer images={generatedImages} isLoading={isLoading} onReset={handleReset} />
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
