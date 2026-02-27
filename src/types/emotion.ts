export type Emotion = 'happy' | 'sad' | 'angry' | 'surprised' | 'neutral';

export type Language = 'english' | 'tamil' | 'malayalam';

export interface Song {
  id: string;
  title: string;
  artist: string;
  emotion: Emotion;
  language: Language;
  url: string;
  duration: number;
}

export interface EmotionDetectionResult {
  emotion: Emotion;
  confidence: number;
}
