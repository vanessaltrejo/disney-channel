import { useState, useRef, useEffect, useCallback } from 'react';
import { Point, Sparkle } from '@/types/magic';
import { DISNEY_PATH_STRING, ANIMATION_CONFIG } from '@/lib/constants';

export function useDisneyMagic() {
  const [isDrawComplete, setIsDrawComplete] = useState(false);
  const [showLogo, setShowLogo] = useState(false);
  
  const svgPathRef = useRef<SVGPathElement | null>(null);
  const totalLengthRef = useRef<number>(0);
  const targetDrawLengthRef = useRef<number>(0);
  const currentDrawLengthRef = useRef<number>(0);
  const sparklesRef = useRef<Sparkle[]>([]);

  useEffect(() => {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", DISNEY_PATH_STRING);
    svgPathRef.current = path;
    totalLengthRef.current = path.getTotalLength();
  }, []);

  const updateMagic = useCallback((fingerPos: Point | null, nowInMs: number, canvasWidth: number, canvasHeight: number) => {
    const totalLen = totalLengthRef.current;
    if (totalLen === 0 || !svgPathRef.current) return;

    // 1. Target Tracking
    if (fingerPos) {
      const targetLen = targetDrawLengthRef.current;
      if (targetLen < totalLen) {
        const logoWidth = canvasWidth * 0.6;
        const scale = logoWidth / 600;
        const offsetX = -60 * (logoWidth / 400);
        const offsetY = canvasHeight - (480 * scale) + 70;
        const cos = Math.cos(5 * Math.PI / 180);
        const sin = Math.sin(5 * Math.PI / 180);

        const maxStep = Math.min(totalLen * 0.2, totalLen - targetLen);
        let newTarget = targetLen;
        let minDistance = Infinity;

        for (let l = targetLen; l <= targetLen + maxStep; l += 5) {
          const pt = svgPathRef.current.getPointAtLength(l);
          const scaledX = pt.x * scale;
          const scaledY = pt.y * scale;
          const rotatedX = scaledX * cos - scaledY * sin;
          const rotatedY = scaledX * sin + scaledY * cos;
          const screenX = rotatedX + offsetX;
          const screenY = rotatedY + offsetY;
          
          const dist = Math.hypot(screenX - fingerPos.x, screenY - fingerPos.y);
          if (dist < ANIMATION_CONFIG.detectionRadius) {
            if (dist < minDistance) {
              minDistance = dist;
              newTarget = l;
            }
          }
        }
        
        if (newTarget > targetLen) {
          if (newTarget > totalLen * ANIMATION_CONFIG.autoCompleteThreshold) newTarget = totalLen;
          targetDrawLengthRef.current = newTarget;
        }
      }
    }

    // 2. Interpolation & Sparkle Generation
    const targetLen = targetDrawLengthRef.current;
    let currentLen = currentDrawLengthRef.current;

    if (currentLen < targetLen) {
      const diff = targetLen - currentLen;
      const step = Math.max(3, diff * 0.15);
      currentLen = Math.min(targetLen, currentLen + step);
      currentDrawLengthRef.current = currentLen;

      const tip = svgPathRef.current.getPointAtLength(currentLen);
      for (let i = 0; i < 4; i++) { // Reduced from 6 to 4 for performance
        sparklesRef.current.push({
          x: tip.x + (Math.random() - 0.5) * 50,
          y: tip.y + (Math.random() - 0.5) * 50,
          size: Math.random() * 10 + 2,
          alpha: 1,
          phase: Math.random() * Math.PI * 2,
          life: 1.2, // Reduced life slightly to clear memory faster
          type: 'tip'
        });
      }

      if (Math.random() > 0.6) { // Slightly less frequent path sparkles
        const p = svgPathRef.current.getPointAtLength(currentLen);
        sparklesRef.current.push({
          x: p.x,
          y: p.y,
          size: Math.random() * 5 + 1,
          alpha: 0.8,
          phase: Math.random() * Math.PI * 2,
          life: 2.0,
          type: 'path'
        });
      }

      if (currentLen >= totalLen && !isDrawComplete) {
        setIsDrawComplete(true);
        setTimeout(() => setShowLogo(true), 1000);
      }
    }

    // 3. Particle Cleanup
    sparklesRef.current = sparklesRef.current.filter(s => {
      s.life -= (s.type === 'tip' ? 0.05 : 0.02); // Faster decay
      s.phase += 0.2;
      return s.life > 0;
    });

    return {
      currentLen,
      totalLen,
      sparkles: sparklesRef.current,
      tipPos: svgPathRef.current.getPointAtLength(currentLen)
    };
  }, [isDrawComplete]);

  const clearMagic = useCallback(() => {
    targetDrawLengthRef.current = 0;
    currentDrawLengthRef.current = 0;
    sparklesRef.current = [];
    setIsDrawComplete(false);
    setShowLogo(false);
  }, []);

  return {
    updateMagic,
    clearMagic,
    isDrawComplete,
    showLogo,
    svgPathRef,
    totalLengthRef,
    currentDrawLengthRef
  };
}
