import React from 'react';
import { Sparkles, RotateCcw } from 'lucide-react';

interface MagicOverlayProps {
  isHandReady: boolean;
  showLogo: boolean;
  onClear: () => void;
}

export const MagicOverlay: React.FC<MagicOverlayProps> = ({ isHandReady, showLogo, onClear }) => {
  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between overflow-hidden">
      {!isHandReady && (
        <div className="absolute inset-0 flex flex-col items-center justify-center z-50 bg-slate-900/80 backdrop-blur-sm">
          <Sparkles className="w-12 h-12 text-white animate-pulse mb-4" />
          <p className="text-white text-xl font-medium">Preparing the magic studio...</p>
        </div>
      )}

      <div className="flex justify-between items-start w-full p-8" />

      <div className="flex justify-between items-end w-full p-8">
        <div className="flex items-end gap-4 pointer-events-auto">
          <div className="relative w-[55vw] min-w-[300px] h-auto translate-x-[-20px] translate-y-[20px]">
            <div
              className="absolute bottom-[60px] left-[45px] w-[64%] drop-shadow-2xl transition-all duration-[2500ms] ease-out"
              style={{ clipPath: showLogo ? 'inset(0 0 0 0)' : 'inset(0 100% 0 0)' }}
            >
              <img
                src="/disneychannellogo.png"
                alt="Disney Channel Logo"
                className="w-full h-auto block"
              />
            </div>
          </div>
        </div>

        <div className="pointer-events-auto flex items-end">
          <button
            onClick={onClear}
            title="Clear Magic"
            className="p-2 text-black hover:scale-110 transition-transform bg-white/5 hover:bg-white/20 rounded-full"
          >
            <RotateCcw size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};
