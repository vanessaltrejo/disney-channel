import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import { Sparkle, Point } from '@/types/magic';
import { DISNEY_PATH_STRING, MAGIC_COLORS } from '@/lib/constants';

interface MagicCanvasProps {
  isHandReady: boolean;
  drawColor: string;
}

export interface MagicCanvasHandle {
  getCanvases: () => { bg: HTMLCanvasElement | null; draw: HTMLCanvasElement | null };
  drawFrame: (
    video: HTMLVideoElement,
    currentLen: number,
    totalLen: number,
    sparkles: Sparkle[],
    tipPos: Point | null,
    drawColor: string
  ) => void;
}

const DISNEY_PATH_2D = typeof Path2D !== 'undefined' ? new Path2D(DISNEY_PATH_STRING) : null;

export const MagicCanvas = forwardRef<MagicCanvasHandle, MagicCanvasProps>(({ isHandReady, drawColor }, ref) => {
  const bgCanvasRef = useRef<HTMLCanvasElement>(null);
  const drawCanvasRef = useRef<HTMLCanvasElement>(null);

  useImperativeHandle(ref, () => ({
    getCanvases: () => ({
      bg: bgCanvasRef.current,
      draw: drawCanvasRef.current
    }),
    drawFrame: (video, currentLen, totalLen, sparkles, tipPos, drawColor) => {
      const bgCtx = bgCanvasRef.current?.getContext('2d', { willReadFrequently: true });
      const drawCtx = drawCanvasRef.current?.getContext('2d');
      if (!bgCtx || !drawCtx || !bgCanvasRef.current || !drawCanvasRef.current) return;

      const bgCanvas = bgCanvasRef.current;
      const drawCanvas = drawCanvasRef.current;

      // 1. Resize if needed
      if (video.videoWidth > 0 && video.videoHeight > 0) {
        if (bgCanvas.width !== video.offsetWidth || bgCanvas.height !== video.offsetHeight) {
          bgCanvas.width = video.offsetWidth;
          bgCanvas.height = video.offsetHeight;
          drawCanvas.width = video.offsetWidth;
          drawCanvas.height = video.offsetHeight;
        }
      }

      // 2. Draw Camera Feed
      const width = video.videoWidth;
      const height = video.videoHeight;
      if (width > 0 && height > 0) {
        bgCtx.save();
        bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
        
        // Mirror mapping
        bgCtx.translate(bgCanvas.width, 0);
        bgCtx.scale(-1, 1);

        const scaleX = bgCanvas.width / width;
        const scaleY = bgCanvas.height / height;
        const scale = Math.max(scaleX, scaleY);
        const displayedWidth = width * scale;
        const displayedHeight = height * scale;
        const offsetX = (bgCanvas.width - displayedWidth) / 2;
        const offsetY = (bgCanvas.height - displayedHeight) / 2;

        bgCtx.drawImage(video, offsetX, offsetY, displayedWidth, displayedHeight);
        bgCtx.restore();
      }

      // 3. Draw AR Effects
      drawCtx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
      if (!DISNEY_PATH_2D) return;

      const logoWidth = drawCanvas.width * 0.6;
      const arScale = logoWidth / 600;
      const arOffsetX = -60 * (logoWidth / 400);
      const arOffsetY = drawCanvas.height - (480 * arScale) + 70;

      drawCtx.save();
      drawCtx.translate(arOffsetX, arOffsetY);
      drawCtx.rotate(5 * Math.PI / 180);
      drawCtx.scale(arScale, arScale);

      if (totalLen > 0) {
        drawCtx.setLineDash([totalLen]);
        drawCtx.lineDashOffset = totalLen - currentLen;
      }

      // Glow Path
      drawCtx.shadowColor = drawColor;
      drawCtx.shadowBlur = 55;
      drawCtx.strokeStyle = drawColor;
      drawCtx.lineWidth = 38;
      drawCtx.lineCap = 'round';
      drawCtx.lineJoin = 'miter';
      drawCtx.miterLimit = 10;
      drawCtx.stroke(DISNEY_PATH_2D);

      // Core Path
      drawCtx.shadowColor = MAGIC_COLORS.glow;
      drawCtx.shadowBlur = 15;
      drawCtx.strokeStyle = MAGIC_COLORS.secondary;
      drawCtx.lineWidth = 12;
      drawCtx.stroke(DISNEY_PATH_2D);

      // Sparkles
      sparkles.forEach(s => {
        const opacity = s.life * (0.5 + Math.sin(s.phase) * 0.5);
        drawCtx.save();
        drawCtx.translate(s.x, s.y);
        drawCtx.beginPath();
        if (s.type === 'tip') {
          const r = s.size;
          drawCtx.moveTo(0, -r);
          drawCtx.lineTo(r * 0.2, -r * 0.2);
          drawCtx.lineTo(r, 0);
          drawCtx.lineTo(r * 0.2, r * 0.2);
          drawCtx.lineTo(0, r);
          drawCtx.lineTo(-r * 0.2, r * 0.2);
          drawCtx.lineTo(-r, 0);
          drawCtx.lineTo(-r * 0.2, -r * 0.2);
        } else {
          drawCtx.arc(0, 0, s.size, 0, Math.PI * 2);
        }
        drawCtx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
        drawCtx.shadowColor = 'white';
        drawCtx.shadowBlur = 10;
        drawCtx.fill();
        drawCtx.restore();
      });

      // Tip "Guide" Sparkle (THE BALL)
      if (totalLen > 0 && currentLen < totalLen && tipPos) {
        drawCtx.save();
        drawCtx.translate(tipPos.x, tipPos.y);
        drawCtx.beginPath();
        drawCtx.arc(0, 0, 16, 0, Math.PI * 2);
        drawCtx.fillStyle = 'white';
        drawCtx.shadowColor = 'white';
        drawCtx.shadowBlur = 30;
        drawCtx.fill();
        
        drawCtx.lineWidth = 2;
        drawCtx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
        drawCtx.beginPath();
        drawCtx.moveTo(-30, 0); drawCtx.lineTo(30, 0);
        drawCtx.moveTo(0, -30); drawCtx.lineTo(0, 30);
        drawCtx.stroke();
        drawCtx.restore();
      }

      // Final Point Glow
      if (currentLen >= totalLen && totalLen > 0) {
        drawCtx.beginPath();
        drawCtx.arc(510, 530, 24, 0, Math.PI * 2);
        drawCtx.fillStyle = 'white';
        drawCtx.shadowColor = drawColor;
        drawCtx.shadowBlur = 50;
        drawCtx.fill();
      }

      drawCtx.restore();
    }
  }));

  return (
    <>
      <canvas ref={bgCanvasRef} className="absolute inset-0 w-full h-full object-cover" />
      <canvas ref={drawCanvasRef} className="absolute inset-0 w-full h-full object-cover pointer-events-none" />
    </>
  );
});

MagicCanvas.displayName = 'MagicCanvas';
