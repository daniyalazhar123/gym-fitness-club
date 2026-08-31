import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ProgramsPageClient } from './programs-client';

export const metadata: Metadata = {
  title: 'Training Programs',
  description: 'Explore our science-backed training programs for strength, conditioning, mobility, and performance.',
};

export default function ProgramsPage() {
  return (
    <Suspense>
      <ProgramsPageClient />
    </Suspense>
  );
}
