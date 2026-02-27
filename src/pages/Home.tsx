import { useState, useRef, useEffect } from 'react';
import { CameraView } from '@/components/CameraView';
import { LanguageSelector } from '@/components/LanguageSelector';
import { MusicPlayer } from '@/components/MusicPlayer';
import { TopNav } from '@/components/TopNav';
import { BottomNav } from '@/components/BottomNav';
import { Button } from '@/components/ui/button';
import { Music, ArrowRight } from 'lucide-react';
import { useEmotionDetection } from '@/hooks/useEmotionDetection';
import { Language, EmotionDetectionResult } from '@/types/emotion';
import { songs } from '@/data/songs';
import { useNavigate } from 'react-router-dom';

type Step = 'camera' | 'language' | 'player';

const Home = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const navigate = useNavigate();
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
      // Save to history
      saveToHistory(detectedEmotion, selectedLanguage);
      setCurrentStep('player');
    }
  };

  const saveToHistory = (emotion: EmotionDetectionResult, language: Language) => {
    const history = JSON.parse(localStorage.getItem('facebeat_history') || '[]');
    const newEntry = {
      id: Date.now().toString(),
      emotion,
      language,
      timestamp: Date.now()
    };
    history.unshift(newEntry);
    // Keep only last 50 entries
    if (history.length > 50) {
      history.pop();
    }
    localStorage.setItem('facebeat_history', JSON.stringify(history));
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
    <div className={`min-h-screen flex flex-col transition-all duration-1000 ${getBackgroundGradient()}`}>
      <TopNav />
      
      <div className="container mx-auto px-4 py-8 flex-1 pb-24">
        {/* Main Content */}
        <div className="space-y-8">
          {currentStep === 'camera' && (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold mb-2">Let's detect your emotion</h2>
                <p className="text-muted-foreground">Allow camera access to get started</p>
              </div>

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
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold mb-2">Choose your language</h2>
                <p className="text-muted-foreground">Select the language for your music</p>
              </div>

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

      <BottomNav />
    </div>
  );
};

export default Home;
