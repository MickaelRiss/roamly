import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const profile = await prisma.profile.findUnique({
    where: { userId: user.id },
    include: { languageProfile: true },
  });

  const lp = profile?.languageProfile;

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm space-y-4">
        <div className="text-center">
          <span className="text-sm font-semibold tracking-[0.2em] text-primary">
            ROAMLY
          </span>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>
              {profile
                ? `${profile.firstName} ${profile.lastName}`
                : "Dashboard"}
            </CardTitle>
            <CardDescription>{user.email}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {lp && (
              <div className="flex gap-2 flex-wrap">
                <Badge variant="secondary">{lp.gender}</Badge>
                <Badge variant="secondary">{lp.level}</Badge>
                <Badge variant="secondary">{lp.objective}</Badge>
              </div>
            )}
            <div className="space-y-2">
              <Button asChild className="w-full">
                <Link href="/game">Start Mission</Link>
              </Button>
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="w-full text-muted-foreground"
              >
                <Link href="/test-audio">Test Audio Pipeline</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
