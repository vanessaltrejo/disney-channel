import { useEffect, useState, useRef, useCallback } from 'react';
import { HandLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';

interface Point {
  x: number;
  y: number;
}

interface HandTrackingResult {
  indexFinger: Point | null;
  isReady: boolean;
}

export function useHandTracking(videoRef: React.RefObject<HTMLVideoElement | null>) {
  const [isReady, setIsReady] = useState(false);
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);
  
  // Initialize MediaPipe
  useEffect(() => {
    let isMounted = true;
    
    const initializeHandTracking = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
        );
        
        const landmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "/models/hand_landmarker.task",
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 1,
          minHandDetectionConfidence: 0.5,
          minHandPresenceConfidence: 0.5,
          minTrackingConfidence: 0.5
        });
        
        if (isMounted) {
          handLandmarkerRef.current = landmarker;
          setIsReady(true);
        }
      } catch (error) {
        console.error("Error initializing HandLandmarker:", error);
      }
    };

    initializeHandTracking();

    return () => {
      isMounted = false;
      if (handLandmarkerRef.current) {
        handLandmarkerRef.current.close();
      }
    };
  }, []);

  // Function to process a single frame and return the mapped coordinates
  const detectFinger = useCallback((timestamp: number): Point | null => {
    if (!handLandmarkerRef.current || !videoRef.current) return null;
    
    const video = videoRef.current;
    if (video.readyState < 2) return null;

    try {
      const results = handLandmarkerRef.current.detectForVideo(video, timestamp);
      
      if (results.landmarks && results.landmarks.length > 0) {
        const landmarks = results.landmarks[0];
        const indexTip = landmarks[8]; // Landmark 8 is the index finger tip

        // Coordinate Mapping
        // MediaPipe returns normalized coordinates (0 to 1) relative to the intrinsic video size.
        // If the video is rendered with object-cover and mirrored, we need to map to the element's actual display size.
        
        const videoWidth = video.videoWidth;
        const videoHeight = video.videoHeight;
        const elementWidth = video.offsetWidth;
        const elementHeight = video.offsetHeight;
        
        // Calculate the scale and offset based on object-cover
        const scaleX = elementWidth / videoWidth;
        const scaleY = elementHeight / videoHeight;
        const scale = Math.max(scaleX, scaleY); // object-cover uses max scale
        
        const displayedWidth = videoWidth * scale;
        const displayedHeight = videoHeight * scale;
        
        const offsetX = (elementWidth - displayedWidth) / 2;
        const offsetY = (elementHeight - displayedHeight) / 2;

        // Gesture Detection: Only draw if index finger is up and other fingers are down
        const isIndexUp = landmarks[8].y < landmarks[6].y;
        const isMiddleDown = landmarks[12].y > landmarks[10].y;
        const isRingDown = landmarks[16].y > landmarks[14].y;
        const isPinkyDown = landmarks[20].y > landmarks[18].y;

        if (!isIndexUp || !isMiddleDown || !isRingDown || !isPinkyDown) {
          return null;
        }

        // Apply mirroring: (1 - indexTip.x)
        const mappedX = offsetX + ((1 - indexTip.x) * displayedWidth);
        const mappedY = offsetY + (indexTip.y * displayedHeight);

        return { x: mappedX, y: mappedY };
      }
    } catch (e) {
      console.error("Error detecting hands:", e);
    }
    
    return null;
  }, [videoRef]);

  return { isReady, detectFinger };
}
