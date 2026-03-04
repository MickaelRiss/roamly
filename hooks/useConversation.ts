'use client';

import { useState, useCallback, useRef } from 'react';
import { useAudioRecorder } from './useAudioRecorder';
import type {
  ConversationState,
  Exchange,
  SessionMessage,
  LanguageLevel,
  LearningObjective,
} from '@/types';

interface UseConversationOptions {
  userId: string;
  scenarioContext: string;
  npcContext: string;
  npcVoiceId: string;
  playerLevel: LanguageLevel;
  playerObjective: LearningObjective;
}

export function useConversation(options: UseConversationOptions) {
  const { userId, scenarioContext, npcContext, npcVoiceId, playerLevel, playerObjective } = options;

  const [state, setState] = useState<ConversationState>('idle');
  const [lastExchange, setLastExchange] = useState<Exchange | null>(null);
  const [sessionHistory, setSessionHistory] = useState<SessionMessage[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const recorder = useAudioRecorder();

  const startSpeaking = useCallback(async () => {
    if (state !== 'idle') return;
    await recorder.startRecording();
    setState('recording');
  }, [state, recorder]);

  const stopSpeaking = useCallback(async () => {
    if (state !== 'recording') return;

    setState('transcribing');
    const audioBlob = await recorder.stopRecording();

    if (!audioBlob) {
      setState('idle');
      return;
    }

    try {
      // 1. Transcribe
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.webm');
      formData.append('userId', userId);

      const transcribeRes = await fetch('/api/transcribe', {
        method: 'POST',
        body: formData,
      });
      if (!transcribeRes.ok) throw new Error('Transcription failed');
      const { transcription } = await transcribeRes.json();

      // 2. NPC response
      setState('thinking');
      const pnjRes = await fetch('/api/pnj-response', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcription,
          scenarioContext,
          npcContext,
          playerLevel,
          playerObjective,
          sessionHistory,
        }),
      });
      if (!pnjRes.ok) throw new Error('NPC response failed');
      const { pnjReply, understood, corrections } = await pnjRes.json();

      // 3. Synthesize
      setState('synthesizing');
      const synthRes = await fetch('/api/synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: pnjReply, voiceId: npcVoiceId }),
      });
      if (!synthRes.ok) throw new Error('Synthesis failed');

      // 4. Play audio
      setState('playing');
      const audioArrayBuffer = await synthRes.arrayBuffer();
      const audioBlob2 = new Blob([audioArrayBuffer], { type: 'audio/mpeg' });
      const audioUrl = URL.createObjectURL(audioBlob2);

      const audio = new Audio(audioUrl);
      audioRef.current = audio;

      await new Promise<void>((resolve, reject) => {
        audio.onended = () => {
          URL.revokeObjectURL(audioUrl);
          resolve();
        };
        audio.onerror = () => {
          URL.revokeObjectURL(audioUrl);
          reject(new Error('Audio playback failed'));
        };
        audio.play().catch(reject);
      });

      // Update state
      const exchange: Exchange = {
        playerText: transcription,
        npcReply: pnjReply,
        corrections,
        understood,
      };
      setLastExchange(exchange);
      setSessionHistory((prev) => [
        ...prev,
        { role: 'player', content: transcription },
        { role: 'npc', content: pnjReply },
      ]);

      setState('idle');
    } catch (err) {
      console.error('[useConversation]', err);
      setState('error');
      setTimeout(() => setState('idle'), 3000);
    }
  }, [state, recorder, userId, scenarioContext, npcContext, npcVoiceId, playerLevel, playerObjective, sessionHistory]);

  return { state, startSpeaking, stopSpeaking, lastExchange, sessionHistory };
}
