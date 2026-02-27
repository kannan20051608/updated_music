import { useState, useRef, useEffect } from 'react';
import { CameraView } from '@/components/CameraView';
import { LanguageSelector } from '@/components/LanguageSelector';
import { MusicPlayer } from '@/components/MusicPlayer';
import { Button } from '@/components/ui/button';
import { Music, ArrowRight } from 'lucide-react';
import { useEmotionDetection } from '@/hooks/useEmotionDetection';
import { Language, EmotionDetectionResult } from '@/types/emotion';
import { songs } from '@/data/songs';

type Step = 'camera' | 'language' | 'player';

const Index = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [currentStep, setCurrentStep] = useState<Step>('camera');
  const [selectedLanguage, setSelectedLanguage] = useState<Language | null>(null);
  const [detectedEmotion, setDetectedEmotion] = useState<EmotionDetectionResult | null>(null);
  const [isCameraOn, setIsCameraOn] = useState(false);
  
  const { emotion, isModelLoaded, startDetection, stopDetection, isDetecting } = useEmotionDetection(videoRef);

  useEffect(() => {
    if (emotion) {
      setDetectedEmotion(emotion);
    }
  }, [emotion]);

  useEffect(() => {
    // Auto-start detection when camera turns on and models are loaded
    if (isCameraOn && isModelLoaded && !isDetecting) {
      console.log('Auto-starting emotion detection...');
      startDetection();
    }
  }, [isCameraOn, isModelLoaded, isDetecting, startDetection]);

  const handleEmotionDetected = (emotion: EmotionDetectionResult) => {
    setDetectedEmotion(emotion);
  };

  const handlePlayMusic = () => {
    if (detectedEmotion) {
      setCurrentStep('language');
    }
  };

  const handleLanguageSelect = (language: Language) => {
    setSelectedLanguage(language);
  };

  const handleStartPlayer = () => {
    if (selectedLanguage && detectedEmotion) {
      setCurrentStep('player');
    }
  };

  const getFilteredPlaylist = () => {
    if (!detectedEmotion || !selectedLanguage) return [];
    return songs.filter(
      song => song.emotion === detectedEmotion.emotion && song.language === selectedLanguage
    );
  };

  const getBackgroundGradient = () => {
    if (!detectedEmotion) return '';
    const gradientMap: Record<string, string> = {
      happy: 'bg-gradient-to-br from-orange-500/20 to-yellow-500/20',
      sad: 'bg-gradient-to-br from-blue-500/20 to-purple-500/20',
      angry: 'bg-gradient-to-br from-red-500/20 to-orange-600/20',
      surprised: 'bg-gradient-to-br from-green-500/20 to-cyan-500/20',
      neutral: 'bg-gradient-to-br from-gray-500/20 to-slate-500/20'
    };
    return gradientMap[detectedEmotion.emotion] || '';
  };

  return (
    <div className={`min-h-screen transition-all duration-1000 ${getBackgroundGradient()}`}>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-3 mb-4">
            <Music className="w-12 h-12 text-primary" />
            <h1 className="text-5xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Emotion Music Player
            </h1>
          </div>
          <p className="text-muted-foreground text-lg">
            Let your emotions choose your music
          </p>
        </div>

        {/* Main Content */}
        <div className="space-y-8">
          {currentStep === 'camera' && (
            <div className="space-y-6">
              <CameraView
                onEmotionDetected={handleEmotionDetected}
                emotion={detectedEmotion}
                videoRef={videoRef}
                onCameraStatusChange={setIsCameraOn}
              />

              {!isModelLoaded && (
                <div className="text-center">
                  <div className="glass p-6 rounded-xl inline-block">
                    <p className="text-muted-foreground">Loading emotion detection models...</p>
                  </div>
                </div>
              )}

              {detectedEmotion && (
                <div className="text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <Button
                    onClick={handlePlayMusic}
                    size="lg"
                    className="gap-2 text-lg px-8 py-6"
                  >
                    <Music className="w-6 h-6" />
                    Play Music
                    <ArrowRight className="w-6 h-6" />
                  </Button>
                </div>
              )}
            </div>
          )}

          {currentStep === 'language' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <LanguageSelector
                selectedLanguage={selectedLanguage}
                onSelectLanguage={handleLanguageSelect}
              />

              {selectedLanguage && (
                <div className="text-center mt-8">
                  <Button
                    onClick={handleStartPlayer}
                    size="lg"
                    className="gap-2 text-lg px-8 py-6"
                  >
                    Start Playing
                    <ArrowRight className="w-6 h-6" />
                  </Button>
                </div>
              )}
            </div>
          )}

          {currentStep === 'player' && detectedEmotion && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <MusicPlayer
                playlist={getFilteredPlaylist()}
                currentEmotion={detectedEmotion.emotion}
              />

              <div className="text-center mt-8">
                <Button
                  onClick={() => {
                    setCurrentStep('camera');
                    setSelectedLanguage(null);
                    setDetectedEmotion(null);
                  }}
                  variant="outline"
                  size="lg"
                >
                  Detect New Emotion
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Index;
