import { Redirect } from 'expo-router';

import { useAuthStore } from '@/shared/hooks/auth-store';
import { WelcomePage } from '@/features/auth/ui/welcome-page';

export default function IndexRoute() {
  const status = useAuthStore((state) => state.status);
  const requiresProfileCompletion = useAuthStore((state) => state.requiresProfileCompletion);
  const onboardingComplete = useAuthStore((state) => state.onboardingComplete);

  if (status === 'checking') {
    return null;
  }

  if (status === 'unauthenticated') return <WelcomePage />;

  return (
    <Redirect
      href={
        (requiresProfileCompletion
          ? '/onboarding/profile'
          : onboardingComplete
            ? '/(app)/(tabs)/home'
            : '/onboarding/permissions') as never
      }
    />
  );
}
