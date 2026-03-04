'use client';

import { useConversation } from '@/hooks/useConversation';
import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/ui/card';

const TEST_OPTIONS = {
  userId: 'test-user',
  scenarioContext: 'You are at a coffee shop counter in London.',
  npcContext: 'You are a friendly barista named Sam. You take coffee orders and make small talk.',
  npcVoiceId: 'EXAVITQu4vr4xnSDxMaL',
  playerLevel: 'B1' as const,
  playerObjective: 'CONFIDENCE' as const,
};

function getStateLabel(state: string): string {
  switch (state) {
    case 'idle': return 'Ready';
    case 'recording': return 'Recording…';
    case 'transcribing': return 'Transcribing…';
    case 'thinking': return 'NPC thinking…';
    case 'synthesizing': return 'Generating voice…';
    case 'playing': return 'Playing…';
    case 'error': return 'Error';
    default: return state;
  }
}

export default function TestAudioPage() {
  const conversation = useConversation(TEST_OPTIONS);

  const isRecording = conversation.state === 'recording';
  const isBusy = conversation.state !== 'idle' && conversation.state !== 'error';
  const isError = conversation.state === 'error';

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-4">
        <div>
          <h1 className="text-lg font-semibold">Audio Tester</h1>
          <p className="text-sm text-muted-foreground">Hold the button to record your voice</p>
        </div>

        {/* State indicator */}
        <div className="flex items-center gap-2">
          <div
            className={cn(
              'h-2 w-2 rounded-full transition-colors',
              isError ? 'bg-destructive' : isBusy ? 'bg-primary animate-pulse' : 'bg-green-500'
            )}
          />
          <span className="text-sm text-muted-foreground">{getStateLabel(conversation.state)}</span>
        </div>

        {/* Hold-to-speak button */}
        <button
          onMouseDown={conversation.startSpeaking}
          onMouseUp={conversation.stopSpeaking}
          onTouchStart={conversation.startSpeaking}
          onTouchEnd={conversation.stopSpeaking}
          disabled={isBusy && !isRecording}
          className={cn(
            'w-full rounded-xl py-5 text-sm font-semibold transition-all select-none',
            isRecording
              ? 'bg-destructive text-white scale-[0.98]'
              : 'bg-primary text-primary-foreground hover:bg-primary/90',
            isBusy && !isRecording && 'opacity-40 cursor-not-allowed'
          )}
        >
          {isRecording ? 'Release to send' : 'Hold to speak'}
        </button>

        {/* Last exchange */}
        {conversation.lastExchange && (
          <Card>
            <CardContent className="pt-5 space-y-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-1">You said</p>
                <p className="text-sm">{conversation.lastExchange.playerText}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-1">NPC replied</p>
                <p className="text-sm text-primary">{conversation.lastExchange.npcReply}</p>
              </div>
              {conversation.lastExchange.corrections.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-2">Corrections</p>
                  <ul className="space-y-2">
                    {conversation.lastExchange.corrections.map((c, i) => (
                      <li key={i} className="text-xs">
                        <span className="text-destructive line-through">{c.original}</span>
                        {' → '}
                        <span className="text-green-400">{c.corrected}</span>
                        <p className="text-muted-foreground mt-0.5">{c.explanation}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {!conversation.lastExchange.understood && (
                <p className="text-xs text-muted-foreground">NPC didn&apos;t fully understand — try again</p>
              )}
            </CardContent>
          </Card>
        )}

        {/* Session history */}
        {conversation.sessionHistory.length > 0 && (
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-3">Session history</p>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {conversation.sessionHistory.map((msg, i) => (
                <div
                  key={i}
                  className={cn(
                    'text-sm px-3 py-2 rounded-lg border',
                    msg.role === 'player'
                      ? 'bg-secondary border-border text-foreground ml-8'
                      : 'bg-card border-border text-primary mr-8'
                  )}
                >
                  <span className="text-xs text-muted-foreground block mb-0.5">
                    {msg.role === 'player' ? 'You' : 'NPC'}
                  </span>
                  {msg.content}
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="text-xs text-muted-foreground/40">
          {conversation.state}
        </p>
      </div>
    </main>
  );
}
