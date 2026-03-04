import { NextResponse } from "next/server";
import { z } from "zod";
import Anthropic from "@anthropic-ai/sdk";
import { PnjResponseRequestSchema, PnjResponseSchema } from "@/types";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const LEVEL_INSTRUCTIONS: Record<string, string> = {
  A2: "Use very simple vocabulary (CEFR A2). Short sentences, present and past simple only. Be very patient and encouraging.",
  B1: "Use common vocabulary (CEFR B1). Mix simple and compound sentences. Occasionally introduce new words with context.",
  B2: "Use varied vocabulary (CEFR B2). Use complex sentences naturally. Gently note grammar mistakes.",
  C1: "Use rich vocabulary (CEFR C1). Natural, idiomatic speech. Point out subtle nuances and colloquialisms.",
};

const OBJECTIVE_INSTRUCTIONS: Record<string, string> = {
  CONFIDENCE:
    "Prioritize encouragement. Celebrate effort. Corrections should be very gentle and limited to one per exchange.",
  GRAMMAR:
    "Always include at least one grammar correction if there is an error. Explain the rule briefly.",
  COMPREHENSION:
    "Speak clearly and at a measured pace. Ask comprehension-check questions. Repeat key information naturally.",
};

function buildSystemPrompt(
  scenarioContext: string,
  npcContext: string,
  level: string,
  objective: string,
): string {
  return `You are an NPC in a 2D English learning RPG called Roamly.

SCENARIO: ${scenarioContext}
YOUR CHARACTER: ${npcContext}

LANGUAGE LEVEL INSTRUCTIONS: ${LEVEL_INSTRUCTIONS[level] ?? LEVEL_INSTRUCTIONS.B1}
LEARNING OBJECTIVE INSTRUCTIONS: ${OBJECTIVE_INSTRUCTIONS[objective] ?? OBJECTIVE_INSTRUCTIONS.CONFIDENCE}

IMPORTANT RULES:
- Always reply in English, staying in character
- ALWAYS respond with ONLY valid JSON in the exact format below — no markdown, no extra text
- If you didn't understand the player, set "understood" to false and ask for clarification
- "corrections" is an array of grammar/vocabulary errors the player made (can be empty)
JSON FORMAT (respond with ONLY this, nothing else):
{
  "pnjReply": "Your in-character response here",
  "understood": true,
  "corrections": [
    { "original": "...", "corrected": "...", "explanation": "..." }
  ]
}`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      transcription,
      scenarioContext,
      npcContext,
      playerLevel,
      playerObjective,
      sessionHistory,
    } = PnjResponseRequestSchema.parse(body);

    const systemPrompt = buildSystemPrompt(
      scenarioContext,
      npcContext,
      playerLevel,
      playerObjective,
    );

    const messages: Anthropic.MessageParam[] = [
      ...sessionHistory.map((msg) => ({
        role:
          msg.role === "player" ? ("user" as const) : ("assistant" as const),
        content: msg.role === "player" ? msg.content : msg.content,
      })),
      { role: "user" as const, content: transcription },
    ];

    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-5",
      max_tokens: 1024,
      system: systemPrompt,
      messages,
    });

    const rawText =
      response.content[0].type === "text" ? response.content[0].text : "";

    let parsed: unknown;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      console.error("[pnj-response] Claude returned non-JSON:", rawText);
      return NextResponse.json(
        { error: "NPC response was not valid JSON" },
        { status: 500 },
      );
    }

    const result = PnjResponseSchema.parse(parsed);
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: err.issues },
        { status: 400 },
      );
    }
    console.error("[pnj-response]", err);
    return NextResponse.json({ error: "NPC response failed" }, { status: 500 });
  }
}
