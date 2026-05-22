import React, { useEffect, useRef } from 'react';
import { useHandTracking } from '@/hooks/useHandTracking';
import { useCameraStream } from '@/hooks/useCameraStream';
import { useDisneyMagic } from '@/hooks/useDisneyMagic';
import { MagicCanvas, MagicCanvasHandle } from './MagicCanvas';
import { MagicOverlay } from './MagicOverlay';

interface DisneyCameraProps {
  userName: string;
  drawColor: string;
}

export function DisneyCamera({ userName, drawColor }: DisneyCameraProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasHandleRef = useRef<MagicCanvasHandle>(null);
  const lastTimestampRef = useRef<number>(-1);

  const { isReady: isHandReady, detectFinger } = useHandTracking(videoRef);
  const { cameraActive, error } = useCameraStream(videoRef);
  const { updateMagic, clearMagic, showLogo } = useDisneyMagic();

  useEffect(() => {
    if (!cameraActive || !isHandReady || !videoRef.current || !canvasHandleRef.current) return;

    let animationFrameId: number;
    const video = videoRef.current;

    const renderLoop = () => {
      const nowInMs = performance.now();

      if (video.currentTime !== lastTimestampRef.current) {
        lastTimestampRef.current = video.currentTime;
        
        const fingerPos = detectFinger(nowInMs);
        const { bg, draw } = canvasHandleRef.current!.getCanvases();
        
        if (bg && draw) {
          const magicUpdate = updateMagic(fingerPos, nowInMs, bg.width, bg.height);
          if (magicUpdate) {
            canvasHandleRef.current!.drawFrame(
              video,
              magicUpdate.currentLen,
              magicUpdate.totalLen,
              magicUpdate.sparkles,
              magicUpdate.tipPos,
              drawColor
            );
          }
        }
      }

      animationFrameId = requestAnimationFrame(renderLoop);
    };

    renderLoop();
    return () => cancelAnimationFrame(animationFrameId);
  }, [cameraActive, isHandReady, detectFinger, updateMagic, drawColor]);

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-900 text-white">
        <div className="text-center max-w-md p-8 bg-slate-800 rounded-2xl">
          <p className="text-xl text-red-400 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="px-6 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-screen bg-slate-900 overflow-hidden">
      {/* Premium Floating Window Container */}
      <div className="absolute inset-4 md:inset-10 rounded-[2rem] md:rounded-[3rem] border-[10px] border-slate-900/40 bg-slate-900/10 backdrop-blur-sm overflow-hidden shadow-2xl">
        {/* Hidden source video */}
        <video
          ref={videoRef}
          className="absolute inset-0 w-full h-full object-cover opacity-0 pointer-events-none"
          playsInline
          muted
        />

        {/* Canvases and effects */}
        <MagicCanvas ref={canvasHandleRef} isHandReady={isHandReady} drawColor={drawColor} />
        
        {/* Magic Internal Shadow (Vignette) */}
        <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_150px_rgba(0,0,0,0.6)]" />
      </div>

      <MagicOverlay 
        isHandReady={isHandReady} 
        showLogo={showLogo} 
        onClear={clearMagic} 
      />
    </div>
  );
}
