import React from 'react';

interface ApiKeyWallProps {
  onKeySelected: () => void;
}

const ApiKeyWall: React.FC<ApiKeyWallProps> = ({ onKeySelected }) => {
  const handleSelectKey = async () => {
    try {
      // @ts-ignore - window.aistudio is injected
      await window.aistudio.openSelectKey();
      onKeySelected();
    } catch (err) {
      console.error("Failed to open key selection", err);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md">
      <div className="max-w-md p-8 rounded-2xl glass border-white/20 text-center space-y-6 shadow-2xl">
        <div className="w-20 h-20 bg-amber-500/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-amber-500/30">
          <svg className="w-10 h-10 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
          </svg>
        </div>
        <h2 className="text-3xl font-bold playfair text-white">Welcome to Zen Studio</h2>
        <p className="text-gray-400 text-sm leading-relaxed">
          To manifest your coloring pages and consult with the Zen Guide, please select your Google Cloud API key. 
          By using your own key, you access the generative engine directly with zero liability for the application host.
        </p>
        <div className="space-y-3 pt-4">
          <button
            onClick={handleSelectKey}
            className="w-full py-4 px-6 bg-gradient-to-r from-amber-600 to-amber-400 text-white font-bold rounded-xl transition-all hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(212,175,55,0.4)]"
          >
            Select API Key
          </button>
          <a 
            href="https://ai.google.dev/gemini-api/docs/billing" 
            target="_blank" 
            rel="noopener noreferrer"
            className="block text-xs text-amber-500/80 hover:text-amber-400 transition-colors"
          >
            Learn about billing and project setup →
          </a>
        </div>
      </div>
    </div>
  );
};

export default ApiKeyWall;