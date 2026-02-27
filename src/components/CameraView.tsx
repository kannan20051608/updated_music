import { useEffect, useRef, useState, forwardRef } from 'react';
import { Camera, CameraOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { EmotionDetectionResult } from '@/types/emotion';

interface CameraViewProps {
  onEmotionDetected: (emotion: EmotionDetectionResult) => void;
  emotion: EmotionDetectionResult | null;
  videoRef: React.RefObject<HTMLVideoElement>;
  onCameraStatusChange?: (isOn: boolean) => void;
}

export const CameraView = ({ onEmotionDetected, emotion, videoRef, onCameraStatusChange }: CameraViewProps) => {
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [error, setError] = useState<string>('');

  const startCamera = async () => {
    try {
      console.log('Starting camera...');
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user'
        }
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        console.log('Camera stream set to video element');
        
        // Wait for video to be ready
        videoRef.current.onloadedmetadata = () => {
          console.log('Video metadata loaded, camera is ready');
          setIsCameraOn(true);
          onCameraStatusChange?.(true);
          setError('');
        };
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
      setError('Unable to access camera. Please check permissions.');
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setIsCameraOn(false);
      onCameraStatusChange?.(false);
    }
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const getEmotionColor = () => {
    if (!emotion) return '';
    const colorMap = {
      happy: 'gradient-happy',
      sad: 'gradient-sad',
      angry: 'gradient-angry',
      surprised: 'gradient-surprised',
      neutral: 'gradient-neutral'
    };
    return colorMap[emotion.emotion] || '';
  };

  const getEmotionEmoji = () => {
    if (!emotion) return '😐';
    const emojiMap = {
      happy: '😊',
      sad: '😢',
      angry: '😠',
      surprised: '😲',
      neutral: '😐'
    };
    return emojiMap[emotion.emotion] || '😐';
  };

  return (
    <div className="relative w-full max-w-2xl mx-auto">
      <div className={`relative rounded-2xl overflow-hidden glass-strong ${emotion ? 'ring-4 ring-offset-4 ring-offset-background' : ''}`}>
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full aspect-video object-cover bg-secondary"
        />
        
        {!isCameraOn && (
          <div className="absolute inset-0 flex items-center justify-center bg-secondary/90">
            <div className="text-center space-y-4">
              <CameraOff className="w-16 h-16 mx-auto text-muted-foreground" />
              <p className="text-muted-foreground">Camera is off</p>
            </div>
          </div>
        )}

        {emotion && isCameraOn && (
          <div className="absolute top-4 left-4 right-4">
            <div className={`glass-strong rounded-xl p-4 ${getEmotionColor()}`}>
              <div className="flex items-center justify-between text-white">
                <div className="flex items-center gap-3">
                  <span className="text-4xl">{getEmotionEmoji()}</span>
                  <div>
                    <p className="text-sm font-medium opacity-90">Detected Emotion</p>
                    <p className="text-2xl font-bold capitalize">{emotion.emotion}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm opacity-90">Confidence</p>
                  <p className="text-2xl font-bold">{(emotion.confidence * 100).toFixed(0)}%</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 flex justify-center gap-4">
        {!isCameraOn ? (
          <Button
            onClick={startCamera}
            size="lg"
            className="gap-2"
          >
            <Camera className="w-5 h-5" />
            Start Camera
          </Button>
        ) : (
          <Button
            onClick={stopCamera}
            size="lg"
            variant="destructive"
            className="gap-2"
          >
            <CameraOff className="w-5 h-5" />
            Stop Camera
          </Button>
        )}
      </div>

      {error && (
        <div className="mt-4 p-4 glass rounded-xl border border-destructive/50">
          <p className="text-destructive text-center">{error}</p>
        </div>
      )}
    </div>
  );
};
