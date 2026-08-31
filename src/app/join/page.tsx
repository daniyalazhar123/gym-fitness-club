import type { Metadata } from 'next';
import { Suspense } from 'react';
import JoinForm from './join-form';

export const metadata: Metadata = {
  title: 'Join Fitness Club',
  description: 'Start your membership today. Choose a plan, complete the form, and begin training. No commitment required to start.',
};

export default function JoinPage() {
  return (
    <Suspense>
      <JoinForm />
    </Suspense>
  );
}
