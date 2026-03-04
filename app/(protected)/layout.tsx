import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const headersList = await headers();
  const pathname = headersList.get("x-pathname") ?? "";

  let profile = await prisma.profile.findUnique({
    where: { userId: user.id },
    include: { languageProfile: true },
  });

  if (!profile) {
    const { firstName = "", lastName = "" } = (user.user_metadata ?? {}) as {
      firstName?: string;
      lastName?: string;
    };

    profile = await prisma.profile.create({
      data: { userId: user.id, email: user.email!, firstName, lastName },
      include: { languageProfile: true },
    });
  }

  if (!profile.languageProfile && !pathname.startsWith("/onboarding")) {
    redirect("/onboarding");
  }

  return <>{children}</>;
}
