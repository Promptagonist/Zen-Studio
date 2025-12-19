
import React, { useState } from 'react';
import { ImageSize, ColoringStyle } from '../types';
import { generateArtwork } from '../services/gemini';

interface ImageGeneratorProps {
  onGenerated: (imageUrl: string, prompt: string, size: ImageSize, style: ColoringStyle) => void;
  onLoading: (isLoading: boolean) => void;
}

const ImageGenerator: React.FC<ImageGeneratorProps> = ({ onGenerated, onLoading }) => {
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState<ColoringStyle>(ColoringStyle.MANDALA);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    onLoading(true);
    setError(null);
    try {
      // Calling with flash-image logic
      const url = await generateArtwork(prompt, style);
      if (url) {
        onGenerated(url, prompt, ImageSize.SIZE_1K, style);
        setPrompt('');
      } else {
        setError("The artistic flow was interrupted. Please try again.");
      }
    } catch (err: any) {
      if (err.message?.includes('Requested entity was not found')) {
        // @ts-ignore
        window.aistudio.openSelectKey();
      }
      setError("Spirit failed to manifest. Please verify your API key selection.");
    } finally {
      onLoading(false);
    }
  };

  const styleConfigs = [
    { id: ColoringStyle.MANDALA, icon: '☸️' },
    { id: ColoringStyle.PSYCHEDELIC, icon: '🌀' },
    { id: ColoringStyle.MYTHICAL, icon: '🐉' },
    { id: ColoringStyle.NATURE, icon: '🌿' },
  ];

  return (
    <div className="w-full max-w-2xl mx-auto glass p-8 rounded-[2.5rem] border-white/10 shadow-2xl space-y-8">
      <div className="space-y-2">
        <h3 className="text-2xl font-semibold playfair text-amber-500">Manifest Art</h3>
        <p className="text-xs text-gray-400">Select a style and describe your vision. Powered by Gemini 2.5 Flash.</p>
      </div>

      <div className="flex overflow-x-auto pb-2 gap-3 no-scrollbar">
        {styleConfigs.map((config) => (
          <button
            key={config.id}
            onClick={() => setStyle(config.id)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full whitespace-nowrap transition-all border ${
              style === config.id
                ? 'bg-amber-600/30 border-amber-500/50 text-amber-300 shadow-[0_0_15px_rgba(212,175,55,0.2)]'
                : 'bg-white/5 border-white/5 text-gray-400 hover:bg-white/10'
            }`}
          >
            <span className="text-lg">{config.icon}</span>
            <span className="text-sm font-medium">{config.id}</span>
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="relative">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={`Describe your ${style.toLowerCase()}...`}
            className="w-full bg-white/5 border border-white/10 rounded-2xl p-5 min-h-[120px] text-lg focus:outline-none focus:border-amber-500/50 transition-all placeholder:text-gray-600 shadow-inner"
          />
        </div>

        <div className="flex justify-center">
          <button
            type="submit"
            className="w-full md:w-auto px-16 py-5 bg-gradient-to-br from-amber-600 to-amber-500 text-white font-bold rounded-2xl hover:shadow-[0_0_30px_rgba(212,175,55,0.4)] transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50"
          >
            Generate Coloring Page
          </button>
        </div>

        {error && (
          <p className="text-red-400 text-sm text-center animate-pulse">{error}</p>
        )}
      </form>
    </div>
  );
};

export default ImageGenerator;
