'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/ui/card';

type Gender = 'MALE' | 'FEMALE' | 'NEUTRAL';
type Level = 'A2' | 'B1' | 'B2' | 'C1';
type Objective = 'CONFIDENCE' | 'GRAMMAR' | 'COMPREHENSION';

const LEVEL_DESCRIPTIONS: Record<Level, string> = {
  A2: 'Elementary — simple everyday phrases',
  B1: 'Intermediate — familiar topics & travel',
  B2: 'Upper-intermediate — clear complex text',
  C1: 'Advanced — fluent & spontaneous',
};

const OBJECTIVE_DESCRIPTIONS: Record<Objective, string> = {
  CONFIDENCE: 'Build fluency through practice',
  GRAMMAR: 'Improve accuracy & structure',
  COMPREHENSION: 'Sharpen listening skills',
};

export function OnboardingFlow() {
  const [step, setStep] = useState(1);
  const [gender, setGender] = useState<Gender | null>(null);
  const [level, setLevel] = useState<Level | null>(null);
  const [objective, setObjective] = useState<Objective | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    if (!gender || !level || !objective) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gender, level, objective }),
      });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        setError(json.error ?? 'Something went wrong');
        return;
      }
      window.location.href = '/dashboard';
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-sm space-y-6">
      {/* Step indicator */}
      <div className="flex justify-center gap-2">
        {[1, 2, 3].map((s) => (
          <div
            key={s}
            className={cn(
              'h-1 w-10 rounded-full transition-colors duration-300',
              s <= step ? 'bg-primary' : 'bg-border'
            )}
          />
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {step === 1 && 'How should NPCs address you?'}
            {step === 2 && "What's your English level?"}
            {step === 3 && "What's your main goal?"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {step === 1 && (
            <div className="space-y-2">
              {(['MALE', 'FEMALE', 'NEUTRAL'] as Gender[]).map((g) => (
                <button
                  key={g}
                  onClick={() => setGender(g)}
                  className={cn(
                    'w-full rounded-lg border px-4 py-3 text-left text-sm transition-colors',
                    gender === g
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border text-foreground hover:border-muted-foreground'
                  )}
                >
                  {g === 'MALE' ? 'Male' : g === 'FEMALE' ? 'Female' : 'Neutral'}
                </button>
              ))}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-2">
              {(['A2', 'B1', 'B2', 'C1'] as Level[]).map((l) => (
                <button
                  key={l}
                  onClick={() => setLevel(l)}
                  className={cn(
                    'w-full rounded-lg border px-4 py-3 text-left transition-colors',
                    level === l
                      ? 'border-primary bg-primary/10'
                      : 'border-border hover:border-muted-foreground'
                  )}
                >
                  <span className={cn('text-sm font-semibold', level === l ? 'text-primary' : 'text-foreground')}>
                    {l}
                  </span>
                  <p className="text-xs text-muted-foreground mt-0.5">{LEVEL_DESCRIPTIONS[l]}</p>
                </button>
              ))}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-2">
              {(['CONFIDENCE', 'GRAMMAR', 'COMPREHENSION'] as Objective[]).map((o) => (
                <button
                  key={o}
                  onClick={() => setObjective(o)}
                  className={cn(
                    'w-full rounded-lg border px-4 py-3 text-left transition-colors',
                    objective === o
                      ? 'border-primary bg-primary/10'
                      : 'border-border hover:border-muted-foreground'
                  )}
                >
                  <span className={cn('text-sm font-semibold capitalize', objective === o ? 'text-primary' : 'text-foreground')}>
                    {o.charAt(0) + o.slice(1).toLowerCase()}
                  </span>
                  <p className="text-xs text-muted-foreground mt-0.5">{OBJECTIVE_DESCRIPTIONS[o]}</p>
                </button>
              ))}
            </div>
          )}

          {error && <p className="text-xs text-destructive">{error}</p>}

          <div className="flex gap-2 pt-1">
            {step > 1 && (
              <Button variant="outline" size="sm" onClick={() => setStep(step - 1)} className="flex-1">
                Back
              </Button>
            )}
            {step < 3 ? (
              <Button
                size="sm"
                disabled={(step === 1 && !gender) || (step === 2 && !level)}
                onClick={() => setStep(step + 1)}
                className={step === 1 ? 'w-full' : 'flex-1'}
              >
                Continue
              </Button>
            ) : (
              <Button size="sm" disabled={!objective || submitting} onClick={handleSubmit} className="flex-1">
                {submitting ? 'Saving…' : 'Start adventure'}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
