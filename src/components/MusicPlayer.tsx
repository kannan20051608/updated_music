import { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Shuffle, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Card } from '@/components/ui/card';
import { Song } from '@/types/emotion';

interface MusicPlayerProps {
  playlist: Song[];
  currentEmotion: string;
}

export const MusicPlayer = ({ playlist, currentEmotion }: MusicPlayerProps) => {
  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(70);
  const [isShuffle, setIsShuffle] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentSong = playlist[currentSongIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume / 100;
    }
  }, [volume]);

  useEffect(() => {
    if (audioRef.current && currentSong) {
      audioRef.current.src = currentSong.url;
      if (isPlaying) {
        audioRef.current.play();
      }
    }
  }, [currentSongIndex, currentSong]);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const playNext = () => {
    if (isShuffle) {
      const randomIndex = Math.floor(Math.random() * playlist.length);
      setCurrentSongIndex(randomIndex);
    } else {
      setCurrentSongIndex((prev) => (prev + 1) % playlist.length);
    }
  };

  const playPrevious = () => {
    setCurrentSongIndex((prev) => (prev - 1 + playlist.length) % playlist.length);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
      setDuration(audioRef.current.duration);
    }
  };

  const handleSeek = (value: number[]) => {
    if (audioRef.current) {
      audioRef.current.currentTime = value[0];
      setCurrentTime(value[0]);
    }
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const getEmotionGradient = () => {
    const gradientMap: Record<string, string> = {
      happy: 'gradient-happy',
      sad: 'gradient-sad',
      angry: 'gradient-angry',
      surprised: 'gradient-surprised',
      neutral: 'gradient-neutral'
    };
    return gradientMap[currentEmotion] || 'gradient-neutral';
  };

  if (!currentSong) return null;

  return (
    <div className="w-full max-w-4xl mx-auto">
      <Card className={`glass-strong p-8 ${getEmotionGradient()}`}>
        <audio
          ref={audioRef}
          onTimeUpdate={handleTimeUpdate}
          onEnded={playNext}
          onLoadedMetadata={handleTimeUpdate}
        />

        {/* Song Info */}
        <div className="text-center mb-8 text-white">
          <div className="w-32 h-32 mx-auto mb-6 rounded-2xl bg-white/10 backdrop-blur-sm flex items-center justify-center">
            <div className="text-6xl">🎵</div>
          </div>
          <h3 className="text-3xl font-bold mb-2">{currentSong.title}</h3>
          <p className="text-lg opacity-90">{currentSong.artist}</p>
          <p className="text-sm opacity-75 mt-2 capitalize">
            {currentSong.emotion} • {currentSong.language}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <Slider
            value={[currentTime]}
            max={duration || 100}
            step={0.1}
            onValueChange={handleSeek}
            className="w-full"
          />
          <div className="flex justify-between text-sm text-white/70 mt-2">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-4 mb-6">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsShuffle(!isShuffle)}
            className={`text-white hover:bg-white/20 ${isShuffle ? 'bg-white/20' : ''}`}
          >
            <Shuffle className="w-5 h-5" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={playPrevious}
            className="text-white hover:bg-white/20"
          >
            <SkipBack className="w-6 h-6" />
          </Button>

          <Button
            size="icon"
            onClick={togglePlay}
            className="w-16 h-16 rounded-full bg-white text-primary hover:bg-white/90"
          >
            {isPlaying ? (
              <Pause className="w-8 h-8" />
            ) : (
              <Play className="w-8 h-8 ml-1" />
            )}
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={playNext}
            className="text-white hover:bg-white/20"
          >
            <SkipForward className="w-6 h-6" />
          </Button>

          <div className="flex items-center gap-2">
            <Volume2 className="w-5 h-5 text-white" />
            <Slider
              value={[volume]}
              max={100}
              step={1}
              onValueChange={(value) => setVolume(value[0])}
              className="w-24"
            />
          </div>
        </div>

        {/* Playlist */}
        <div className="max-h-48 overflow-y-auto space-y-2">
          <h4 className="text-white font-semibold mb-3">Playlist</h4>
          {playlist.map((song, index) => (
            <div
              key={song.id}
              onClick={() => setCurrentSongIndex(index)}
              className={`p-3 rounded-lg cursor-pointer transition-all ${
                index === currentSongIndex
                  ? 'bg-white/20'
                  : 'bg-white/5 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center justify-between text-white">
                <div className="flex items-center gap-3">
                  <span className="text-sm opacity-70">{index + 1}</span>
                  <div>
                    <p className="font-medium">{song.title}</p>
                    <p className="text-sm opacity-70">{song.artist}</p>
                  </div>
                </div>
                <span className="text-sm opacity-70">{formatTime(song.duration)}</span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
