import { useState, useEffect } from 'react';
import { TopNav } from '@/components/TopNav';
import { BottomNav } from '@/components/BottomNav';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trash2, Music } from 'lucide-react';
import { EmotionDetectionResult } from '@/types/emotion';
import { format } from 'date-fns';

interface HistoryEntry {
  id: string;
  emotion: EmotionDetectionResult;
  timestamp: number;
  language?: string;
}

const History = () => {
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = () => {
    const stored = localStorage.getItem('facebeat_history');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setHistory(parsed.sort((a: HistoryEntry, b: HistoryEntry) => b.timestamp - a.timestamp));
      } catch (e) {
        console.error('Error loading history:', e);
      }
    }
  };

  const clearHistory = () => {
    if (confirm('Are you sure you want to clear all history?')) {
      localStorage.removeItem('facebeat_history');
      setHistory([]);
    }
  };

  const getEmotionColor = (emotion: string) => {
    const colors: Record<string, string> = {
      happy: 'text-[hsl(var(--emotion-happy))]',
      sad: 'text-[hsl(var(--emotion-sad))]',
      angry: 'text-[hsl(var(--emotion-angry))]',
      surprised: 'text-[hsl(var(--emotion-surprised))]',
      neutral: 'text-[hsl(var(--emotion-neutral))]'
    };
    return colors[emotion] || 'text-foreground';
  };

  const getEmotionEmoji = (emotion: string) => {
    const emojis: Record<string, string> = {
      happy: '😊',
      sad: '😢',
      angry: '😠',
      surprised: '😲',
      neutral: '😐'
    };
    return emojis[emotion] || '🎵';
  };

  return (
    <div className="min-h-screen flex flex-col pb-20">
      <TopNav />
      
      <div className="container mx-auto px-4 py-8 flex-1">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent mb-2">
              History
            </h1>
            <p className="text-muted-foreground">
              Your emotion detection history
            </p>
          </div>
          
          {history.length > 0 && (
            <Button
              onClick={clearHistory}
              variant="destructive"
              size="sm"
              className="gap-2"
            >
              <Trash2 className="w-4 h-4" />
              Clear All
            </Button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="text-center py-16">
            <div className="glass p-12 rounded-xl inline-block">
              <Music className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground text-lg">No history yet</p>
              <p className="text-sm text-muted-foreground mt-2">
                Start detecting emotions to see your history
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {history.map((entry) => (
              <Card key={entry.id} className="glass p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="text-4xl">
                      {getEmotionEmoji(entry.emotion.emotion)}
                    </div>
                    <div>
                      <h3 className={`text-lg font-semibold capitalize ${getEmotionColor(entry.emotion.emotion)}`}>
                        {entry.emotion.emotion}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Confidence: {(entry.emotion.confidence * 100).toFixed(1)}%
                      </p>
                      {entry.language && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Language: {entry.language}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="text-right text-sm text-muted-foreground">
                    <p>{format(entry.timestamp, 'MMM dd, yyyy')}</p>
                    <p>{format(entry.timestamp, 'hh:mm a')}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
};

export default History;
