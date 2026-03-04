'use client';

import { useEffect, useState, useRef } from 'react';
import { emitter } from '@/lib/emitter';
import type { Exchange } from '@/types';

interface DialogueBubbleProps {
  npcName: string;
  exchange: Exchange;
}

export function DialogueBubble({ npcName, exchange }: DialogueBubbleProps) {
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const indexRef = useRef(0);

  useEffect(() => {
    const fullText = exchange.npcReply;
    indexRef.current = 0;
    setDisplayedText('');
    setIsTyping(true);

    const interval = setInterval(() => {
      indexRef.current += 1;
      setDisplayedText(fullText.slice(0, indexRef.current));
      if (indexRef.current >= fullText.length) {
        clearInterval(interval);
        setIsTyping(false);
        emitter.emit('dialogue:complete');
      }
    }, 35);

    return () => clearInterval(interval);
  }, [exchange.npcReply]);

  return (
    <div className="absolute bottom-0 left-0 right-0 rounded-b-lg border-t border-border bg-card/95 backdrop-blur-sm p-4">
      <div className="mb-2 flex items-center gap-2">
        <div className="h-1.5 w-1.5 rounded-full bg-primary" />
        <span className="text-xs font-semibold text-primary uppercase tracking-wider">{npcName}</span>
        {isTyping && <span className="ml-auto text-xs text-muted-foreground animate-pulse">▌</span>}
      </div>
      <p className="text-sm text-foreground leading-relaxed min-h-[3rem]">
        {displayedText}
        {isTyping && <span className="animate-pulse text-muted-foreground">|</span>}
      </p>
      {!isTyping && exchange.corrections.length > 0 && (
        <div className="mt-3 border-t border-border pt-3 space-y-1">
          <p className="text-xs font-medium text-muted-foreground mb-1">Corrections</p>
          {exchange.corrections.map((c, i) => (
            <p key={i} className="text-xs">
              <span className="text-destructive line-through">{c.original}</span>
              {' → '}
              <span className="text-green-400">{c.corrected}</span>
            </p>
          ))}
        </div>
      )}
      {!isTyping && !exchange.understood && (
        <p className="mt-2 text-xs text-muted-foreground">Could you repeat that?</p>
      )}
    </div>
  );
}
