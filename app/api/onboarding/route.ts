import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import {
  GenderSchema,
  LanguageLevelSchema,
  LearningObjectiveSchema,
} from "@/types";

const schema = z.object({
  gender: GenderSchema,
  level: LanguageLevelSchema,
  objective: LearningObjectiveSchema,
});

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { gender, level, objective } = schema.parse(body);

    const profile = await prisma.profile.findUnique({
      where: { userId: user.id },
    });
    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    const languageProfile = await prisma.languageProfile.upsert({
      where: { profileId: profile.id },
      update: { gender, level, objective },
      create: { profileId: profile.id, gender, level, objective },
    });

    return NextResponse.json({ languageProfile });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }
    console.error("[onboarding]", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
