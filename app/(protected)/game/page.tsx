'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { emitter } from '@/lib/emitter';
import { NPC_MAP } from '@/lib/scenarios';
import { useConversation } from '@/hooks/useConversation';
import { AudioButton } from '@/components/game/AudioButton';
import { DialogueBubble } from '@/components/game/DialogueBubble';
import type { GameEvents } from '@/types';

const GameCanvas = dynamic(
  () => import('@/components/game/GameCanvas').then((m) => m.GameCanvas),
  { ssr: false, loading: () => <div className="w-[640px] h-[480px] bg-secondary animate-pulse rounded-lg" /> }
);

export default function GamePage() {
  const [nearbyNpc, setNearbyNpc] = useState<GameEvents['npc:nearby'] | null>(null);

  const npcDef = nearbyNpc ? NPC_MAP[nearbyNpc.npcId] : null;

  const conversation = useConversation({
    userId: 'anonymous',
    scenarioContext: npcDef?.scenarioContext ?? 'A peaceful English village.',
    npcContext: npcDef
      ? `You are ${npcDef.name}, a ${npcDef.role}. ${npcDef.personality}`
      : 'You are a friendly local villager. Help the player practice English conversation.',
    npcVoiceId: npcDef?.voiceId ?? 'EXAVITQu4vr4xnSDxMaL',
    playerLevel: 'B1',
    playerObjective: 'CONFIDENCE',
  });

  useEffect(() => {
    function onNpcNearby(data: GameEvents['npc:nearby']) { setNearbyNpc(data); }
    function onNpcLeft() { setNearbyNpc(null); }
    emitter.on('npc:nearby', onNpcNearby);
    emitter.on('npc:left', onNpcLeft);
    return () => {
      emitter.off('npc:nearby', onNpcNearby);
      emitter.off('npc:left', onNpcLeft);
    };
  }, []);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4">
      <div className="relative" style={{ width: 640, maxWidth: '100%' }}>
        <GameCanvas />
        {conversation.lastExchange && nearbyNpc && (
          <DialogueBubble npcName={nearbyNpc.npcName} exchange={conversation.lastExchange} />
        )}
      </div>

      <div className="mt-5 flex flex-col items-center gap-3">
        {nearbyNpc ? (
          <div className="flex flex-col items-center gap-3">
            <div className="flex flex-col items-center gap-0.5">
              <p className="text-xs text-muted-foreground">
                Near <span className="text-primary font-medium">{nearbyNpc.npcName}</span>
              </p>
              {npcDef && (
                <p className="text-[10px] text-muted-foreground/60">{npcDef.role}</p>
              )}
            </div>
            <AudioButton
              conversationState={conversation.state}
              onStartSpeaking={conversation.startSpeaking}
              onStopSpeaking={conversation.stopSpeaking}
            />
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">Approach an NPC to start a conversation</p>
        )}
        <p className="text-xs text-muted-foreground/40">WASD or arrow keys to move</p>
      </div>
    </main>
  );
}
