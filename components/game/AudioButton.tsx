'use client';

import { Mic, MicOff } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AudioButtonProps {
  conversationState: string;
  onStartSpeaking: () => void;
  onStopSpeaking: () => void;
}

export function AudioButton({ conversationState, onStartSpeaking, onStopSpeaking }: AudioButtonProps) {
  const isRecording = conversationState === 'recording';
  const isBusy = conversationState !== 'idle' && conversationState !== 'error';

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        onMouseDown={onStartSpeaking}
        onMouseUp={onStopSpeaking}
        onTouchStart={onStartSpeaking}
        onTouchEnd={onStopSpeaking}
        disabled={isBusy && !isRecording}
        style={{ touchAction: 'none' }}
        className={cn(
          'flex h-14 w-14 items-center justify-center rounded-full transition-all select-none',
          isRecording
            ? 'bg-destructive text-white scale-110'
            : 'bg-primary text-primary-foreground hover:bg-primary/90 hover:scale-105',
          isBusy && !isRecording && 'opacity-40 cursor-not-allowed scale-100'
        )}
      >
        {isRecording ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
      </button>
      <span className="text-xs text-muted-foreground">
        {isRecording ? 'Release to send' : isBusy ? getStateLabel(conversationState) : 'Hold to speak'}
      </span>
    </div>
  );
}

function getStateLabel(state: string): string {
  switch (state) {
    case 'transcribing': return 'Transcribing…';
    case 'thinking': return 'Thinking…';
    case 'synthesizing': return 'Generating voice…';
    case 'playing': return 'Playing…';
    default: return state;
  }
}
