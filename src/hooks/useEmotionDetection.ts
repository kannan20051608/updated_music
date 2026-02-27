import { useState, useEffect, useRef } from 'react';
import * as faceapi from '@vladmandic/face-api';
import { Emotion, EmotionDetectionResult } from '@/types/emotion';

export const useEmotionDetection = (videoRef: React.RefObject<HTMLVideoElement>) => {
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [emotion, setEmotion] = useState<EmotionDetectionResult | null>(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const detectionIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const loadModels = async () => {
      try {
        const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/';
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL)
        ]);
        setIsModelLoaded(true);
        console.log('Face detection models loaded successfully');
      } catch (error) {
        console.error('Error loading face detection models:', error);
      }
    };

    loadModels();
  }, []);

  const mapExpression = (expressions: faceapi.FaceExpressions): EmotionDetectionResult => {
    const expressionScores = {
      happy: expressions.happy,
      sad: expressions.sad,
      angry: expressions.angry,
      surprised: expressions.surprised,
      neutral: expressions.neutral
    };

    let maxEmotion: Emotion = 'neutral';
    let maxScore = 0;

    Object.entries(expressionScores).forEach(([emotion, score]) => {
      if (score > maxScore) {
        maxScore = score;
        maxEmotion = emotion as Emotion;
      }
    });

    return {
      emotion: maxEmotion,
      confidence: maxScore
    };
  };

  const startDetection = () => {
    if (!isModelLoaded || !videoRef.current) return;

    setIsDetecting(true);

    detectionIntervalRef.current = setInterval(async () => {
      if (!videoRef.current) return;

      try {
        const detections = await faceapi
          .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
          .withFaceExpressions();

        if (detections) {
          const emotionResult = mapExpression(detections.expressions);
          setEmotion(emotionResult);
        }
      } catch (error) {
        console.error('Error detecting emotion:', error);
      }
    }, 1000); // Detect every second
  };

  const stopDetection = () => {
    setIsDetecting(false);
    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current);
      detectionIntervalRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopDetection();
    };
  }, []);

  return {
    isModelLoaded,
    emotion,
    isDetecting,
    startDetection,
    stopDetection
  };
};
