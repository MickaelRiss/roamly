import { OnboardingFlow } from '@/components/onboarding/OnboardingFlow';

export default function OnboardingPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="mb-8 text-center">
        <span className="text-sm font-semibold tracking-[0.2em] text-primary">ROAMLY</span>
        <p className="mt-3 text-sm text-muted-foreground">Set up your profile</p>
      </div>
      <OnboardingFlow />
    </main>
  );
}
