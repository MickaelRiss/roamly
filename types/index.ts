import { z } from 'zod';

// ─── Enums ───────────────────────────────────────────────────────────────────

export const GenderSchema = z.enum(['MALE', 'FEMALE', 'NEUTRAL']);
export const LanguageLevelSchema = z.enum(['A2', 'B1', 'B2', 'C1']);
export const LearningObjectiveSchema = z.enum(['CONFIDENCE', 'GRAMMAR', 'COMPREHENSION']);

export type Gender = z.infer<typeof GenderSchema>;
export type LanguageLevel = z.infer<typeof LanguageLevelSchema>;
export type LearningObjective = z.infer<typeof LearningObjectiveSchema>;

// ─── Audio Pipeline ──────────────────────────────────────────────────────────

export const TranscribeRequestSchema = z.object({
  userId: z.string().min(1),
  // audio file comes as FormData — validated separately
});

export const TranscribeResponseSchema = z.object({
  transcription: z.string(),
  language: z.string(),
});

export type TranscribeResponse = z.infer<typeof TranscribeResponseSchema>;

// ─── NPC Response ────────────────────────────────────────────────────────────

export const CorrectionSchema = z.object({
  original: z.string(),
  corrected: z.string(),
  explanation: z.string(),
});

export type Correction = z.infer<typeof CorrectionSchema>;

export const SessionMessageSchema = z.object({
  role: z.enum(['player', 'npc']),
  content: z.string(),
});

export type SessionMessage = z.infer<typeof SessionMessageSchema>;

export const PnjResponseRequestSchema = z.object({
  transcription: z.string().min(1),
  scenarioContext: z.string(),
  npcContext: z.string(),
  playerLevel: LanguageLevelSchema,
  playerObjective: LearningObjectiveSchema,
  sessionHistory: z.array(SessionMessageSchema).default([]),
});

export type PnjResponseRequest = z.infer<typeof PnjResponseRequestSchema>;

export const PnjResponseSchema = z.object({
  pnjReply: z.string(),
  understood: z.boolean(),
  corrections: z.array(CorrectionSchema),
});

export type PnjResponse = z.infer<typeof PnjResponseSchema>;

// ─── Synthesize ───────────────────────────────────────────────────────────────

export const SynthesizeRequestSchema = z.object({
  text: z.string().min(1),
  voiceId: z.string().min(1),
});

export type SynthesizeRequest = z.infer<typeof SynthesizeRequestSchema>;

// ─── Domain: NPC / Scenario ───────────────────────────────────────────────────

export interface NpcDefinition {
  id: string;
  name: string;
  role: string;
  personality: string;
  voiceId: string;
  position: { x: number; y: number };
  scenarioContext: string;
}

export interface ScenarioDefinition {
  id: string;
  title: string;
  description: string;
  npcs: NpcDefinition[];
}

// ─── Mitt event map ───────────────────────────────────────────────────────────

export interface GameEvents {
  'npc:nearby': { npcId: string; npcName: string };
  'npc:left': { npcId: string };
  'dialogue:complete': void;
}

// ─── Conversation state ───────────────────────────────────────────────────────

export interface Exchange {
  playerText: string;
  npcReply: string;
  corrections: Correction[];
  understood: boolean;
}

export type ConversationState =
  | 'idle'
  | 'recording'
  | 'transcribing'
  | 'thinking'
  | 'synthesizing'
  | 'playing'
  | 'error';
