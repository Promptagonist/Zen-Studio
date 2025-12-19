import React, { useState, useEffect } from 'react';
import { AppState, ImageSize, MandalaImage, ColoringStyle } from './types';
import ApiKeyWall from './components/ApiKeyWall';
import ImageGenerator from './components/ImageGenerator';
import ChatWindow from './components/ChatWindow';
import { db } from './services/db';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    images: [],
    chatHistory: [],
    isGenerating: false,
    isChatting: false,
    hasApiKey: false,
  });

  // Check for API Key on mount
  useEffect(() => {
    const checkKey = async () => {
      // @ts-ignore
      const hasKey = await window.aistudio.hasSelectedApiKey();
      setState(prev => ({ ...prev, hasApiKey: hasKey }));
    };
    checkKey();
  }, []);

  // Load images from local database (IndexedDB) on mount
  useEffect(() => {
    const loadImages = async () => {
      const savedImages = await db.getAllImages();
      setState(prev => ({ ...prev, images: savedImages }));
    };
    loadImages();
  }, []);

  const handleGenerated = async (url: string, prompt: string, size: ImageSize, style: ColoringStyle) => {
    const newImage: MandalaImage = {
      id: Date.now().toString(),
      url,
      prompt,
      style,
      size,
      createdAt: Date.now(),
    };

    // Save to local database for persistence
    await db.saveImage(newImage);

    // Update state to show in UI
    setState(prev => ({
      ...prev,
      images: [newImage, ...prev.images],
    }));
  };

  const handleDelete = async (id: string) => {
    await db.deleteImage(id);
    setState(prev => ({
      ...prev,
      images: prev.images.filter(img => img.id !== id),
    }));
  };

  const downloadImage = (url: string, name: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `coloring-${name.substring(0, 10).replace(/\s/g, '-')}.png`;
    link.click();
  };

  if (!state.hasApiKey) {
    return <ApiKeyWall onKeySelected={() => setState(prev => ({ ...prev, hasApiKey: true }))} />;
  }

  return (
    <div className="min-h-screen pb-24">
      {/* Header */}
      <header className="pt-16 pb-12 px-6 text-center space-y-4">
        <div className="inline-block p-1 rounded-full bg-gradient-to-r from-amber-600 via-amber-400 to-amber-600 animate-pulse mb-4">
          <div className="w-24 h-24 rounded-full bg-[#1a1a2e] flex items-center justify-center">
            <svg className="w-14 h-14 text-amber-500" viewBox="0 0 100 100" fill="currentColor">
              <path d="M50 0C22.4 0 0 22.4 0 50s22.4 50 50 50 50-22.4 50-50S77.6 0 50 0zm0 90C27.9 90 10 72.1 10 50S27.9 10 50 10s40 17.9 40 40-17.9 40-40 40z"/>
              <circle cx="50" cy="50" r="15"/>
              <path d="M50 25c-13.8 0-25 11.2-25 25s11.2 25 25 25 25-11.2 25-25-11.2-25-25-25zm0 40c-8.3 0-15-6.7-15-15s6.7-15 15-15 15 6.7 15 15-6.7 15-15 15z"/>
            </svg>
          </div>
        </div>
        <h1 className="text-6xl md:text-8xl font-bold playfair bg-clip-text text-transparent bg-gradient-to-b from-white to-white/40 tracking-tight">
          Zen Studio
        </h1>
        <p className="text-amber-500/60 font-medium tracking-[0.3em] uppercase text-xs">
          Personalized Adult Coloring Experience
        </p>
      </header>

      <main className="max-w-6xl mx-auto px-6 space-y-20">
        <section>
          <ImageGenerator 
            onGenerated={handleGenerated} 
            onLoading={(loading) => setState(prev => ({ ...prev, isGenerating: loading }))} 
          />
        </section>

        <section className="space-y-12">
          <div className="flex items-center gap-6">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent to-white/10" />
            <h2 className="text-3xl font-semibold playfair text-white/90 italic">Your Gallery</h2>
            <div className="h-px flex-1 bg-gradient-to-l from-transparent to-white/10" />
          </div>

          {state.isGenerating && (
            <div className="flex flex-col items-center justify-center py-20 space-y-8 animate-in fade-in zoom-in duration-500">
              <div className="relative w-40 h-40">
                <div className="absolute inset-0 border-[6px] border-amber-500/10 rounded-full" />
                <div className="absolute inset-0 border-[6px] border-t-amber-500 rounded-full animate-spin" />
                <div className="absolute inset-4 border border-white/10 rounded-full animate-pulse flex items-center justify-center text-amber-500/40">
                  🎨
                </div>
              </div>
              <p className="text-amber-500/80 animate-pulse font-medium tracking-widest text-sm uppercase">Manifesting your masterpiece...</p>
            </div>
          )}

          {state.images.length === 0 && !state.isGenerating ? (
            <div className="text-center py-32 glass rounded-[3rem] border-dashed border-white/5">
              <p className="text-gray-600 italic">No art has been manifested yet. Begin your journey above.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {state.images.map((img) => (
                <div key={img.id} className="group relative glass rounded-[2.5rem] overflow-hidden border-white/5 hover:border-amber-500/20 transition-all duration-700 hover:shadow-[0_30px_60px_rgba(0,0,0,0.5)]">
                  <div className="aspect-square bg-white flex items-center justify-center relative overflow-hidden">
                    <img 
                      src={img.url} 
                      alt={img.prompt} 
                      className="w-full h-full object-contain p-4 mix-blend-multiply transition-transform duration-1000 group-hover:scale-110" 
                    />
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                       <button 
                         onClick={() => downloadImage(img.url, img.prompt)}
                         className="p-3 bg-white text-black rounded-full hover:bg-amber-400 transition-all transform hover:scale-110 active:scale-95 shadow-xl"
                         title="Download"
                        >
                         <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                       </button>
                       <button 
                         onClick={() => handleDelete(img.id)}
                         className="p-3 bg-red-500/80 text-white rounded-full hover:bg-red-600 transition-all transform hover:scale-110 active:scale-95 shadow-xl"
                         title="Delete from Gallery"
                        >
                         <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                       </button>
                    </div>
                  </div>
                  <div className="p-6 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="px-3 py-1 bg-amber-500/10 text-amber-500 rounded-full text-[10px] font-bold tracking-widest uppercase border border-amber-500/20">
                        {img.style}
                      </span>
                      <span className="text-[10px] text-gray-500 font-medium">Local Save</span>
                    </div>
                    <p className="text-sm text-gray-300 font-light line-clamp-2 leading-relaxed italic">"{img.prompt}"</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <ChatWindow />

      <footer className="mt-20 py-12 px-6 text-center border-t border-white/5 opacity-40 text-[10px] tracking-[0.2em] uppercase">
        <p>© {new Date().getFullYear()} Zen Studio AI • Assets stored locally in your browser</p>
      </footer>
    </div>
  );
};

export default App;